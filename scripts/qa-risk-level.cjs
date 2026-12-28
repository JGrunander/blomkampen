const assert = require('node:assert/strict');
const fs = require('node:fs');
// Conservative classifier: unknown changes require full regression.
function classify(files) {
 if (!files.length) return 4;
 return Math.max(...files.map(f => {
  if (f.status !== 'modified') return 4;
  if (/^src\/content\/catalog\/entries-\d+\.json$/.test(f.path) && f.before && f.after) {
   try {
    const a=JSON.parse(f.before), b=JSON.parse(f.after);
    if (!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length) return 4;
    let changed=false;
    for(let i=0;i<a.length;i++){
     const x={...a[i]},y={...b[i]};
     for(const k of ['hint','vagueHint']){
      if(x[k]!==y[k]) {if(typeof y[k]!=='string'||!y[k].trim())return 4;changed=true;}
      delete x[k];delete y[k];
     }
     if(JSON.stringify(x)!==JSON.stringify(y))return 4;
    }
    return changed?1:4;
   }catch{return 4;}
  }
  if (/^public\/.+\.(webp|png|jpg|jpeg|mp3|wav|ogg)$/.test(f.path)) return 2;
  if (/^src\/.+\.css$/.test(f.path)) return 3;
  return 4;
 }));
}
function normalizeTextLiterals(value) {
 if (typeof value !== 'string') return null;
 return value
  .replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g,'""')
  .replace(/>\s+</g,'><')
  .replace(/\s+/g,' ');
}
function publicationTrack(files) {
 if (!Array.isArray(files) || !files.length) return {track:'ordinary',reason:'empty or unknown diff'};
 if (files.length>10) return {track:'ordinary',reason:'change package is too broad for a fast track'};
 if (files.some(f=>!f || f.status!=='M')) return {track:'ordinary',reason:'added, deleted or unverified changes require ordinary QA'};
 const allowed=[];
 for (const f of files) {
  if (/^src\/.*\.css$/.test(f.path)) { allowed.push(true); continue; }
  if (/^src\/components\/.*\.(tsx|jsx)$/.test(f.path) && typeof f.before==='string' && typeof f.after==='string') {
   const before=normalizeTextLiterals(f.before),after=normalizeTextLiterals(f.after);
   if (before!==after) { allowed.push(false); continue; }
   allowed.push(true); continue;
  }
  if (/^src\/content\/catalog\/entries-\d+\.json$/.test(f.path) && typeof f.before==='string' && typeof f.after==='string') {
   try {
    const a=JSON.parse(f.before),b=JSON.parse(f.after);
    if (!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length) return {track:'ordinary',reason:'catalog structure changed'};
    let changed=false;
    for(let i=0;i<a.length;i++){
     const x={...a[i]},y={...b[i]};
     for(const k of ['hint','vagueHint']) {
      if(x[k]!==y[k]) changed=true;
      delete x[k];delete y[k];
     }
     if(JSON.stringify(x)!==JSON.stringify(y)) return {track:'ordinary',reason:'catalog identity or gameplay metadata changed'};
    }
    allowed.push(changed);continue;
   } catch { return {track:'ordinary',reason:'invalid catalog JSON'}; }
  }
  if (/^public\/.+\.(webp|png|jpg|jpeg)$/.test(f.path)) { allowed.push(true); continue; }
  allowed.push(false);
 }
 if (!allowed.every(Boolean)) return {track:'ordinary',reason:'unknown or mixed gameplay change; ordinary QA required'};
 return {track:'fast',reason:'bounded text, style or image change with targeted QA'};
}
module.exports={classify,publicationTrack};
if(require.main===module && process.argv[2] !== '--compare'){
 const p='src/content/catalog/entries-00.json', before=JSON.stringify([{entryId:'x',hint:'old',acceptedAnswers:['X']}]);
 const f={path:p,status:'modified',before,after:JSON.stringify([{entryId:'x',hint:'new',acceptedAnswers:['X']}])};
 assert.equal(classify([f]),1);
 assert.equal(classify([{...f,after:f.after.replace('"X"','"Y"')}]),4);
 assert.equal(classify([f,{path:'src/App.tsx',status:'modified'}]),4);
 assert.equal(classify([{path:'public/a.webp',status:'modified'}]),2);
 assert.equal(classify([{path:'src/a.css',status:'modified'}]),3);
 assert.equal(classify([]),4);
 assert.equal(classify([{...f,status:'added'}]),4);
 console.log('7 risk classification checks passed');
 assert.equal(publicationTrack([{status:'M',path:'src/index.css',before:'a',after:'b'}]).track,'fast');
 assert.equal(publicationTrack([{status:'M',path:'src/components/ShareCategories.tsx',before:'const x=\"gamla\"',after:'const x=\"nya\"'}]).track,'fast');
 assert.equal(publicationTrack([{status:'M',path:'src/App.tsx',before:'',after:''},{status:'A',path:'src/new.ts'}]).track,'ordinary');
 testPriority();
 if(process.argv[2]) console.log('QA level:',classify(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))));
}

