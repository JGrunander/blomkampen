import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { sourceSnapshot, scan } from './material-intake-live.mjs';

function fixture(t) {
  const d=mkdtempSync(join(tmpdir(),'live-intake-'));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',args,{cwd:d,encoding:'utf8'}).trim();
  git('init','-q');git('config','user.name','Test');git('config','user.email','test@example.invalid');
  return { d, commit(files) {
    for(const [p,b] of Object.entries(files)){mkdirSync(dirname(join(d,p)),{recursive:true});writeFileSync(join(d,p),b);}
    git('add','.');git('commit','-qm','upload');return git('rev-parse','HEAD');
  }};
}
function store() {
  let bytes=null, head='1'.repeat(40), n=1;
  return {async read(){return {head,bytes};}, async write(expected,value){assert.equal(expected,head);bytes=value;head=String(++n).padStart(40,'0');return head;}};
}
test('real git scan remembers uploads, waits five minutes, and does not call them published',async t=>{
  const r=fixture(t),s=store(),path='material-inbox/images/spraklekar-sol.webp';
  const data='fixture';
  r.commit({[path]:data});
  const first=await scan({storage:s,sources:[sourceSnapshot(r.d,'images')],now:1000});
  assert.equal(first.unmapped,1);
  r.commit({'docs/content-review/material-intake-approvals.json':JSON.stringify({version:1,archives:[],approvals:[
    {path,id:'sol',scope:'shared',kind:'images',approved:true,target:'src/assets/bornholmslek/bildbank/spraklekar-sol.webp',sha256:createHash('sha256').update(data).digest('hex')}
  ]})});
  const second=await scan({storage:s,sources:[sourceSnapshot(r.d,'images')],now:2000});
  assert.equal(second.records.pending,1);assert.equal(second.ready,0);assert.equal(second.unmapped,0);
  const third=await scan({storage:s,sources:[sourceSnapshot(r.d,'images')],now:302000});
  assert.equal(third.ready,1);assert.equal(third.checkpointWritten,false);
});
test('private source records previously uploaded root archives with no approval, without printing their name',async t=>{
  const r=fixture(t),s=store();
  r.commit({'Blomkampen-Azure-SV-URVAL.zip':'not-yet-approved'});
  r.commit({'Blomkampen-ElevenLabs-SFX-URVAL.zip':'not-yet-approved'});
  const result=await scan({storage:s,sources:[sourceSnapshot(r.d,'private-audio')],now:1000});
  assert.equal(result.archivesAwaitingMapping,2);
  assert.equal(result.ready,0);
  assert.doesNotMatch(JSON.stringify(result),/Azure|ElevenLabs/);
});
