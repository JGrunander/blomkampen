// Run with Node >=22.6: node speech-runtime.test.cjs
// Executes the actual speech helper with a deterministic browser/TTS simulation.
const fs=require('node:fs'),vm=require('node:vm'),{stripTypeScriptTypes}=require('node:module'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/src/utils/speechHelper.ts','utf8').replace(/^import .*;$/gm,'').replace(/export /g,'');
const icelandicActivation=fs.readFileSync(__dirname+'/src/content/icelandicOrdinaryActivation.ts','utf8').replace(/export /g,'');
function setup(){
 let voices=[],muted=false,behavior=u=>{u.onstart?.();u.onend?.();};
 const spoken=[],notices=[],events=new EventTarget(),voiceEvents=new EventTarget();
 const synth={getVoices:()=>voices,cancel(){},addEventListener:(...a)=>voiceEvents.addEventListener(...a),removeEventListener:(...a)=>voiceEvents.removeEventListener(...a),speak(u){spoken.push(u);behavior(u);}};
 const context={window:{speechSynthesis:synth,addEventListener:(...a)=>events.addEventListener(...a)},navigator:{onLine:true},SpeechSynthesisUtterance:class{constructor(text){this.text=text}},toast:{info:x=>notices.push(x)},isAudioMuted:()=>muted,setTimeout:(fn,ms)=>setTimeout(fn,ms===1200?20:1),clearTimeout};
 vm.createContext(context);vm.runInContext(stripTypeScriptTypes(icelandicActivation+'\n'+source)+'\nthis.api={getBestVoice,speakText,cancelSpeech};',context);
 return {api:context.api,spoken,notices,context,setVoices:v=>{voices=v;voiceEvents.dispatchEvent(new Event('voiceschanged'));},setBehavior:f=>behavior=f,mute:()=>{muted=true;events.dispatchEvent(new Event('blomkampen:audio-muted'));}};
}
const voice=(lang,localService=true,name='Natural')=>({lang,localService,name});
const tick=()=>new Promise(r=>setTimeout(r,5));
let checks=0;async function check(name,fn){await fn();checks++;console.log('PASS '+name);}
(async()=>{
for(const [lang,tag,text] of [['sv','sv-SE','räksmörgås'],['en','en-GB','thought'],['sr','sr-RS','мачка'],['de','de-DE','Straße'],['es','es-ES','niño'],['fr','fr-FR','œuf'],['zh-Hans','zh-Hans-CN','猫'],['ja','ja-JP','ねこ'],['ko','ko-KR','고양이']])await check(lang+' voice and unaltered spelling',async()=>{const x=setup();x.setVoices([voice('xx-XX'),voice(tag)]);assert.equal(await x.api.speakText(text,lang),'spoken');assert.equal(x.spoken[0].text,text);assert.equal(x.spoken[0].lang,tag);assert.equal(x.spoken[0].rate,.85);assert.equal(x.spoken[0].pitch,1);});
await check('Serbian script selection and no Russian/Croatian substitution',async()=>{const x=setup();x.setVoices([voice('ru-RU'),voice('hr-HR'),voice('sr-Latn-RS'),voice('sr-Cyrl-RS')]);assert.equal(x.api.getBestVoice('sr','мачка').lang,'sr-Cyrl-RS');assert.equal(x.api.getBestVoice('sr','mačka').lang,'sr-Latn-RS');x.setVoices([voice('ru-RU'),voice('hr-HR')]);assert.equal(x.api.getBestVoice('sr','мачка'),null);});
await check('Mandarin does not choose Cantonese',async()=>{const x=setup();x.setVoices([voice('yue-CN'),voice('zh-HK')]);assert.equal(x.api.getBestVoice('zh-Hans'),null);});
await check('Normalized tags and boundary matching',async()=>{const x=setup();x.setVoices([voice('sv_SE'),voice('english')]);assert.equal(x.api.getBestVoice('sv').lang,'sv_SE');assert.equal(x.api.getBestVoice('en'),null);});
await check('NFC keeps accents and composes decomposed Hangul',async()=>{const x=setup();x.setVoices([voice('fr-FR')]);await x.api.speakText(' e\u0301 ','fr');assert.equal(x.spoken[0].text,'é');x.setVoices([voice('ko-KR')]);await x.api.speakText('\u1100\u1161','ko');assert.equal(x.spoken[1].text,'가');});
await check('Missing voice never uses default and reports unavailable',async()=>{const x=setup();x.setVoices([voice('en-US')]);assert.equal(await x.api.speakText('мачка','sr'),'unavailable');assert.equal(x.spoken.length,0);assert.equal(x.notices.length,1);});
await check('Waits for asynchronous voice availability',async()=>{const x=setup();const p=x.api.speakText('hej','sv');setTimeout(()=>x.setVoices([voice('sv-SE')]),5);assert.equal(await p,'spoken');});
await check('Mute cancels active speech and settles caller',async()=>{const x=setup();x.setVoices([voice('sv-SE')]);x.setBehavior(()=>{});const p=x.api.speakText('hej','sv');await tick();x.mute();assert.equal(await p,'cancelled');assert.equal(await x.api.speakText('hej','sv'),'cancelled');});
await check('Latest request wins during voice loading',async()=>{const x=setup();const old=x.api.speakText('old','en');const next=x.api.speakText('new','en');x.setVoices([voice('en-US')]);assert.equal(await old,'cancelled');assert.equal(await next,'spoken');assert.deepEqual(x.spoken.map(u=>u.text),['new']);});
await check('Offline selects local same-language voice',async()=>{const x=setup();x.context.navigator.onLine=false;x.setVoices([voice('en-US',false),voice('en-GB',true)]);assert.equal(x.api.getBestVoice('en').lang,'en-GB');});
await check('Network failure retries once with matching voice',async()=>{const x=setup();x.setVoices([voice('en-US',false),voice('en-GB')]);x.setBehavior(u=>u.lang==='en-US'?u.onerror({error:'network'}):u.onend());assert.equal(await x.api.speakText('cat','en'),'spoken');assert.deepEqual(x.spoken.map(u=>u.lang),['en-US','en-GB']);});
await check('No retry after speech starts or when cancelled',async()=>{const x=setup();x.setVoices([voice('en-US'),voice('en-GB')]);x.setBehavior(u=>{u.onstart();u.onerror({error:'network'});});assert.equal(await x.api.speakText('cat','en'),'error');assert.equal(x.spoken.length,1);x.setBehavior(u=>u.onerror({error:'interrupted'}));assert.equal(await x.api.speakText('cat','en'),'cancelled');assert.equal(x.spoken.length,2);});
await check('Voice locales opt in to an exact normalized match', async () => {
  const x = setup();
  x.setVoices([voice('en'), voice('en-CA'), voice('en-GB-extra'), voice('EN_gb')]);
  assert.equal(await x.api.speakText('cat', 'en', {allowedVoiceLocales: ['en-GB']}), 'spoken');
  assert.deepEqual(x.spoken.map(utterance => utterance.lang), ['EN_gb']);
});
await check('An eligible voice can appear while other English voices are already loaded', async () => {
  const x = setup();
  x.setVoices([voice('en-CA')]);
  const playback = x.api.speakText('cat', 'en', {allowedVoiceLocales: ['en-AU']});
  setTimeout(() => x.setVoices([voice('en-CA'), voice('en-AU')]), 5);
  assert.equal(await playback, 'spoken');
  assert.deepEqual(x.spoken.map(utterance => utterance.lang), ['en-AU']);
});
await check('An opt-in retry stays inside the same voice locales', async () => {
  const x = setup();
  x.setVoices([voice('en-US'), voice('en-GB'), voice('en-CA')]);
  x.setBehavior(utterance => {
    if (utterance.lang === 'en-US') utterance.onerror({error:'network'});
    else utterance.onend();
  });
  assert.equal(await x.api.speakText('cat', 'en', {allowedVoiceLocales: ['en-US']}), 'error');
  assert.deepEqual(x.spoken.map(utterance => utterance.lang), ['en-US']);
  assert.equal(await x.api.speakText('cat', 'en', {allowedVoiceLocales: ['en-US', 'en-GB']}), 'spoken');
  assert.deepEqual(x.spoken.map(utterance => utterance.lang), ['en-US', 'en-US', 'en-GB']);
});
await check('An empty voice list gives unavailable and an ordinary request still selects a voice', async () => {
  const x = setup();
  x.setVoices([voice('en-CA')]);
  assert.equal(await x.api.speakText('cat', 'en', {allowedVoiceLocales: []}), 'unavailable');
  assert.equal(x.spoken.length, 0);
  assert.equal(await x.api.speakText('cat', 'en'), 'spoken');
  assert.deepEqual(x.spoken.map(utterance => utterance.lang), ['en-CA']);
});
await check('Only explicit opt-out suppresses the missing-voice toast', async () => {
  const x = setup();
  x.setVoices([voice('en-CA')]);
  const options = {allowedVoiceLocales: ['en-GB']};
  assert.equal(await x.api.speakText('cat', 'en', {...options, notifyMissingVoice: false}), 'unavailable');
  assert.equal(x.notices.length, 0);
  assert.equal(await x.api.speakText('cat', 'en', options), 'unavailable');
  assert.equal(x.notices.length, 1);
  assert.equal(await x.api.speakText('cat', 'en', {...options, notifyMissingVoice: true}), 'unavailable');
  assert.equal(x.notices.length, 2);
  assert.equal(x.notices[0], x.notices[1]);
  assert.equal(x.spoken.length, 0);
  x.setVoices([voice('en-GB')]);
  assert.equal(await x.api.speakText('cat', 'en', {...options, notifyMissingVoice: false}), 'spoken');
  assert.equal(x.notices.length, 2);
});
console.log(checks+' checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
