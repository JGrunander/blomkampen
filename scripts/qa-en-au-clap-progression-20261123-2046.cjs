const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const bank=JSON.parse(fs.readFileSync(path.join(__dirname,'..','src/content/soundPlay/en-AU-clap-progression-20261123-2046-draft.json'),'utf8'));
function validate(b){if(b.activationAllowed!==false||b.newPlayableTasks!==0||b.locale!=="en-AU"||b.syllableTasks.length!==29)throw Error("bank");const ids=new Set(),words=new Set();for(const t of b.syllableTasks){if(ids.has(t.id)||words.has(t.word.toLowerCase()))throw Error("dup");ids.add(t.id);words.add(t.word.toLowerCase());if(t.proposedParts.join("")!==t.word||t.proposedParts.length!==t.count||![3,4].includes(t.count)||!t.proposedParts.every(s=>/^[a-z]+$/.test(s)))throw Error("parts");if(t.clue!=="How many syllables do you hear?"||t.answerText!==`${t.count} syllables`||t.sourceOnly!==true||t.playable!==false||t.phonologyApproved!==false||t.realVoiceApproved!==false||t.locale!=="en-AU")throw Error("task");}if(b.syllableTasks.filter(t=>t.count===4).length!==7)throw Error("distribution");return true}
assert.equal(validate(bank),true);
const mutations=[b=>b.syllableTasks[0].count++,
b=>b.syllableTasks[1].word=b.syllableTasks[0].word,
b=>b.syllableTasks[0].proposedParts[0]="x",
b=>b.activationAllowed=true,
b=>b.syllableTasks[0].playable=true,
b=>b.syllableTasks[0].clue="asparagus",
b=>b.syllableTasks[0].phonologyApproved=true];for(const m of mutations){const b=JSON.parse(JSON.stringify(bank));m(b);assert.throws(()=>validate(b));}
console.log('29 source rows, 7 negative mutations rejected; no runtime acceptance');
