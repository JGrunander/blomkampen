// Manual offline draft export; never invoked by CI or a production build.
// Run from the repository root after installing the project's dependencies,
// Chromium via Playwright, ffmpeg and ffprobe. Use a fresh output directory
// outside the repository. Optional audio-dir contains <language>/01.wav...06.wav.
// Example: node docs/media-drafts/export-sound-play.mjs --out /tmp/sound-es --language es
// With independently recorded narration: add --audio-dir /path/to/recordings.
// The files are review candidates, not approved media or deployable assets.
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, writeFile, rm, access } from 'node:fs/promises';
import { join, resolve, relative, basename, isAbsolute, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

// MP4/M4A language metadata requires ISO 639-2/T, not the UI's BCP 47 tag.
// Keep BCP 47 for folder names, review reports and WebVTT srcLang.
const audioLanguageTags = {sv:'swe',en:'eng',sr:'srp',de:'deu',es:'spa','zh-Hans':'zho',ja:'jpn',ko:'kor',fr:'fra',fi:'fin',nb:'nob',da:'dan'};
const languages = Object.keys(audioLanguageTags);
const { values } = parseArgs({ options: {
  out: {type:'string',short:'o'},
  language: {type:'string',multiple:true},
  'audio-dir': {type:'string'},
}});
if (!values.out) throw new Error('Provide --out (a fresh directory outside the repository).');
const chosen = [...new Set(values.language ?? languages)];
if (!chosen.length || chosen.some(lang => !languages.includes(lang))) throw new Error('Unknown language; no fallback is allowed.');
const root = process.cwd();
const out = resolve(values.out);
const rel = relative(root,out);
if (rel === '' || (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..'+sep))) {
  throw new Error('Drafts must remain outside the repository and public directory.');
}
const sourceSha = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if (execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim()) {
  throw new Error('Commit or stash tracked changes so the source SHA describes the actual visuals.');
}
const audioDir = values['audio-dir'] ? resolve(values['audio-dir']) : null;
const fileNo = i => String(i+1).padStart(2,'0');
const wavFor = (lang,i) => join(audioDir,lang,fileNo(i)+'.wav');
if (audioDir) for (const lang of chosen) for (let i=0;i<6;i++) await access(wavFor(lang,i));
const run = (program,args,cwd=root) => execFileSync(program,args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const probe = file => JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]));
const ff = (dir,args) => run('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...args],dir);
const stamp = ms => {
  const part=(n,width=2)=>String(n).padStart(width,'0');
  return part(Math.floor(ms/3600000))+':'+part(Math.floor(ms/60000)%60)+':'+part(Math.floor(ms/1000)%60)+'.'+part(ms%1000,3);
};
await mkdir(out); // Never overwrite an earlier review.
const temp = await mkdtemp(join(root,'.manual-media-'));
let server, browser;
try {
  await writeFile(join(temp,'index.html'),'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="./preview.tsx"></script></body></html>');
  await writeFile(join(temp,'preview.tsx'),[
    "import React from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { LocalSoundDemo } from '/src/components/WordGameDemo';",
    "import { applyDesign, defaultDesign } from '/src/content/design';",
    "import '/src/index.css';",
    "const language = new URLSearchParams(location.search).get('lang')!;",
    "applyDesign(document.documentElement, defaultDesign);",
    "createRoot(document.getElementById('root')!).render(<LocalSoundDemo language={language as any}/>);",
  ].join('\n'));
  server=await createServer({mode:'media-review',server:{host:'127.0.0.1',port:0,open:false,hmr:false}});
  await server.listen();
  const address=server.httpServer.address();
  if (!address || typeof address==='string') throw new Error('No local preview port.');
  browser=await chromium.launch();
  const reports=[];
  for (const lang of chosen) {
    const dir=join(out,lang);
    await mkdir(dir);
    const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
    const rows=[];
    try {
      await page.goto('http://127.0.0.1:'+address.port+'/'+basename(temp)+'/index.html?lang='+encodeURIComponent(lang));
      await page.locator('[data-demo-step]').waitFor();
      await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
      await page.addStyleTag({content:[
        'html,body,#root {margin:0!important;width:1280px!important;height:720px!important;overflow:hidden!important;}',
        '[data-demo-step] {width:1280px!important;height:720px!important;min-height:0!important;max-height:720px!important;box-sizing:border-box!important;}',
        'html.capture [data-demo-step] > div:has(> button), html.capture [data-demo-caption] {display:none!important;}',
      ].join('\n')});
      let start=0;
      for(let i=0;i<6;i++){
        await page.locator('[data-demo-step] button[aria-current]').nth(i).click();
        await page.locator('[data-demo-step="'+i+'"]').waitFor();
        // seek() starts the actual animation. Pause before recording its scene.
        await page.locator('[data-demo-step] > div:has(> button[aria-pressed]) > button').first().click();
        const caption=(await page.locator('[data-demo-caption]').textContent())?.trim();
        if (!caption || /\r|\n|-->/u.test(caption) || await page.locator('[data-demo-step]').getAttribute('lang')!==lang) throw new Error('Missing caption or wrong language: '+lang+'/'+i);
        await page.evaluate(()=>document.documentElement.classList.add('capture'));
        try {
          const fits=await page.locator('[data-demo-step]').evaluate(el=> {
            const b=el.getBoundingClientRect();
            return Math.abs(b.x)<1 && Math.abs(b.y)<1 && b.width===1280 && b.height===720 &&
              el.scrollWidth<=1280 && el.scrollHeight<=720;
          });
          if(!fits) throw new Error('Scene overflows export canvas: '+lang+'/'+i);
          await page.screenshot({path:join(dir,'scene-'+fileNo(i)+'.png'),animations:'disabled'});
        } finally { await page.evaluate(()=>document.documentElement.classList.remove('capture')); }
        // Keep five seconds minimum. Longer recorded lines extend their scene;
        // round to whole 25 fps frames and preserve a 360 ms tail.
        let frames=125;
        if(audioDir) {
          const p=probe(wavFor(lang,i));
          const duration=Number(p.format?.duration);
          if(p.streams.filter(s=>s.codec_type==='audio').length!==1 || p.streams.some(s=>s.codec_type!=='audio') || !Number.isFinite(duration) || duration<=0) throw new Error('Invalid narration clip: '+lang+'/'+i);
          frames=Math.max(frames,Math.ceil((duration+0.36)*25));
        }
        const end=start+frames*40;
        rows.push({scene:i+1,caption,startMs:start,endMs:end,frames});
        start=end;
      }
    } finally { await page.close(); }
    const videoList=[], audioList=[];
    for (const row of rows) {
      const id=fileNo(row.scene-1);
      const duration=(row.frames/25).toFixed(2);
      ff(dir,['-loop','1','-framerate','25','-i','scene-'+id+'.png','-frames:v',String(row.frames),'-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','segment-'+id+'.mp4']);
      videoList.push("file 'segment-"+id+".mp4'");
      if(audioDir) {
        ff(dir,['-i',wavFor(lang,row.scene-1),'-map','0:a:0','-af','apad,atrim=duration='+duration,'-ar','48000','-ac','1','-c:a','pcm_s16le','segment-'+id+'.wav']);
        audioList.push("file 'segment-"+id+".wav'");
      }
    }
    await writeFile(join(dir,'video-list.txt'),videoList.join('\n')+'\n');
    ff(dir,['-f','concat','-safe','1','-i','video-list.txt','-c','copy','-movflags','+faststart','picture.mp4']);
    await writeFile(join(dir,'captions.vtt'),'WEBVTT\n\n'+rows.map(r=>stamp(r.startMs)+' --> '+stamp(r.endMs)+'\n'+r.caption+'\n').join('\n')+'\n');
    let final='picture.mp4';
    if(audioDir) {
      await writeFile(join(dir,'audio-list.txt'),audioList.join('\n')+'\n');
      ff(dir,['-f','concat','-safe','1','-i','audio-list.txt','-c:a','aac','-b:a','128k','-metadata:s:a:0','language='+audioLanguageTags[lang],'narration.m4a']);
      ff(dir,['-i','picture.mp4','-i','narration.m4a','-map','0:v:0','-map','1:a:0','-c','copy','-metadata:s:a:0','language='+audioLanguageTags[lang],'-movflags','+faststart','with-narration.mp4']);
      final='with-narration.mp4';
    }
    const p=probe(join(dir,final));
    const durationMs=rows.at(-1).endMs;
    const duration=Number(p.format?.duration);
    const videos=p.streams.filter(s=>s.codec_type==='video');
    const audio=p.streams.filter(s=>s.codec_type==='audio');
    const timed = stream => Number.isFinite(Number(stream.duration)) &&
      Math.abs(Number(stream.duration)*1000-durationMs)<=100 &&
      Number.isFinite(Number(stream.start_time)) && Math.abs(Number(stream.start_time))<=0.1;
    if(videos.length!==1 || audio.length!==(audioDir?1:0) ||
       p.streams.length!==videos.length+audio.length ||
       !Number.isFinite(duration) || Math.abs(duration*1000-durationMs)>100 ||
       !timed(videos[0])) throw new Error('Track/duration mismatch: '+lang);
    if(audioDir) {
      const master=probe(join(dir,'narration.m4a')).streams;
      const correct = stream => stream.codec_type==='audio' &&
        stream.tags?.language===audioLanguageTags[lang] && timed(stream);
      if(master.length!==1 || !correct(master[0]) || !correct(audio[0]))
        throw new Error('Narration language/timeline mismatch: '+lang);
    }
    const report={sourceSha,language:lang,section:'sound',status:'draft-not-reviewed',picture:'picture.mp4',captions:'captions.vtt',narration:audioDir?'narration.m4a':null,preview:final,durationMs,scenes:rows,
      checks:{tracksAndDuration:true,audioLanguageMetadata:audioDir?audioLanguageTags[lang]:null,languageReview:false,visualReview:false,narrationReview:false,syncReview:false,productionReview:false}};
    await writeFile(join(dir,'review.json'),JSON.stringify(report,null,2)+'\n');
    reports.push(report);
  }
  await writeFile(join(out,'draft-index.json'),JSON.stringify(reports,null,2)+'\n');
} finally {
  try { if(browser) await browser.close(); } finally {
    try { if(server) await server.close(); } finally { await rm(temp,{recursive:true,force:true}); }
  }
}