// Failure priority (distinct from change-risk level above). Never downgrade
// unknown/new errors by filename alone. Required QA jobs remain strict.
function prioritize(base, candidate, approved = []) {
  const { compare } = require('./compare-vitest-reports.cjs');
  const findings = compare(base, candidate);
  const oldFailures = [];
  for (const [key, values] of candidate) {
    const old = [...(base.get(key) || [])];
    for (const entry of values) {
      const match = old.findIndex(v => v.status === entry.status && v.reason === entry.reason);
      if (match < 0) continue;
      old.splice(match, 1);
      if (entry.status === 'failed') oldFailures.push({key:JSON.parse(key),problem:'unchanged baseline failure',...entry,priority:'P4'});
    }
  }
  const classified = findings.map(f => {
    // Approved P3 exceptions must match the full test identity and normalized
    // reason, have a review reference, and never permit missing/skipped tests.
    const accepted = f.problem === 'new or changed result' && f.status === 'failed' && f.key.length === 2 &&
      approved.some(a => a.review && JSON.stringify(a.key) === JSON.stringify(f.key) && a.reason === f.reason);
    return {...f,priority:accepted?'P3':'P2'};
  });
  return {blocking:classified.some(f=>f.priority==='P2'),findings:[...classified,...oldFailures]};
}
function reportPriority([baseFile,candidateFile,baseRoot,candidateRoot,output]) {
  const {inventory}=require('./compare-vitest-reports.cjs');
  try {
    const approvedPath=require('node:path').join(baseRoot,'scripts','qa-approved-minor.json');
    const approved=fs.existsSync(approvedPath)?JSON.parse(fs.readFileSync(approvedPath,'utf8')):[];
    assert(Array.isArray(approved),'Invalid approved minor list');
    const result=prioritize(inventory(baseFile,baseRoot),inventory(candidateFile,candidateRoot),approved);
    fs.writeFileSync(output,JSON.stringify(result,null,2));
    const counts=Object.fromEntries(['P1','P2','P3','P4'].map(p=>[p,result.findings.filter(f=>f.priority===p).length]));
    const summary='QA priority: '+JSON.stringify(counts)+'; '+(result.blocking?'BLOCK':'PASS with recorded follow-up');
    console.log(summary);
    // Only the log: which results block, so that the cause can be read without the artifact.
    for(const f of result.findings.filter(f=>f.priority==='P2').slice(0,40)) console.log('P2 '+f.problem+': '+f.key.join(' > ')+' | '+String(f.reason||'').slice(0,240).replace(/\s+/g,' '));
    if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n');
    process.exitCode=result.blocking?1:0;
  } catch(e) {
    fs.writeFileSync(output,JSON.stringify({blocking:true,findings:[{priority:'P1',problem:'Invalid/incomplete comparison',reason:e.message}]},null,2));
    console.error(e);
    process.exitCode=1;
  }
}
function testPriority() {
  const key=JSON.stringify(['src/test/flow.test.tsx','opens exercise']);
  const map=(status,reason='')=>new Map([[key,[{status,reason}]]]);
  const old=map('failed','old failure');
  const pass=map('passed');
  assert.equal(prioritize(old,old).findings[0].priority,'P4');
  assert.equal(prioritize(old,old).blocking,false);
  assert.equal(prioritize(pass,old).findings[0].priority,'P2');
  assert.equal(prioritize(old,map('failed','different failure')).blocking,true);
  assert.equal(prioritize(pass,new Map()).blocking,true);
  const approval=[{key:JSON.parse(key),reason:'old failure',review:'reviewed cosmetic mismatch'}];
  assert.equal(prioritize(pass,old,approval).findings[0].priority,'P3');
  assert.equal(prioritize(pass,old,approval).blocking,false);
  assert.equal(prioritize(pass,map('skipped'),approval).blocking,true);
  assert.equal(prioritize(pass,map('failed','different failure'),approval).blocking,true);
  console.log('9 priority assertions passed');
}
module.exports.prioritize=prioritize;

if(require.main===module && process.argv[2]==='--compare') reportPriority(process.argv.slice(3));
