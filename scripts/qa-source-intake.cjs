const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { isDeepStrictEqual } = require('node:util');
const inbox = /^material-inbox\/images\/spraklekar-([a-z0-9][a-z0-9-]*)\.webp$/;
const approvalPath = 'docs/content-review/material-intake-approvals.json';
const sha = /^[a-f0-9]{40}$/;
const hash = data => createHash('sha256').update(data).digest('hex');
function sourceIntake(files, object, bytes) {
  // Narrow initial contract only: new source WebP files and optional append-only
  // image approvals. No game assets, code, modifications, deletes or other lanes.
  const images = files.filter(f => f.status === 'A' && inbox.test(f.path));
  const approvals = files.filter(f => f.status === 'M' && f.path === approvalPath);
  if (!images.length || images.length + approvals.length !== files.length || approvals.length > 1) return false;
  const byPath = new Map();
  for (const f of images) {
    const o = object(f.path);
    if (!o || o.mode !== '100644' || o.type !== 'blob' || !sha.test(o.blob) || o.size < 20 || o.size > 5 * 1024 * 1024) return false;
    const b = bytes(o.blob);
    if (b.length !== o.size || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii',8,12) !== 'WEBP' || b.readUInt32LE(4) !== b.length - 8) return false;
    byPath.set(f.path, {id:inbox.exec(f.path)[1], blob:o.blob, sha256:hash(b)});
  }
  if (approvals.length) {
    const f = approvals[0], a = JSON.parse(f.before), b = JSON.parse(f.after);
    if (!isDeepStrictEqual(Object.keys(a).sort(), ['approvals','archives','version']) ||
        !isDeepStrictEqual(Object.keys(b).sort(), ['approvals','archives','version']) ||
        a.version !== 1 || b.version !== 1 || !Array.isArray(a.approvals) || !Array.isArray(b.approvals) ||
        !Array.isArray(a.archives) || !isDeepStrictEqual(a.archives,b.archives) ||
        b.approvals.length <= a.approvals.length || !isDeepStrictEqual(a.approvals,b.approvals.slice(0,a.approvals.length))) return false;
    const paths = new Set(), ids = new Set(), targets = new Set();
    for (const row of b.approvals) {
      if (!row || paths.has(row.path) || ids.has(row.id) || targets.has(row.target)) return false;
      paths.add(row.path); ids.add(row.id); targets.add(row.target);
    }
    for (const row of b.approvals.slice(a.approvals.length)) {
      const o = byPath.get(row.path);
      if (!o || !isDeepStrictEqual(Object.keys(row).sort(), ['approved','before','blob','id','kind','path','scope','sha256','target']) ||
          row.approved !== true || row.kind !== 'images' || row.scope !== 'shared' || row.id !== o.id ||
          row.target !== 'src/assets/bornholmslek/bildbank/spraklekar-'+o.id+'.webp' ||
          row.blob !== o.blob || row.sha256 !== o.sha256 ||
          (row.before !== null && !sha.test(row.before))) return false;
    }
  }
  return true;
}
function classify(base,candidate,files) {
  const git=(args, encoding='utf8')=>execFileSync('git',args,{encoding,maxBuffer:8*1024*1024});
  try {
    const obj = p => { const [meta, name] = git(['ls-tree','-l',candidate,'--',p]).trim().split('\t'); if(name!==p)return null;
      const [mode,type,blob,size] = meta.split(/\s+/); return {mode,type,blob,size:Number(size)}; };
    const f = files.map(x=>x.path===approvalPath?{...x,before:git(['show',base+':'+x.path]),after:git(['show',candidate+':'+x.path])}:x);
    // Manifest must not be a symlink.
    if (f.some(x=>x.path===approvalPath) && obj(approvalPath)?.mode!=='100644')return false;
    return sourceIntake(f,obj,blob=>git(['cat-file','blob',blob],'buffer'));
  } catch { return false; }
}
function treeDigest(root) {
  const results = [];
  function walk(dir, relative='') {
    for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))) {
      const rel=relative?relative+'/'+entry.name:entry.name, full=path.join(dir,entry.name);
      if(entry.isDirectory())walk(full,rel);
      else if(entry.isFile())results.push([rel,hash(fs.readFileSync(full))]);
      else throw Error('Unsupported built output: '+rel);
    }
  }
  walk(root); assert(results.some(([name])=>name==='index.html'),'Missing index.html');
  return hash(JSON.stringify(results));
}
function resolve(plan, before, after) {
  const full = reason=>({...plan,scope:'full',reason,shards:[1,2,3,4],coverage:['unit:all','browser:all']});
  if(plan.scope!=='source-intake-pending')return full('unverified source intake proposal');
  try {
    const a=treeDigest(before),b=treeDigest(after);
    if(a!==b)return full('built runtime differs; complete QA required');
    return {...plan,scope:'source-intake',reason:'exact source-only diff and byte-identical complete built app',shards:[1],
      coverage:['unit:all','browser:objectSoundVariation + svBeginnerActivation on exact base and candidate','word-bank-qa','material-intake contracts'],buildDigest:a};
  }catch{return full('build identity could not be established');}
}
if(require.main===module)require('./qa-impact-plan.cjs').writeOutputs(resolve(JSON.parse(process.env.QA_IMPACT_PLAN),process.argv[2],process.argv[3]));
module.exports={sourceIntake,classify,treeDigest,resolve};
