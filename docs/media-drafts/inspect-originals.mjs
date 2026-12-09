// Manual film review only. Never called by CI or the production build.
// Run at the repo root: node docs/media-drafts/inspect-originals.mjs --out /tmp/film-review
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, isAbsolute, sep, join } from 'node:path';
import { parseArgs } from 'node:util';
const { values } = parseArgs({options:{out:{type:'string'}}});
if (!values.out) throw new Error('Provide --out outside the repository.');
const root = process.cwd(), out = resolve(values.out), rel = relative(root,out);
if (rel === '' || (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..'+sep))) throw new Error('Use an external output directory.');
const run = (program,args) => execFileSync(program,args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const sha = run('git',['rev-parse','HEAD']).trim();
const originals = ['blomkampen-demo','bornholmslek-demo','lararlage-demo'];
const files = [];
// Reject changed or untracked originals before creating any review output.
for (const name of originals) {
  const path = 'public/'+name+'.mp4';
  const expected = run('git',['rev-parse',sha+':'+path]).trim();
  if (run('git',['hash-object',path]).trim() !== expected) throw new Error('Original differs from source commit: '+path);
  const info = JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path]));
  const duration = Number(info.format?.duration);
  if (!Number.isFinite(duration) || duration <= 0 || !info.streams.some(s=>s.codec_type==='video')) throw new Error('Invalid original: '+path);
  files.push({name,path,expected,info,duration});
}
await mkdir(out); // No overwriting earlier review evidence.
const reports = [];
for (const {name,path,expected,info,duration} of files) {
  const dir=join(out,name);
  await mkdir(dir);
  const frames=[];
  // One sample per second plus a final sample near the end. This is a review
  // aid only, not a claim that every transition or text frame has been seen.
  const times = Array.from({length:Math.ceil(duration)},(_,i)=>i);
  const final = Math.max(0,duration-0.25);
  if(final>times.at(-1)+0.01) times.push(final);
  for(const [i,t] of times.entries()) {
    const filename='frame-'+String(i+1).padStart(3,'0')+'.png';
    const file=join(dir,filename);
    run('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-i',path,'-ss',String(t),'-frames:v','1','-an',file]);
    // ffmpeg may exit successfully without creating a frame at EOF.
    const bytes=await readFile(file);
    if (!bytes.length) throw new Error('Empty frame: '+filename);
    frames.push({requestedSeconds:t,filename,sha256:createHash('sha256').update(bytes).digest('hex')});
  }
  const bytes=await readFile(path);
  const report={sourceCommit:sha,sourcePath:path,sourceBlob:expected,sourceSha256:createHash('sha256').update(bytes).digest('hex'),durationSeconds:duration,
    streams:info.streams.map(s=>({index:s.index,type:s.codec_type,codec:s.codec_name,language:s.tags?.language??null,width:s.width,height:s.height})),frames,
    review:{visual:false,language:false,narration:false,captions:false,sync:false},
    notes:'Inspect the complete original as well as the samples. Record real start/end times, visible text, outdated game views, reusable visuals, and required replacement shots. The sample time is the requested seek, not an asserted exact frame PTS.'};
  await writeFile(join(dir,'review.json'),JSON.stringify(report,null,2)+'\n');
  reports.push(report);
}
await writeFile(join(out,'originals-index.json'),JSON.stringify(reports,null,2)+'\n');
