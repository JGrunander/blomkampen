import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
const contract=JSON.parse(fs.readFileSync('docs/content-review/asset-delivery-contract.json','utf8'));
const manifest=JSON.parse(fs.readFileSync(process.argv[2] || 'docs/content-review/asset-delivery-manifest.json','utf8'));
const errors=[], ids=new Set();
for(const a of manifest.assets){
 const fail=m=>errors.push(String(a.id)+': '+m);
 for(const k of contract.requiredFields) if(!(k in a)) fail('missing '+k);
 if(!a.id || ids.has(a.id)) fail('missing or duplicate ID'); ids.add(a.id);
 if(!contract.states.includes(a.state)) fail('unknown state');
 if(!['speech','effects','images'].includes(a.kind)) fail('unknown kind');
 const owners=[contract.owners[a.kind]].flat();
 if(!owners.includes(a.owner)) fail('invalid owner');
 if(['qa-passed','ready','integrated','production-verified'].includes(a.state)){
  if(a.qa?.passed!==true || a.qa?.rejected===true) fail('QA not passed');
  if(!/^[a-f0-9]{64}$/.test(a.sha256||'')) fail('invalid hash');
  if(!a.fallback) fail('missing fallback');
 }
 if(['integrated','production-verified'].includes(a.state)){
  if(!a.integrationCommit || a.testsPassed!==true) fail('integration evidence missing');
 }
 if(a.state==='production-verified' && !a.deploymentEvidence) fail('deployment evidence missing');
 if(a.localFile){
  const root=path.resolve(process.cwd()), file=path.resolve(root,a.localFile);
  if(!file.startsWith(root+path.sep)) fail('unsafe path');
  else if(!fs.existsSync(file)) fail('file missing');
  else if(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==a.sha256) fail('hash mismatch');
 }
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Validated '+ids.size+' asset records; this is not a deployment check.');
