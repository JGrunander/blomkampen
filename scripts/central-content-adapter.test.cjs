'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {validateTypedContentManifest,verifyTypedContentSource}=require('./central-content-adapter.cjs');
const {createHash}=require('node:crypto');

const sourcePath='content/source/german-beginner-01-2026-11-04.json';
const blob=content=>createHash('sha1').update('blob '+Buffer.byteLength(content)+'\0').update(content).digest('hex');
function source(rows,path=sourcePath,envelope={}) {
  const content=JSON.stringify(Array.isArray(rows)?rows:{...envelope,entries:rows});
  return {path,sha:blob(content),encoding:'base64',content:Buffer.from(content).toString('base64')};
}
function envelopedSource(rows,envelope) {
  const content=JSON.stringify({...envelope,entries:rows});
  return {path:sourcePath,sha:blob(content),encoding:'base64',content:Buffer.from(content).toString('base64')};
}
function manifest(patch={}) {
  const next=source([{entryId:'probe.one',language:'de',hint:'new',name:'TEST'}]);
  return {kind:'typed-content-delta-v1',category:'ordinary-words',language:'de',
    activationApproved:true,source:{path:sourcePath,blob:next.sha,encoding:'base64'},
    changes:[{id:'probe:one',entryId:'probe.one',operation:'replace',fields:['hint'],
      previous:{hint:'old'},next:{hint:'new'},language:'de',category:'ordinary-words'}],
    ...patch};
}

test('only the implemented ordinary-word adapter and exact source locale are accepted',()=>{
  assert.equal(validateTypedContentManifest(manifest()).category,'ordinary-words');
  assert.throws(()=>validateTypedContentManifest(manifest({category:'clues'})),/category-not-supported/);
  assert.throws(()=>validateTypedContentManifest(manifest({category:'exercise'})),/category-not-supported/);
  assert.throws(()=>validateTypedContentManifest(manifest({category:'sound-play'})),/category-not-supported/);
  assert.throws(()=>validateTypedContentManifest(manifest({category:'history'})),/category-not-supported/);
  assert.throws(()=>validateTypedContentManifest(manifest({activationApproved:false})),/content-activation-not-approved/);
  assert.throws(()=>validateTypedContentManifest(manifest({history:{before:'x'}})),
    /unexpected-typed-content-manifest-fields/);
  assert.throws(()=>validateTypedContentManifest(manifest({source:{
    ...manifest().source,alternatePath:'content/source/english-beginner-01.json',
  }})),/invalid-content-source-path|unexpected-typed-content-manifest-fields/);
  assert.throws(()=>validateTypedContentManifest(manifest({source:{
    path:'content/source/english-beginner-01.json',blob:'a'.repeat(40),encoding:'base64',
  }})),/invalid-content-source-path/);
  assert.throws(()=>validateTypedContentManifest(manifest({source:{
    path:'docs/content-review/drafts/sound-play/de/draft.json',blob:'a'.repeat(40),encoding:'base64',
  }})),/invalid-content-source-path/);
});

test('replacement compares exact base and candidate values for every declared field and ID',()=>{
  const before=source([{entryId:'probe.one',language:'de',hint:'old',name:'TEST'}]);
  const after=source([{entryId:'probe.one',language:'de',hint:'new',name:'TEST'}]);
  const m=manifest({source:{path:sourcePath,blob:after.sha,encoding:'base64'}});
  assert.equal(verifyTypedContentSource(m,before,after,before.sha,['probe:one']),1);
  assert.throws(()=>verifyTypedContentSource({...m,changes:[{...m.changes[0],next:{hint:'unapproved-other-value'}}]},
    before,after,before.sha,['probe:one']),/before-after-value-mismatch/);
  assert.throws(()=>verifyTypedContentSource(m,before,{...after,sha:'b'.repeat(40)},
    before.sha,['probe:one']),/source-mismatch/);
  assert.throws(()=>verifyTypedContentSource(m,before,{...after,content:after.content+'='},
    before.sha,['probe:one']),/source-blob-mismatch/);
});

