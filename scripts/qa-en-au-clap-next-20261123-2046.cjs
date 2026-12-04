// Standalone structural QA, not phonology or runtime acceptance.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src/content/soundPlay/en-AU-clap-next-20261123-2046-draft.json'), 'utf8'));
const norm = s=>s.normalize("NFKC").toLowerCase().replace(/[\s-]+/g,"");
function validate(b){if(b.activationAllowed!==false||b.newPlayableTasks!==0||b.locale!=="en-AU"||b.syllableTasks.length!==50)throw Error("bank gate");let ids=new Set(),words=new Set();for(let t of b.syllableTasks){if(ids.has(t.id)||words.has(norm(t.word)))throw Error("duplicate");ids.add(t.id);words.add(norm(t.word));if(t.proposedParts.join("")!==t.word||t.proposedParts.length!==t.count||t.count<2||t.count>4||!t.proposedParts.every(s=>/^[a-z]+$/.test(s)))throw Error("parts");if(t.clue!=="How many syllables do you hear?"||t.answerText!==`${t.count} syllables`||!t.sourceOnly||t.playable!==false||t.phonologyApproved!==false||t.realVoiceApproved!==false||t.locale!=="en-AU")throw Error("task");}return true}
assert.equal(validate(bank), true);
const mutations = [b=>b.syllableTasks[0].count++,
b=>b.syllableTasks[1].word=b.syllableTasks[0].word,
b=>b.syllableTasks[0].proposedParts[0]="x",
b=>b.activationAllowed=true,
b=>b.syllableTasks[0].playable=true,
b=>b.syllableTasks[0].clue="acorn",
b=>b.syllableTasks[0].phonologyApproved=true];
for (const mutate of mutations) { const b = JSON.parse(JSON.stringify(bank)); mutate(b); assert.throws(() => validate(b)); }
console.log('50 source rows; 7 negative mutations rejected; no runtime acceptance');
