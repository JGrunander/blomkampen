const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const {readGitActivity,parseGitLog,classifyFiles}=require('./commit-activity.cjs');
const sha='a'.repeat(40);
test('classification preserves independent sound and UI streams',()=>{
 assert.equal(classifyFiles(['src/content/soundPlayWords.ts']),'Bornholmslek');
 assert.equal(classifyFiles(['src/pages/dev/ProgressOverview.tsx']),'Rapportering');
 assert.equal(classifyFiles(['src/components/HangmanGame.tsx']),'Design och gränssnitt');
});
test('parses commit timestamps and never fabricates counters',()=>{
 const rows=parseGitLog(sha+'\t2026-11-20T14:00:00+01:00\tNew button\n\nsrc/components/Button.tsx\n');
 assert.equal(rows.length,1);
 assert.equal(rows[0].filesChanged,1);
 assert.equal(rows[0].date,'2026-11-20T14:00:00+01:00');
 assert.equal(rows[0].area,'Design och gränssnitt');
 assert.equal('newWords' in rows[0],false);
});
test('no git returns explicit unknown rather than an empty successful history',()=>{
 const result=readGitActivity('/path/that-does-not-exist');
 assert.equal(result.coverage,'unavailable');assert.deepEqual(result.commits,[]);
});
test('reads actual local commits',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'blomkampen-commits-'));
 const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'});
 try{
  git('init','-q');git('config','user.email','test@example.invalid');git('config','user.name','Build Tester');
  fs.mkdirSync(path.join(dir,'src','components'),{recursive:true});
  fs.writeFileSync(path.join(dir,'src','components','SoundPlay.tsx'),'x');
  git('add','.');git('commit','-qm','Add listening mode');
  const out=readGitActivity(dir);
  assert.equal(out.commits.length,1);assert.equal(out.commits[0].area,'Bornholmslek');
  assert.equal(out.commits[0].subject,'Add listening mode');
  assert.match(out.head,/^[a-f0-9]{40}$/);
 } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
