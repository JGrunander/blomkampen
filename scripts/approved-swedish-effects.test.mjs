import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import {loadApprovedSwedishEffects} from './approved-swedish-effects.ts';
const dir = mkdtempSync(join(tmpdir(),'sfx-test-')); const path=join(dir,'private.json');
try {
const b = Buffer.from('synthetic test bytes, not a production MP3');
const entry={approved:true,commercialUseVerified:true,sha256:createHash('sha256').update(b).digest('hex'),mp3Base64:b.toString('base64')};
const run=(x)=>{writeFileSync(path,JSON.stringify(x));return loadApprovedSwedishEffects(path)};
assert.deepEqual(loadApprovedSwedishEffects(undefined),{});
assert.deepEqual(run({}),{});
assert.deepEqual(run({dog:entry,cat:entry,siren:entry}),{dog:'data:audio/mpeg;base64,'+entry.mp3Base64,cat:'data:audio/mpeg;base64,'+entry.mp3Base64,siren:'data:audio/mpeg;base64,'+entry.mp3Base64});
for(const id of ['piano','guitar','keys','clap','knock','rain','snowstorm','ticking','__proto__']) assert.throws(()=>run({[id]:entry}));
for(const x of [{...entry,approved:false},{...entry,commercialUseVerified:false},{...entry,sha256:'0'.repeat(64)},{...entry,mp3Base64:entry.mp3Base64+'!'},{...entry,mp3Base64:''},null]) assert.throws(()=>run({cat:x}));
for(const x of [[],null,7,'bad']) assert.throws(()=>run(x));
console.log('Manifest assertions OK; no production sound or network used');
} finally {rmSync(dir,{recursive:true,force:true})}
