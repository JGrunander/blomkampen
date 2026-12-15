const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const {isDeepStrictEqual} = require('node:util');

const FULL = ['unit:all','browser:all'];
const FOCUSED = ['content:build','word-bank-qa','unit:catalog/sharedGame/runtimeHints','browser:exact changed entries'];
const CATALOG = /^src\/content\/catalog\/entries-\d+\.json$/;
function impact(files) {
  function fallback(reason) { return {scope:'full',reason,entries:[],shards:[1,2,3,4],coverage:FULL}; }
  if (!Array.isArray(files) || !files.length) return fallback('empty or unknown diff');
  const entries = [];
  for (const f of files) {
    if (f.status !== 'M' || !CATALOG.test(f.path)) {
      return fallback('unverified dependency scope: '+String(f.path));
    }
    let before, after;
    try { before=JSON.parse(f.before); after=JSON.parse(f.after); } catch {return fallback('invalid catalog JSON');}
    if (!Array.isArray(before) || !Array.isArray(after) || before.length!==after.length) return fallback('catalog structure changed');
    for (let i=0;i<before.length;i++) {
      const a=before[i], b=after[i];
      if (isDeepStrictEqual(a,b)) continue;
      if (!a || !b || typeof a!=='object' || typeof b!=='object') return fallback('invalid entry');
      const {hint:oldHint,vagueHint:oldVague,...oldRest}=a;
      const {hint:newHint,vagueHint:newVague,...newRest}=b;
      if (!isDeepStrictEqual(oldRest,newRest)) return fallback('entry identity, answer, media or metadata changed');
      // First verified narrow contract: ordinary native Swedish/English vocabulary.
      if (!['sv','en'].includes(b.language)||b.exerciseType!=='vocabulary'||b.reviewStatus!=='published'||
          !/^[\w.-]+$/.test(b.entryId||'')||!Array.isArray(b.acceptedAnswers)||b.acceptedAnswers.length!==1||
          !/^[A-ZÅÄÖ]+$/.test(b.acceptedAnswers[0])||b.requiredMediaId||b.supportClueKey||b.exercisePrompt)
        return fallback('entry not covered by narrow native clue contract: '+b.entryId);
      if (![oldHint,oldVague,newHint,newVague].every(x=>typeof x==='string'&&x.trim()))
        return fallback('missing direct or indirect clue: '+b.entryId);
      entries.push({id:b.entryId,language:b.language,answer:b.acceptedAnswers[0],
        before:{hint:oldHint,vagueHint:oldVague},after:{hint:newHint,vagueHint:newVague}});
    }
  }
  if (!entries.length || new Set(entries.map(e=>e.id)).size!==entries.length) return fallback('no changes or duplicate entry IDs');
  return {scope:'native-clues',reason:'only native sv/en vocabulary clue text changed',entries,shards:[1],coverage:FOCUSED};
}

// Build applies editorial overlays before publication. A raw edit that is
// contradicted by an authoritative revision must fail early, even in mixed PRs.
function sourceConflicts(files, corrections, launch) {
  const sources=new Map();
  for(const c of corrections) {
    for(const field of ['hint','vagueHint']) if(typeof c[field]==='string')
      sources.set(c.entryId+'\0'+field,{value:c[field],source:c.source});
  }
  for(const c of launch) {
    for(const field of ['hint','vagueHint']) if(typeof c.reviewed?.[field]==='string')
      sources.set(c.entryId+'\0'+field,{value:c.reviewed[field],source:'content/source/launch-sv-clue-revisions.json'});
  }
  const conflicts=[];
  for(const f of files) {
    if(f.status!=='M'||!CATALOG.test(f.path))continue;
    const before=JSON.parse(f.before),after=JSON.parse(f.after);
    if(!Array.isArray(before)||!Array.isArray(after))continue;
    const old=new Map(before.map(e=>[e.entryId,e]));
    for(const e of after) {
      const prior=old.get(e.entryId); if(!prior)continue;
      for(const field of ['hint','vagueHint']) {
        const overlay=sources.get(e.entryId+'\0'+field);
        if(overlay && prior[field]!==e[field] && e[field]!==overlay.value)
          conflicts.push({entryId:e.entryId,field,source:overlay.source});
      }
    }
  }
  return conflicts;
}
function readOverlays(read) {
  const prefix='content/source/';
  const name=prefix+'existing-hint-corrections.json';
  const manifest=JSON.parse(read(name));
  const corrections=Array.isArray(manifest)?manifest.map(c=>({...c,source:name})):
    (assert(manifest.schemaVersion===2&&Array.isArray(manifest.files),'Invalid editorial corrections manifest'),
    manifest.files.flatMap(file=>{
      assert(/^existing-review\/[a-zA-Z-]+\.json$/.test(file),'Invalid editorial correction filename');
      const path=prefix+file;
      return JSON.parse(read(path)).map(c=>({...c,source:path}));
    }));
  const launch=JSON.parse(read(prefix+'launch-sv-clue-revisions.json'));
  assert(Array.isArray(launch),'Invalid launch corrections');
  return {corrections,launch};
}

function fromGit(base, candidate) {
  const git=(args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:30*1024*1024});
  assert(/^[a-f0-9]{40}$/.test(base)&&/^[a-f0-9]{40}$/.test(candidate),'exact commit SHA required');
  execFileSync('git',['merge-base','--is-ancestor',base,candidate]);
  const raw=git(['diff','--name-status','--no-renames','-z',base,candidate]).split('\0');
  assert.equal(raw.pop(),'');
  assert.equal(raw.length%2,0);
  const files=[];
  for(let i=0;i<raw.length;i+=2){
    const status=raw[i],path=raw[i+1],f={status,path};
    if(status==='M'&&CATALOG.test(path)){
      f.before=git(['show',base+':'+path]);f.after=git(['show',candidate+':'+path]);
    }
    files.push(f);
  }
  if(files.some(f=>f.status==='M'&&CATALOG.test(f.path))){
    const {corrections,launch}=readOverlays(path=>git(['show',candidate+':'+path]));
    const conflicts=sourceConflicts(files,corrections,launch);
    assert(!conflicts.length,'P1: shadowed catalog edit; update the authoritative review source or align both sources: '+JSON.stringify(conflicts));
  }
  return {...impact(files),base,candidate,files:files.map(({status,path})=>({status,path}))};
}
function writeOutputs(plan) {
  // Avoid Actions output-size limits; escalation is safe and explicit.
  if(JSON.stringify(plan).length>300000) plan={...plan,scope:'full',reason:'impact manifest too large to safely transport',entries:[],shards:[1,2,3,4],coverage:FULL};
  if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,
    'scope='+plan.scope+'\nshards='+JSON.stringify(plan.shards)+'\nplan='+JSON.stringify(plan)+'\n');
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    'QA impact: **'+plan.scope+'** — '+plan.reason+'; '+plan.entries.length+' changed entries; '+plan.coverage.join(', ')+'\n');
  console.log(JSON.stringify(plan,null,2));
}
if(require.main===module){
  const [base,candidate]=process.argv.slice(2);
  if(!base||!candidate)writeOutputs({scope:'full',reason:'non-PR or unspecified comparison',entries:[],shards:[1,2,3,4],coverage:FULL});
  else writeOutputs(fromGit(base,candidate));
}
module.exports={impact,fromGit,sourceConflicts,readOverlays};
