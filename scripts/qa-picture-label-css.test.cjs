const test=require('node:test');
const assert=require('node:assert/strict');
const {select}=require('./qa-picture-label-css.cjs');
const baseline=`.other { color: red; }
.sound-picture-label {
  --sound-label-size: 1rem;
  display: grid;
  font-size: var(--sound-label-size);
}
.sound-picture-label[data-compact="true"] .sound-picture-label-text {
  font-size: calc(var(--sound-label-size) - 1px);
}
.sound-picture-label-text:has(> .sound-picture-syllable + .sound-picture-syllable) {
  color: #000000;
  white-space: nowrap;
}
@container sound-play (min-width: 25rem) {
  .sound-picture-label {
    --sound-label-size: 1.125rem;
  }
}
`;
const changed=baseline.replace('1rem;','1.4rem;').replace(' - 1px',' - 1.4px').replace('1.125rem;','1.575rem;').replace('  white-space: nowrap;\n}\n','  white-space: nowrap;\n}\n.sound-picture-label[data-compact="true"] .sound-picture-label-text:has(> .sound-picture-syllable + .sound-picture-syllable) {\n  white-space: normal;\n}\n');
const file=(after=changed,before=baseline)=>({status:'M',path:'src/index.css',before,after});
test('exact +40% label typography selects focused scope',()=>{
 const p=select([file()]);assert.equal(p.scope,'picture-label-css');assert.deepEqual(p.shards,[1]);
 assert.deepEqual(p.typography.after,{normal:1.4,wide:1.575,compact:1.4,wrapped:true});
});
test('subsequent bounded typography changes keep narrow scope',()=>assert.equal(select([file(changed.replace('1.575rem','1.6rem'),changed)]).scope,'picture-label-css'));
for(const [name,files] of [
 ['unchanged',[file(baseline)]],
 ['global css',[file(changed.replace('red','blue'))]],
 ['hidden label',[file(changed.replace('display: grid','display: none'))]],
 ['pointer events',[file(changed.replace('display: grid','pointer-events: none'))]],
 ['unknown selector',[file(changed.replace('.other','.game'))]],
 ['other CSS',[{...file(),path:'src/else.css'}]],
 ['mixed diff',[file(),{status:'M',path:'src/App.tsx'}]],
 ['delete',[{...file(),status:'D'}]],
 ['huge value',[file(changed.replace('1.4rem','100rem'))]],
 ['unexpected wrap',[file(changed.replace('white-space: normal','white-space: pre'))]],
 ['extra declaration',[file(changed.replace('display: grid;','display: grid;\n  opacity: 0;'))]],
 ['extra definition',[file(changed+'\n.other { --sound-label-size: 1rem; }\n')]],
 ['malformed CSS',[file(changed.replace('calc(var','calc(!var'))]],
 ['URL',[file(changed.replace('1.4rem','url(https://example.com)'))]]
])test(name+' escalates',()=>assert.equal(select(files),null));

test('impact planner integrates exact selection and escalates mixed changes',()=>{
  const {impact}=require('./qa-impact-plan.cjs');
  assert.equal(impact([file()]).scope,'picture-label-css');
  assert.equal(impact([file(),{status:'M',path:'src/App.tsx'}]).scope,'full');
});
test('exact git comparison reads CSS blobs and rejects file mode changes',()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qa-label-')),cwd=process.cwd();
 const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const write=css=>fs.writeFileSync(path.join(dir,'src/index.css'),css);
 try{
  git('init');git('config','user.email','qa@example.invalid');git('config','user.name','QA fixture');
  fs.mkdirSync(path.join(dir,'src'));write(baseline);git('add','.');git('commit','-m','base');const base=git('rev-parse','HEAD');
  write(changed);git('add','.');git('commit','-m','labels');const candidate=git('rev-parse','HEAD');
  process.chdir(dir);const {fromGit}=require('./qa-impact-plan.cjs');
  assert.equal(fromGit(base,candidate).scope,'picture-label-css');
  git('update-index','--chmod=+x','src/index.css');git('commit','-m','mode');
  assert.equal(fromGit(base,git('rev-parse','HEAD')).scope,'full');
 }finally{process.chdir(cwd);fs.rmSync(dir,{recursive:true,force:true});}
});
