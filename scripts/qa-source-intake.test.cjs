const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {sourceIntake,resolve}=require('./qa-source-intake.cjs');
const file={status:'A',path:'material-inbox/images/spraklekar-airplane.webp'};
const p='docs/content-review/material-intake-approvals.json';
const blob='a'.repeat(40);
const bytes=Buffer.alloc(20);bytes.write('RIFF');bytes.writeUInt32LE(12,4);bytes.write('WEBP',8);
const read=()=>bytes;
const obj=()=>({mode:'100644',type:'blob',blob,size:bytes.length});
const old={version:1,approvals:[],archives:[]};
const row={id:'airplane',kind:'images',scope:'shared',path:file.path,target:'src/assets/bornholmslek/bildbank/spraklekar-airplane.webp',sha256:crypto.createHash('sha256').update(bytes).digest('hex'),blob,before:null,approved:true};
const manifest=(after={...old,approvals:[row]})=>({status:'M',path:p,before:JSON.stringify(old),after:JSON.stringify(after)});
test('new inbox only and exact append-only approval can propose reduced browser scope',()=>{
  assert.equal(sourceIntake([file],obj,read),true);
  assert.equal(sourceIntake([file,manifest()],obj,read),true);
});
test('unknown paths, replacements, deletions, target and code changes stay full',()=>{
  for(const f of [{...file,status:'M'},{...file,status:'D'},{status:'A',path:'src/assets/bornholmslek/bildbank/spraklekar-airplane.webp'},{status:'M',path:'src/App.tsx'},{status:'A',path:'material-inbox/images/README.md'}])assert.equal(sourceIntake([file,f],obj,read),false);
  assert.equal(sourceIntake([manifest()],obj,read),false);
});
test('bad binary, type, path and approval fail closed',()=>{
  assert.equal(sourceIntake([file],()=>({...obj(),mode:'120000'}),read),false);
  assert.equal(sourceIntake([file],obj,()=>Buffer.alloc(20)),false);
  for(const r of [{...row,sha256:'f'.repeat(64)},{...row,approved:false},{...row,target:'public/file.webp'},{...row,kind:'speech'}])assert.equal(sourceIntake([file,manifest({...old,approvals:[r]})],obj,read),false);
  assert.equal(sourceIntake([file,manifest({...old,archives:['new'],approvals:[row]})],obj,read),false);
});
test('full built tree equality required; changed, added or missing file remains full',()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'qa-intake-'));
  try{
    const a=path.join(tmp,'a'),b=path.join(tmp,'b');fs.mkdirSync(a);fs.mkdirSync(b);
    for(const dir of [a,b]){fs.writeFileSync(path.join(dir,'index.html'),'same');fs.writeFileSync(path.join(dir,'app.js'),'same');}
    const plan={scope:'source-intake-pending'};
    assert.equal(resolve(plan,a,b).scope,'source-intake');
    fs.writeFileSync(path.join(b,'app.js'),'different');assert.equal(resolve(plan,a,b).scope,'full');
    fs.writeFileSync(path.join(b,'app.js'),'same');fs.writeFileSync(path.join(b,'new.js'),'new');assert.equal(resolve(plan,a,b).scope,'full');
    fs.unlinkSync(path.join(b,'new.js'));fs.unlinkSync(path.join(b,'index.html'));assert.equal(resolve(plan,a,b).scope,'full');
    assert.equal(resolve({scope:'full'},a,a).scope,'full');
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
