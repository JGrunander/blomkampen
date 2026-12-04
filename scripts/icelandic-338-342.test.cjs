const assert = require("node:assert/strict");
const { test } = require("node:test");
const base = "1d1ae674aea715ed3274577e439725d6cd81d87f";
const locales = ["sv","en","sr","de","es","zh-Hans","ja","ko","fr","fi","nb","da","is"];
const support = locales.slice(0,-1);
const ids = [338,339,340,341,342];
const banks = ids.map((id)=>({id,data:require("../content/source/icelandic-"+id+".json")}));
const rows = banks.flatMap(({data})=>data.rows);
const norm=(v)=>v.normalize("NFC").toLocaleLowerCase("is").trim();
function pair(p,answer) {
  assert.deepEqual(Object.keys(p).sort(),["hint","vagueHint"]);
  assert.ok(p.hint.trim() && p.vagueHint.trim());
  assert.notEqual(norm(p.hint),norm(p.vagueHint));
  assert.ok(!norm(p.hint).includes(norm(answer)),"direct clue contains answer");
  assert.ok(!norm(p.vagueHint).includes(norm(answer)),"vague clue contains answer");
}
for (const {id,data} of banks) {
  test(data.id+" hidden source counts",()=>{
    assert.equal(data.id,"icelandic"+id); assert.equal(data.baseMain,base);
    assert.equal(data.stage,"ordinary-source-candidate-not-runtime");
    assert.equal(data.visibleInLanguageOptions,false); assert.equal(data.publishedEntries,0);
    assert.equal(data.rows.length,10); assert.equal(data.stagedEntries,10);
    assert.equal(data.sourcePairs,130); assert.equal(data.newNativePairs,10); assert.equal(data.newAuthoredSupportPairs,120);
    assert.deepEqual(data.clueLocales,locales); assert.deepEqual(data.dependsOn,[]);
  });
  for (const [i,row] of data.rows.entries()) test(row.entryId+" "+row.displayWord+" schema and clues",()=>{
    assert.equal(row.entryId,"is.ordinary."+id+"."+String(i+1).padStart(2,"0"));
    assert.equal(row.language,"is"); assert.equal(row.partOfSpeech,"noun");
    assert.equal(row.grammaticalCase,"nominative"); assert.equal(row.grammaticalNumber,"singular");
    assert.equal(row.definiteness,"indefinite"); assert.equal(row.exerciseType,"vocabulary");
    assert.deepEqual(row.acceptedAnswers,[row.displayWord]);
    assert.equal(row.displayWord,row.displayWord.normalize("NFC").toLocaleUpperCase("is"));
    assert.match(row.displayWord,/^[\p{Script=Latin}]+$/u); assert.match(row.level,/^(easy|medium)$/);
    const e=row.usageEvidence;
    assert.equal(norm(row.displayWord),e.attestedForm); assert.equal(e.attestedLemma,e.attestedForm); assert.equal(e.inflectionTag,"NFET");
    assert.equal(row.grammaticalGender,{kk:"masculine",kvk:"feminine",hk:"neuter"}[e.attestedGender]);
    assert.ok(Number.isInteger(e.binId)&&e.binId>0);
    assert.ok(e.sources.some((s)=>s.role==="BÍN-lemma-gender-morphology"&&s.url==="https://bin.arnastofnun.is/leit/?id="+e.binId));
    assert.equal(row.conceptId,"ordinary.common."+e.editorialSense);
    assert.deepEqual(Object.keys(row.hintTranslations),support);
    for (const p of Object.values(row.hintTranslations)) pair(p,row.displayWord);
    pair({hint:row.hint,vagueHint:row.vagueHint},row.displayWord);
  });
}
test("50 unique IDs concepts and answers",()=>{
  assert.equal(rows.length,50);
  assert.equal(new Set(rows.map(r=>r.entryId)).size,50);
  assert.equal(new Set(rows.map(r=>r.conceptId)).size,50);
  assert.equal(new Set(rows.map(r=>norm(r.displayWord))).size,50);
});
test("650 complete direct-vague pairs",()=>{
  let n=0; for (const row of rows) for (const loc of locales) {
    const p=loc==="is"?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[loc];
    assert.notEqual(norm(p.hint),norm(p.vagueHint)); n++;
  } assert.equal(n,650);
});
test("answer-leak guard is active",()=>{
  assert.throws(()=>pair({hint:"Dæmi með lykill.",vagueHint:"Opnar dyr."},"LYKILL"),/contains answer/);
});
