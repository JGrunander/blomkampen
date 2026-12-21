'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {validateTypedContentManifest,verifyTypedContentSource}=require('./central-content-adapter.cjs');

const blob='a'.repeat(40);
function manifest(patch={}) {
  return {kind:'typed-content-delta-v1',category:'ordinary-words',language:'de',
    activationApproved:true,source:{path:'content/source/german-beginner-01-2026-11-04.json',blob,encoding:'base64'},
    changes:[{id:'word:de:hallo',entryId:'de-hallo',operation:'replace',
      category:'ordinary-words',language:'de',fields:['answer','hint','vagueHint'],
      previous:{answer:'HALLO',hint:'Old',vagueHint:'Old vague'},
      next:{answer:'HALLO',hint:'New',vagueHint:'New vague'}}],
    ...patch};
}

test('typed ordinary-word, clue, exercise and sound-play contracts require exact category and source',()=>{
  assert.equal(validateTypedContentManifest(manifest()).category,'ordinary-words');
  assert.equal(validateTypedContentManifest(manifest({
    category:'clues',language:'sv',source:{path:'content/source/launch-sv-clue-revisions.json',blob,encoding:'base64'},
    changes:[{...manifest().changes[0],category:'clues',language:'sv'}],
  })).language,'sv');
  assert.equal(validateTypedContentManifest(manifest({
    category:'exercise',language:'fi',source:{path:'content/source/finnish-grammar-expansion-01.json',blob,encoding:'base64'},
    changes:[{...manifest().changes[0],category:'exercise',language:'fi'}],
  })).category,'exercise');
  assert.equal(validateTypedContentManifest(manifest({
    category:'sound-play',language:'de',source:{path:'docs/content-review/sound-play-de-03-oral-foundation-qa.json',blob,encoding:'base64'},
    changes:[{...manifest().changes[0],category:'sound-play',language:'de'}],
  })).activationApproved,true);
  assert.throws(()=>validateTypedContentManifest(manifest({activationApproved:false})),/content-activation-not-approved/);
  assert.throws(()=>validateTypedContentManifest(manifest({language:'fr'})),/content-change-language-mismatch/);
  assert.throws(()=>validateTypedContentManifest(manifest({source:{path:'content/source/anything.json',blob,encoding:'base64'}})),/invalid-content-source-path/);
  assert.throws(()=>validateTypedContentManifest(manifest({category:'sound-play',source:{path:'docs/content-review/drafts/sound-play/de/draft.json',blob,encoding:'base64'}})),/sound-play-draft-cannot-be-activated/);
});

test('typed source verification checks exact blob, array shape and every entry ID',()=>{
  const source={path:manifest().source.path,sha:blob,encoding:'base64',
    content:Buffer.from(JSON.stringify([{entryId:'de-hallo',answer:'HALLO'}])).toString('base64')};
  assert.equal(verifyTypedContentSource(manifest(),source),1);
  assert.throws(()=>verifyTypedContentSource(manifest(),{...source,sha:'b'.repeat(40)}),/typed-content-source-mismatch/);
  assert.throws(()=>verifyTypedContentSource(manifest(),{...source,content:Buffer.from(JSON.stringify({entryId:'de-hallo'})).toString('base64')}),/typed-content-source-not-array/);
  assert.throws(()=>verifyTypedContentSource(manifest(),{...source,content:Buffer.from(JSON.stringify([{entryId:'other'}])).toString('base64')}),/entry-id-missing/);
});

test('sound-play drafts cannot be approved as activations',()=>{
  const draft=manifest({category:'sound-play',language:'de',
    source:{path:'docs/content-review/drafts/sound-play/de/draft.json',blob,encoding:'base64'},
    changes:[{...manifest().changes[0],category:'sound-play',language:'de'}]});
  assert.throws(()=>validateTypedContentManifest(draft),/sound-play-draft-cannot-be-activated/);
});

test('history is allowed only at the typed overview/current-workstream paths',()=>{
  assert.equal(validateTypedContentManifest(manifest({
    category:'history',source:{path:'docs/content-review/overview-runs.json',blob,encoding:'base64'},
    changes:[{...manifest().changes[0],category:'history',language:'de'}],
    history:[{path:'docs/content-review/overview-runs.json',operation:'append'},
      {path:'docs/content-review/current-workstream.json',operation:'replace'}],
  })).category,'history');
  assert.throws(()=>validateTypedContentManifest(manifest({
    category:'history',source:{path:'docs/content-review/overview-runs.json',blob,encoding:'base64'},
    changes:[{...manifest().changes[0],category:'history',language:'de'}],
    history:[{path:'docs/content-review/private-notes.json',operation:'append'}],
  })),/invalid-content-history/);
});
