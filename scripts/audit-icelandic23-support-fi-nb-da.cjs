'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const data = JSON.parse(fs.readFileSync(path.join(__dirname,'../content/source/icelandic-23-support-fi-nb-da-20261122.json'),'utf8'));
const expected = [
  {
    "entryId": "is.ordinary.23.01",
    "conceptId": "school.technology.keyboard",
    "displayWord": "LYKLABORÐ"
  },
  {
    "entryId": "is.ordinary.23.02",
    "conceptId": "school.technology.screen",
    "displayWord": "SKJÁR"
  },
  {
    "entryId": "is.ordinary.23.03",
    "conceptId": "school.technology.printer",
    "displayWord": "PRENTARI"
  },
  {
    "entryId": "is.ordinary.23.04",
    "conceptId": "school.technology.headphones",
    "displayWord": "HEYRNARTÓL"
  },
  {
    "entryId": "is.ordinary.23.05",
    "conceptId": "school.technology.tablet",
    "displayWord": "SPJALDTÖLVA"
  },
  {
    "entryId": "is.ordinary.23.06",
    "conceptId": "school.technology.smartphone",
    "displayWord": "SNJALLSÍMI"
  },
  {
    "entryId": "is.ordinary.23.07",
    "conceptId": "school.technology.charger",
    "displayWord": "HLEÐSLUTÆKI"
  },
  {
    "entryId": "is.ordinary.23.08",
    "conceptId": "school.technology.battery",
    "displayWord": "RAFHLAÐA"
  },
  {
    "entryId": "is.ordinary.23.09",
    "conceptId": "school.technology.computer-mouse",
    "displayWord": "TÖLVUMÚS"
  },
  {
    "entryId": "is.ordinary.23.10",
    "conceptId": "school.technology.webcam",
    "displayWord": "VEFMYNDAVÉL"
  },
  {
    "entryId": "is.ordinary.23.11",
    "conceptId": "school.technology.router",
    "displayWord": "NETBEINIR"
  },
  {
    "entryId": "is.ordinary.23.12",
    "conceptId": "school.technology.usb-memory",
    "displayWord": "MINNISLYKILL"
  },
  {
    "entryId": "is.ordinary.23.13",
    "conceptId": "school.technology.loudspeaker",
    "displayWord": "HÁTALARI"
  },
  {
    "entryId": "is.ordinary.23.14",
    "conceptId": "school.technology.program",
    "displayWord": "FORRIT"
  },
  {
    "entryId": "is.ordinary.23.15",
    "conceptId": "school.technology.web-page",
    "displayWord": "VEFSÍÐA"
  },
  {
    "entryId": "is.ordinary.23.16",
    "conceptId": "school.technology.touchscreen",
    "displayWord": "SNERTISKJÁR"
  }
];
const langs=['fi','nb','da'];
function blobSha(raw) { const b=Buffer.from(raw); return crypto.createHash('sha1').update(Buffer.from('blob '+b.length)).update(Buffer.from([0])).update(b).digest('hex'); }
test('source-only metadata and link count',()=>{
  assert.equal(data.basePullRequest,86); assert.equal(data.baseSourceBlobSha,'92ab39f2d78be7baf4b79569890ed4750591825c');
  assert.equal(data.stage,'source-only-draft-not-runtime'); assert.equal(data.publishedEntries,0); assert.equal(data.newWordEntries,0);
  assert.equal(data.additionalHintPairs,48); assert.deepEqual(data.additionalHintLocales,langs); assert.equal(data.rows.length,16);
});
test('16 unique references exactly match frozen PR86 source',()=>{
  const seen=new Set(), concepts=new Set();
  data.rows.forEach((r,i)=>{
    assert.deepEqual({entryId:r.entryId,conceptId:r.conceptId,displayWord:r.displayWord},expected[i]);
    assert.ok(!seen.has(r.entryId),r.entryId);seen.add(r.entryId);
    assert.ok(!concepts.has(r.conceptId),r.conceptId);concepts.add(r.conceptId);
  });
});
test('48 individual direct/vague pairs with no Icelandic answer leakage',()=>{
  let count=0;
  data.rows.forEach(r=>langs.forEach(l=>{
    const p=r.translations[l]; assert.ok(p,'Missing '+l+' '+r.entryId);count++;
    assert.ok(p.hint.trim().length>35,'Short direct '+l+' '+r.entryId);
    assert.ok(p.vagueHint.trim().length>30,'Short vague '+l+' '+r.entryId);
    assert.notEqual(p.hint,p.vagueHint);
    assert.ok(!p.hint.includes(r.displayWord));assert.ok(!p.vagueHint.includes(r.displayWord));
    assert.match(p.hint,/[.!?]$/);assert.match(p.vagueHint,/[.!?]$/);
  }));assert.equal(count,48);
});
test('optional exact source blob and semantic-key check when ICELANDIC23_BASE_FILE is provided',t=>{
  const file=process.env.ICELANDIC23_BASE_FILE;
  if(!file){t.skip('Set ICELANDIC23_BASE_FILE to PR86 content/source/icelandic-23.json to check the original Git blob');return;}
  const raw=fs.readFileSync(file,'utf8');
  assert.equal(blobSha(raw),data.baseSourceBlobSha);
  const src=JSON.parse(raw);assert.equal(src.rows.length,16);
  src.rows.forEach((r,i)=>assert.deepEqual({entryId:r.entryId,conceptId:r.conceptId,displayWord:r.displayWord},expected[i]));
});
