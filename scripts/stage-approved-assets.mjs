// Stage verified assets from a local private bank into a build-only directory.
// No network access, no credentials, no writes to tracked originals.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const [bankArg, manifestArg, outputArg] = process.argv.slice(2);
if (!bankArg || !manifestArg || !outputArg) throw Error('Usage: node scripts/stage-approved-assets.mjs BANK MANIFEST OUTPUT');
const bank=fs.realpathSync(bankArg), out=path.resolve(outputArg);
if(fs.existsSync(out)) throw Error('Output must be a new build-only directory');
const manifest=JSON.parse(fs.readFileSync(manifestArg,'utf8'));
const jobs=[], ids=new Set();
for(const a of manifest.assets){
 if(!['ready','integrated','production-verified'].includes(a.state)) continue;
 if(!['effects','images'].includes(a.kind)) continue;
 if(a.qa?.passed!==true || a.qa?.rejected===true || !a.fallback) throw Error('QA/fallback missing: '+a.id);
 if(!/^[a-z0-9][a-z0-9-]*$/.test(a.id) || ids.has(a.id)) throw Error('Invalid/duplicate ID: '+a.id);
 ids.add(a.id);
 if(a.scope!=='language-independent') throw Error('Shared asset must be language-independent: '+a.id);
 if(typeof a.bankFile!=='string' || path.isAbsolute(a.bankFile)) throw Error('Invalid bank path');
 const file=fs.realpathSync(path.resolve(bank,a.bankFile));
 if(!file.startsWith(bank+path.sep) || !fs.statSync(file).isFile()) throw Error('Unsafe bank path');
 const ext=path.extname(file).toLowerCase();
 if(!(a.kind==='effects'?['.mp3']:['.webp','.png','.jpg','.jpeg']).includes(ext)) throw Error('Unexpected format');
 const bytes=fs.readFileSync(file);
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==a.sha256) throw Error('Hash mismatch: '+a.id);
 jobs.push({a,bytes,name:a.kind+'/'+a.id+'-'+a.sha256.slice(0,12)+ext});
}
fs.mkdirSync(out,{recursive:false});
const index={effects:{},images:{}};
for(const {a,bytes,name} of jobs){
 const dest=path.join(out,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes,{flag:'wx'});
 index[a.kind][a.id]={file:name,fallback:a.fallback};
}
fs.writeFileSync(path.join(out,'index.json'),JSON.stringify(index,null,2)+'\n',{flag:'wx'});
console.log('Staged '+jobs.length+' assets; deployment and playback QA still required.');
