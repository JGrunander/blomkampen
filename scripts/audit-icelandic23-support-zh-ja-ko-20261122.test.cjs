'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../content/source/icelandic-23-support-zh-ja-ko-20261122.json'),'utf8'));
const ids=[["is.ordinary.23.01","school.technology.keyboard","LYKLABORÐ"],["is.ordinary.23.02","school.technology.screen","SKJÁR"],["is.ordinary.23.03","school.technology.printer","PRENTARI"],["is.ordinary.23.04","school.technology.headphones","HEYRNARTÓL"],["is.ordinary.23.05","school.technology.tablet","SPJALDTÖLVA"],["is.ordinary.23.06","school.technology.smartphone","SNJALLSÍMI"],["is.ordinary.23.07","school.technology.charger","HLEÐSLUTÆKI"],["is.ordinary.23.08","school.technology.battery","RAFHLAÐA"],["is.ordinary.23.09","school.technology.computer-mouse","TÖLVUMÚS"],["is.ordinary.23.10","school.technology.webcam","VEFMYNDAVÉL"],["is.ordinary.23.11","school.technology.router","NETBEINIR"],["is.ordinary.23.12","school.technology.usb-memory","MINNISLYKILL"],["is.ordinary.23.13","school.technology.loudspeaker","HÁTALARI"],["is.ordinary.23.14","school.technology.program","FORRIT"],["is.ordinary.23.15","school.technology.web-page","VEFSÍÐA"],["is.ordinary.23.16","school.technology.touchscreen","SNERTISKJÁR"]];
const languages=['zh-Hans','ja','ko'];
test('source flags and source identity',()=>{
assert.equal(data.stage,'source-only-draft-not-runtime');
assert.equal(data.basePullRequest,86);
assert.equal(data.baseSourceBlobSha,'92ab39f2d78be7baf4b79569890ed4750591825c');
assert.equal(data.independentNativeAcceptance,false);
assert.equal(data.publishedEntries,0);
assert.equal(data.newWordEntries,0);
assert.equal(data.additionalHintPairs,48);
assert.deepEqual(data.additionalHintLocales,languages);
assert.deepEqual(data.rows.map(r=>[r.entryId,r.conceptId,r.displayWord]),ids);
});
test('48 source-linked pairs, distinct text, language script and no Icelandic answer leakage',()=>{
const seen=new Set();
const pattern={'zh-Hans':/[\u4e00-\u9fff]/,ja:/[\u3040-\u30ff]/,ko:/[\uac00-\ud7a3]/};
for(const r of data.rows){
 assert.deepEqual(Object.keys(r.translations),languages);
 for(const lang of languages){
  const {hint,vagueHint}=r.translations[lang];
  for(const s of [hint,vagueHint]){
   assert.equal(typeof s,'string');assert.ok(s.length>=10,r.entryId+' '+lang+' length');
   assert.match(s,pattern[lang]);assert.ok(!s.toUpperCase().includes(r.displayWord),r.entryId+' leak');
   assert.ok(!seen.has(lang+'|'+s),r.entryId+' duplicate');
   seen.add(lang+'|'+s);
  }
  assert.notEqual(hint,vagueHint,r.entryId+' identical hint pair');
 }
}
assert.equal(seen.size,96);
});
test('optional exact original source comparison',()=>{
const src=path.resolve(__dirname,'../content/source/icelandic-23.json');
if(!fs.existsSync(src))return;
const base=JSON.parse(fs.readFileSync(src,'utf8'));
assert.deepEqual(data.rows.map(r=>[r.entryId,r.conceptId,r.displayWord]),base.rows.map(r=>[r.entryId,r.conceptId,r.displayWord]));
});
