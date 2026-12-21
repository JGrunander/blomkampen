'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {mkdtempSync,readFileSync,writeFileSync,rmSync,mkdirSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {execFileSync}=require('node:child_process');
const {expectedAudioIds}=require('./audio-qa-selection.cjs');
function fixture(t) {
  const cwd=mkdtempSync(join(tmpdir(),'audio-qa-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  git('init','-b','main');git('config','user.name','QA');git('config','user.email','qa@example.invalid');
  writeFileSync(join(cwd,'README'),'base');git('add','.');git('commit','-m','base');
  const base=git('rev-parse','HEAD');
  const file='audio/sample.mp3.manifest.json';
  mkdirSync(join(cwd,'audio'));
  const save=id=>{writeFileSync(join(cwd,file),JSON.stringify({id}));git('add','.');git('commit','-m','audio');return git('rev-parse','HEAD');};
  return {cwd,git,base,file,save};
}
test('exact PR or one-parent push uses the pinned candidate and base, not HEAD^2',t=>{
  const f=fixture(t), candidate=f.save('sample');
  const env={GITHUB_ACTIONS:'true',QA_AUDIO_BASE:f.base,QA_AUDIO_CANDIDATE:candidate};
  assert.deepEqual([...expectedAudioIds(env,f.cwd)],['sample']);
  assert.deepEqual([...expectedAudioIds({},f.cwd)],['sample']);
  assert.throws(()=>expectedAudioIds({...env,QA_AUDIO_CANDIDATE:f.base},f.cwd),/mismatched/);
  assert.throws(()=>expectedAudioIds({GITHUB_ACTIONS:'true'},f.cwd),/mismatched/);
});
test('empty exact delta skips only when no audio manifest changed',t=>{
  const f=fixture(t);
  writeFileSync(join(f.cwd,'README'),'ordinary change');f.git('add','.');f.git('commit','-m','ordinary');
  assert.deepEqual([...expectedAudioIds({QA_AUDIO_BASE:f.base,QA_AUDIO_CANDIDATE:f.git('rev-parse','HEAD')},f.cwd)],[]);
});
test('explicit production manifest needs no git checkout and rejects malformed or duplicate IDs',()=>{
  assert.deepEqual([...expectedAudioIds({AUDIO_QA_EXPECTED_IDS:'["a","b"]'},'/nonexistent')],['a','b']);
  assert.throws(()=>expectedAudioIds({AUDIO_QA_EXPECTED_IDS:'["a","a"]'}),/duplicate/);
  assert.throws(()=>expectedAudioIds({AUDIO_QA_EXPECTED_IDS:'{}'}),/Invalid/);
});
test('removed or corrupted manifest does not silently pass as no audio',t=>{
  const f=fixture(t), old=f.save('sample');
  f.git('rm',f.file);f.git('commit','-m','remove');const head=f.git('rev-parse','HEAD');
  assert.throws(()=>expectedAudioIds({QA_AUDIO_BASE:old,QA_AUDIO_CANDIDATE:head},f.cwd),/ENOENT/);
});
test('actual merge candidate compares against exact first parent',t=>{
  const f=fixture(t);
  f.git('checkout','-b','feature');f.save('feature');
  f.git('checkout','main');writeFileSync(join(f.cwd,'README'),'main advanced');
  f.git('add','.');f.git('commit','-m','main');const base=f.git('rev-parse','HEAD');
  f.git('merge','--no-ff','feature','-m','merge');const head=f.git('rev-parse','HEAD');
  assert.deepEqual([...expectedAudioIds({QA_AUDIO_BASE:base,QA_AUDIO_CANDIDATE:head},f.cwd)],['feature']);
});

test('dedicated playback job passes verified revisions and rejects shallow or mismatched history',t=>{
  const workflow=readFileSync(join(__dirname,'../.github/workflows/blomkampen-qa.yml'),'utf8');
  const job=workflow.split('  validate-and-test:\n')[1].split('\n  word-bank-qa:')[0];
  assert.match(job,/uses: actions\/checkout@v4\n        with:\n          fetch-depth: 0/);
  const step=job.split('      - name: Verify actual approved audio playback in the game\n')[1]
    .split('\n      - name:')[0];
  assert.match(step,/QA_AUDIO_BASE: \$\{\{ needs\.risk-classification\.outputs\.base \}\}/);
  assert.match(step,/QA_AUDIO_CANDIDATE: \$\{\{ needs\.risk-classification\.outputs\.candidate \}\}/);
  assert.match(step,/PR_HEAD: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
  const script=step.split('        run: |\n')[1].split('\n        env:')[0]
    .replace(/^ {10}/gm,'').replace('npx playwright test e2e/materialAudioPlayback.spec.ts',':');
  const f=fixture(t);
  f.git('checkout','-b','feature');
  const head=f.save('sample');
  f.git('checkout','main');
  f.git('merge','--no-ff','feature','-m','merge');
  const candidate=f.git('rev-parse','HEAD');
  const env={...process.env,QA_AUDIO_BASE:f.base,QA_AUDIO_CANDIDATE:candidate,PR_HEAD:head};
  const run=(cwd,vars)=>execFileSync('bash',['-c',script],{cwd,env:vars,stdio:'pipe'});
  assert.doesNotThrow(()=>run(f.cwd,env));
  assert.deepEqual([...expectedAudioIds(env,f.cwd)],['sample']);
  assert.throws(()=>run(f.cwd,{...env,PR_HEAD:f.base}));
  assert.throws(()=>run(f.cwd,{...env,QA_AUDIO_BASE:head}));
  const shallow=join(f.cwd,'shallow');
  execFileSync('git',['clone','--quiet','--depth=1','file://'+f.cwd,shallow],{stdio:'pipe'});
  assert.throws(()=>run(shallow,env));
});