test('rejects wrong locale, duplicate entry IDs and undeclared source fields',()=>{
  const before=source([{entryId:'probe.one',language:'de',hint:'old',name:'TEST'}]);
  const after=source([{entryId:'probe.one',language:'de',hint:'new',name:'TEST'}]);
  const m=manifest({source:{path:sourcePath,blob:after.sha,encoding:'base64'}});
  const wrongLocale=source([{entryId:'probe.one',language:'sv',hint:'old',name:'TEST'}]);
  assert.throws(()=>verifyTypedContentSource(m,wrongLocale,after,wrongLocale.sha,['probe:one']),
    /mismatched-typed-content-row/);
  const duplicated=source([
    {entryId:'probe.one',language:'de',hint:'old',name:'TEST'},
    {entryId:'probe.one',language:'de',hint:'old',name:'TEST'},
  ]);
  assert.throws(()=>verifyTypedContentSource({...m,source:{...m.source,blob:after.sha}},
    duplicated,after,duplicated.sha,['probe:one']),
    /duplicate-typed-content-entry-id/);
  const undeclared=source([{entryId:'probe.one',language:'de',hint:'new',name:'RENAMED'}]);
  assert.throws(()=>verifyTypedContentSource({...m,source:{...m.source,blob:undeclared.sha}},
    before,undeclared,before.sha,['probe:one']),
    /field-delta-mismatch/);
  assert.throws(()=>verifyTypedContentSource(m,before,after,before.sha,['other:id']),
    /id-set-mismatch/);
});

test('remove is explicitly unsupported both when the row remains and when it is absent',()=>{
  const before=source([{entryId:'probe.one',language:'de',hint:'old',name:'TEST'}]);
  const after=source([{entryId:'probe.one',language:'de',hint:'old',name:'TEST'}]);
  const removed=manifest({changes:[{id:'probe:one',entryId:'probe.one',operation:'remove',
    fields:['hint'],previous:{hint:'old'},next:{},language:'de',category:'ordinary-words'}]});
  assert.throws(()=>verifyTypedContentSource(removed,before,after,before.sha,['probe:one']),
    /operation-not-supported/);
  const absent=source([]);
  assert.throws(()=>verifyTypedContentSource(removed,before,absent,before.sha,['probe:one']),
    /operation-not-supported/);
  for(const operation of ['add','append','unknown']) {
    assert.throws(()=>validateTypedContentManifest({...removed,changes:[{...removed.changes[0],operation}]}),
      /operation-not-supported/);
  }
});

test('rejects undeclared changed rows and unexpected top-level metadata changes',()=>{
  const before=envelopedSource([
    {entryId:'probe.one',language:'de',hint:'old',name:'TEST'},
    {entryId:'probe.two',language:'de',hint:'same',name:'OTHER'},
  ],{schemaVersion:1});
  const after=envelopedSource([
    {entryId:'probe.one',language:'de',hint:'new',name:'TEST'},
    {entryId:'probe.two',language:'de',hint:'changed',name:'OTHER'},
  ],{schemaVersion:1});
  const m=manifest({source:{path:sourcePath,blob:after.sha,encoding:'base64'}});
  assert.throws(()=>verifyTypedContentSource({...m,source:{...m.source,blob:after.sha}},
    before,after,before.sha,['probe:one']),
    /undeclared-typed-content-entry-delta/);
  const changedEnvelope=envelopedSource([{entryId:'probe.one',language:'de',hint:'new',name:'TEST'}],
    {schemaVersion:2});
  const singleBefore=envelopedSource([{entryId:'probe.one',language:'de',hint:'old',name:'TEST'}],
    {schemaVersion:1});
  assert.throws(()=>verifyTypedContentSource({...m,source:{...m.source,blob:changedEnvelope.sha}},
    singleBefore,changedEnvelope,singleBefore.sha,['probe:one']),
    /undeclared-typed-content-envelope-change/);
});
