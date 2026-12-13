const assert = require('node:assert/strict');
const fs = require('node:fs');
// Conservative shadow classifier: no existing required checks are bypassed.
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
module.exports={classify};
if(require.main===module){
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
 if(process.argv[2]) console.log('QA level:',classify(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))));
}
