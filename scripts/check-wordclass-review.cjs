// A reproducibility guard for the reviewed material, not a linguistic certificate.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {root,readBank}=require('./content-tools.cjs');
const source=JSON.parse(fs.readFileSync(path.join(root,'content/source/wordclass-expansion-2026-11-01.json')));
const support=JSON.parse(fs.readFileSync(path.join(root,'content/source/wordclass-support-2026-11-01.json')));
const report=JSON.parse(fs.readFileSync(path.join(root,'docs/content-review/wordclass-review-2026-11-01.json')));
const digest=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
assert.equal(digest(source),report.sourceDigest,'Native source changed: review and refresh the report');
assert.equal(digest(support),report.supportDigest,'Meaning clues changed: review and refresh the report');
for(const [group,text]of Object.entries(source.rows))for(const [i,line]of text.trim().split('\n').entries()){
 const mapping=support.mappings[group+'.'+i];
 assert.equal(mapping?.word,line.split('|')[0],group+'.'+i);
 assert.equal(mapping.sourceHash,crypto.createHash('sha256').update(line).digest('hex'));
 assert.ok(support.clueSets[mapping.key]);
}
const b=readBank(),es=b.entries.filter(e=>e.entryId.startsWith('wordclass.20261101.'));
assert.equal(es.length,report.entries);assert.equal(digest(es),report.entriesDigest);
assert.equal(b.entries.filter(e=>e.reviewStatus!=='published').length,323,'Preserve earlier drafts');
const pairs=Object.values(support.clueSets).flatMap(set=>Object.values(set));
assert.equal(pairs.length,Object.keys(support.clueSets).length*9);
// Detect complete answer leaks in ordinary multi-letter targets. One-character
// grammar particles need contextual reading rather than substring rejection.
for(const e of es){const answer=e.acceptedAnswers[0].toLocaleLowerCase(e.language);if([...answer].length<2)continue;
 const escaped=answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=['ja','ko','zh-Hans'].includes(e.language)?new RegExp(escaped,'iu'):new RegExp('(?<![\\p{L}\\p{M}])'+escaped+'(?![\\p{L}\\p{M}])','iu');
 for(const field of ['hint','vagueHint'])assert.ok(!pattern.test(e[field]),e.entryId+' answer leaked in '+field);
}
console.log(`PASS: ${es.length} reproducible expansion entries; ${pairs.length} shared meaning/language pairs; explicit links and earlier drafts preserved.`);
