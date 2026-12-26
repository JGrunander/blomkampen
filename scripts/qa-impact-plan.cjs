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
  const labelPlan=require('./qa-picture-label-css.cjs').select(files);
  if(labelPlan)return labelPlan;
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
      entries.push({id:b.entryId,language:b.language,conceptId:b.conceptId,answer:b.acceptedAnswers[0],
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

const REVIEW = /^content\/source\/existing-review\/(sv|en)\.json$/;
function editorialImpact(files,catalog,overlays) {
  const full=reason=>({scope:'full',reason,entries:[],shards:[1,2,3,4],coverage:FULL});
  if(!files.length||files.some(f=>f.status!=='M'||!REVIEW.test(f.path)))return full('mixed or unverified source');
  const native=new Map(catalog.map(e=>[e.entryId,e]));
  const launch=new Set(overlays.launch.map(e=>e.entryId));
  const sources=new Map(overlays.corrections.map(e=>[e.entryId,e.source]));
  const entries=[];
  for(const f of files){
    const lang=REVIEW.exec(f.path)[1],a=JSON.parse(f.before),b=JSON.parse(f.after);
    if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return full('editorial structure changed');
    for(let i=0;i<a.length;i++){
      if(isDeepStrictEqual(a[i],b[i]))continue;
      const {hint:oldHint,vagueHint:oldVague,...old}=a[i],{hint:newHint,vagueHint:newVague,...next}=b[i];
      if(!isDeepStrictEqual(old,next))return full('editorial metadata or identity changed');
      const e=native.get(next.entryId);
      if(!e||e.language!==lang||e.exerciseType!=='vocabulary'||e.reviewStatus!=='published'||
         e.conceptId!==next.conceptId||e.displayWord!==next.displayWord||sources.get(e.entryId)!==f.path||
         launch.has(e.entryId)||e.requiredMediaId||e.supportClueKey||e.exercisePrompt||
         e.acceptedAnswers?.length!==1||!/^[A-ZÅÄÖ]+$/.test(e.acceptedAnswers[0]))
        return full('entry has unverified native source or later override: '+next.entryId);
      if(![oldHint,oldVague,newHint,newVague].every(x=>typeof x==='string'&&x.trim()))
        return full('missing editorial clue pair');
      entries.push({id:e.entryId,language:lang,conceptId:e.conceptId,answer:e.acceptedAnswers[0],source:f.path,
        before:{hint:oldHint,vagueHint:oldVague},after:{hint:newHint,vagueHint:newVague}});
    }
  }
  if(!entries.length||new Set(entries.map(e=>e.id)).size!==entries.length)return full('empty or duplicate editorial targets');
  return {scope:'review-pending',reason:'authoritative clue-only change; effective dependencies must be verified before reduced QA',entries,shards:[1,2,3,4],coverage:FULL};
}

const LAUNCH='content/source/launch-sv-clue-revisions.json';
function launchImpact(files,catalog){
  const full=reason=>({scope:'full',reason,entries:[],shards:[1,2,3,4],coverage:FULL});
  if(files.length!==1||files[0].status!=='M'||files[0].path!==LAUNCH)return full('mixed launch source');
  const a=JSON.parse(files[0].before),b=JSON.parse(files[0].after);
  if(!Array.isArray(a)||!Array.isArray(b)||b.length<=a.length)return full('launch revision is not append-only');
  const old=new Map(a.map(e=>[e.entryId,e])),next=new Map(b.map(e=>[e.entryId,e]));
  if(old.size!==a.length||next.size!==b.length||a.some(e=>!isDeepStrictEqual(e,next.get(e.entryId))))return full('previous launch revisions changed');
  const rows=new Map(catalog.map(e=>[e.entryId,e])),entries=[];
  for(const r of b.filter(x=>!old.has(x.entryId))){
    const e=rows.get(r.entryId);
    if(!e||e.language!=='sv'||e.exerciseType!=='vocabulary'||e.reviewStatus!=='published'||
       e.conceptId!==r.conceptId||e.displayWord!==r.displayWord||e.acceptedAnswers?.length!==1||
       !/^[A-ZÅÄÖ]+$/.test(e.acceptedAnswers[0])||e.requiredMediaId||e.supportClueKey||e.exercisePrompt||
       !isDeepStrictEqual(Object.keys(r).sort(),['conceptId','displayWord','entryId','previous','reviewed'])||
       ![r.previous,r.reviewed].every(p=>p&&isDeepStrictEqual(Object.keys(p).sort(),['hint','vagueHint'])&&Object.values(p).every(x=>typeof x==='string'&&x.trim()))||
       isDeepStrictEqual(r.previous,r.reviewed))return full('unverified launch revision '+r.entryId);
    entries.push({id:e.entryId,language:'sv',conceptId:e.conceptId,answer:e.acceptedAnswers[0],source:LAUNCH,before:r.previous,after:r.reviewed});
  }
  return {scope:'review-pending',reason:'append-only reviewed Swedish launch clues; effective dependency comparison required',entries,shards:[1,2,3,4],coverage:FULL};
}

// A companion signature ledger is not an independent gameplay change.
// Only append-only records for the exact clue IDs already selected may narrow.
// The mandatory word-bank-qa still verifies the actual reviewed signatures.
const SUCCESSORS='content/source/sync-review-successors.json';
function withReviewSuccessors(plan,files){
  const companion=files.filter(f=>f.path===SUCCESSORS);
  if(!companion.length)return plan;
  const full=reason=>({scope:'full',reason,entries:[],shards:[1,2,3,4],coverage:FULL});
  if(plan.scope!=='review-pending'||companion.length!==1||companion[0].status!=='M')
    return full('unverified review successor change');
  let a,b;
  try{a=JSON.parse(companion[0].before);b=JSON.parse(companion[0].after);}
  catch{return full('invalid review successor JSON');}
  if(!a||!b||!Array.isArray(a.entries)||!Array.isArray(b.entries))return full('invalid review successor ledger');
  const {entries:old,...oldMeta}=a,{entries:next,...newMeta}=b;
  if(!isDeepStrictEqual(oldMeta,newMeta)||next.length<=old.length||
      !isDeepStrictEqual(old,next.slice(0,old.length)))return full('historic review successor data changed');
  const selected=new Set(plan.entries.map(e=>e.id));
  const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
  const added=next.slice(old.length);
  // An entry changed before may get one new row per package. It must keep the same
  // original review; check-workstream-content.cjs verifies the exact new text.
  if(new Set(added.map(e=>e?.entryId)).size!==added.length)return full('duplicate review successor ID');
  const latest=new Map(old.map(e=>[e.entryId,e]));
  for(const row of added){
    if(!row||!selected.has(row.entryId)||
       !isDeepStrictEqual(Object.keys(row).sort(),['current','decision','entryId','historicalComparisonSignature','previous'])||
       !sha(row.current)||!sha(row.historicalComparisonSignature)||
       typeof row.decision!=='string'||!row.decision.trim()||
       !row.previous||typeof row.previous!=='object'||Array.isArray(row.previous)||
       !Object.keys(row.previous).length||
       !Object.entries(row.previous).every(([k,v])=>['reviewedEntrySignatures','secondReviewSignatures','entrySignatures','grammarReviewSignatures'].includes(k)&&sha(v)))
      return full('unverified review successor entry '+row?.entryId);
    const earlier=latest.get(row.entryId);
    if(earlier&&(!isDeepStrictEqual(earlier.previous,row.previous)||earlier.current!==row.historicalComparisonSignature||earlier.current===row.current))
      return full('review successor does not continue the latest approved version '+row.entryId);
  }
  return {...plan,reason:plan.reason+'; exact append-only review signature companion',successors:added.map(e=>e.entryId)};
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
    if(status==='M'&&(CATALOG.test(path)||REVIEW.test(path)||path===LAUNCH||path===SUCCESSORS||path==='src/index.css'||/^src\/components\/.*\.(tsx|jsx)$/.test(path))){
      f.before=git(['show',base+':'+path]);f.after=git(['show',candidate+':'+path]);
    }
    if(path==='src/index.css' && status==='M' && [base,candidate].some(sha=>!git(['ls-tree',sha,'--',path]).startsWith('100644 blob '))) f.status='unverified-mode';
    files.push(f);
  }
  if(require('./qa-source-intake.cjs').classify(base,candidate,files)) {
    return {scope:'source-intake-pending',reason:'exact source-only image addition; complete build identity required',entries:[],shards:[1,2,3,4],coverage:FULL,base,candidate,files:files.map(({status,path})=>({status,path}))};
  }
  if(files.some(f=>f.status==='M'&&CATALOG.test(f.path))){
    const {corrections,launch}=readOverlays(path=>git(['show',candidate+':'+path]));
    const conflicts=sourceConflicts(files,corrections,launch);
    assert(!conflicts.length,'P1: shadowed catalog edit; update the authoritative review source or align both sources: '+JSON.stringify(conflicts));
  }
  let plan=impact(files);
  const sourceFiles=files.filter(f=>f.path!==SUCCESSORS);
  if(sourceFiles.length&&sourceFiles.every(f=>f.status==='M'&&(REVIEW.test(f.path)||f.path===LAUNCH))){
    const read=path=>git(['show',candidate+':'+path]);
    const paths=git(['ls-tree','-r','--name-only',candidate,'src/content/catalog']).trim().split('\n').filter(p=>CATALOG.test(p));
    const catalog=paths.flatMap(p=>JSON.parse(read(p)));
    plan=sourceFiles.length===1&&sourceFiles[0].path===LAUNCH?launchImpact(sourceFiles,catalog):editorialImpact(sourceFiles,catalog,readOverlays(read));
    plan=withReviewSuccessors(plan,files);
  }
  if(plan.scope==='native-clues')plan={...plan,scope:'review-pending',reason:'raw clue-only change; effective dependencies must be verified before reduced QA',shards:[1,2,3,4],coverage:FULL};
  const track=require('./qa-risk-level.cjs').publicationTrack(files);
  return {...plan,base,candidate,publicationTrack:track.track,publicationReason:track.reason,files:files.map(({status,path})=>({status,path}) )};
}
function writeOutputs(plan) {
  // Avoid Actions output-size limits; escalation is safe and explicit.
  if(JSON.stringify(plan).length>300000) plan={...plan,scope:'full',reason:'impact manifest too large to safely transport',entries:[],shards:[1,2,3,4],coverage:FULL};
  if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,
    'scope='+plan.scope+'\nshards='+JSON.stringify(plan.shards)+'\npublication_track='+(plan.publicationTrack||'ordinary')+'\nplan='+JSON.stringify(plan)+'\n');
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    'QA impact: **'+plan.scope+'** — '+plan.reason+'; '+plan.entries.length+' changed entries; '+plan.coverage.join(', ')+'\n');
  console.log(JSON.stringify(plan,null,2));
}
if(require.main===module){
  const [base,candidate]=process.argv.slice(2);
  if(!base||!candidate)writeOutputs({scope:'full',reason:'non-PR or unspecified comparison',entries:[],shards:[1,2,3,4],coverage:FULL});
  else writeOutputs(fromGit(base,candidate));
}
module.exports={impact,fromGit,sourceConflicts,readOverlays,editorialImpact,launchImpact,withReviewSuccessors,writeOutputs};
