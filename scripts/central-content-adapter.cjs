'use strict';

const {createHash} = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');

const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const languagePrefixes = {
  sv:['swedish-','sv-'],
  en:['english-','en-'],
  fi:['finnish-','fi-'],
  nb:['norwegian-bokmal-','norwegian-','nb-'],
  da:['danish-','da-'],
  es:['spanish-','es-'],
  fr:['french-','fr-'],
  de:['german-','de-'],
  sr:['serbian-','sr-'],
  'zh-Hans':['chinese-simplified-','zh-Hans-'],
  ja:['japanese-','ja-'],
  ko:['korean-','ko-'],
  is:['icelandic-','is-'],
  it:['italian-','it-'],
  'en-US':['english-us-','en-US-'],
  'en-CA':['english-ca-','en-CA-'],
  'en-AU':['english-au-','en-AU-'],
};
const supportedCategories = new Set(['ordinary-words']);
const supportedFields = new Set([
  'hint','vagueHint','answer','word','displayWord','acceptedAnswers','level',
]);
const demand = (ok, message) => { if (!ok) throw new InvalidContentAdapter(message); };
class InvalidContentAdapter extends Error {}
const exactKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  isDeepStrictEqual(Object.keys(value).sort(),[...keys].sort());

function isGitBlob(shaValue, bytes) {
  return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex') === shaValue;
}

function safeSourcePath(category, language, path) {
  const prefixes = languagePrefixes[language];
  if (!prefixes || category !== 'ordinary-words' ||
      typeof path !== 'string' || !path.startsWith('content/source/')) return false;
  const name = path.slice('content/source/'.length);
  return /^[a-zA-Z0-9][a-zA-Z0-9_.-]*\.json$/.test(name) &&
    prefixes.some(prefix => name.startsWith(prefix));
}

function validateTypedContentManifest(manifest) {
  demand(exactKeys(manifest,['kind','category','language','activationApproved','source','changes']),
    'unexpected-typed-content-manifest-fields');
  demand(manifest?.kind === 'typed-content-delta-v1', 'unsupported-typed-content-kind');
  demand(supportedCategories.has(manifest.category), 'typed-content-category-not-supported');
  demand(Object.hasOwn(languagePrefixes,manifest.language), 'invalid-content-language');
  demand(manifest.activationApproved === true, 'content-activation-not-approved');
  demand(exactKeys(manifest.source,['path','blob','encoding']) &&
    manifest.source.path && sha(manifest.source.blob) &&
    manifest.source.encoding === 'base64' &&
    safeSourcePath(manifest.category,manifest.language,manifest.source.path),
    'invalid-content-source-path');
  demand(Array.isArray(manifest.changes) && manifest.changes.length > 0 && manifest.changes.length <= 100,
    'invalid-content-change-list');
  const ids = new Set();
  const entries = new Set();
  for (const change of manifest.changes) {
    demand(exactKeys(change,['id','entryId','operation','fields','previous','next','language','category']),
      'unexpected-content-change-fields');
    demand(change && typeof change.id === 'string' &&
      /^[a-zA-Z0-9][a-zA-Z0-9:._-]{0,159}$/.test(change.id),
      'invalid-content-change-id');
    demand(!ids.has(change.id), 'duplicate-content-change-id');
    ids.add(change.id);
    demand(typeof change.entryId === 'string' && change.entryId &&
      !entries.has(change.entryId), 'duplicate-or-invalid-content-entry-id');
    entries.add(change.entryId);
    demand(change.category === manifest.category && change.language === manifest.language,
      'content-change-category-or-language-mismatch');
    demand(change.operation === 'replace', 'typed-content-operation-not-supported');
    demand(Array.isArray(change.fields) && change.fields.length > 0 &&
      new Set(change.fields).size === change.fields.length &&
      change.fields.every(field => supportedFields.has(field)),
      'invalid-content-change-fields');
    demand(change.previous && typeof change.previous === 'object' && !Array.isArray(change.previous) &&
      change.next && typeof change.next === 'object' && !Array.isArray(change.next) &&
      isDeepStrictEqual(Object.keys(change.previous).sort(),[...change.fields].sort()) &&
      isDeepStrictEqual(Object.keys(change.next).sort(),[...change.fields].sort()),
      'missing-or-unexpected-content-before-after-fields');
  }
  return manifest;
}

function decodeSource(manifest, source, expectedSha) {
  demand(source?.path === manifest.source.path && source.encoding === 'base64' &&
    typeof source.content === 'string' && sha(source.sha) && source.sha === expectedSha,
    'typed-content-source-mismatch');
  const bytes = Buffer.from(source.content,'base64');
  demand(bytes.toString('base64') === source.content && isGitBlob(source.sha,bytes),
    'typed-content-source-blob-mismatch');
  let value;
  try { value = JSON.parse(bytes.toString('utf8')); } catch {
    throw new InvalidContentAdapter('invalid-typed-content-source-json');
  }
  let rows, envelope;
  if (Array.isArray(value)) {
    rows = value;
    envelope = null;
  } else {
    demand(value && typeof value === 'object' && !Array.isArray(value) &&
      Array.isArray(value.entries), 'unsupported-typed-content-source-shape');
    rows = value.entries;
    envelope = {...value};
    delete envelope.entries;
  }
  const byId = new Map();
  for (const row of rows) {
    demand(row && typeof row === 'object' && !Array.isArray(row) &&
      typeof row.entryId === 'string' && row.entryId &&
      row.language === manifest.language &&
      (row.category === undefined || row.category === manifest.category) &&
      (row.exerciseType === undefined || row.exerciseType === 'vocabulary'),
      'invalid-or-mismatched-typed-content-row');
    demand(!byId.has(row.entryId), 'duplicate-typed-content-entry-id');
    byId.set(row.entryId,row);
  }
  return {byId,envelope};
}

function verifyTypedContentSource(manifest, baseSource, candidateSource, baseBlob, contentIds) {
  validateTypedContentManifest(manifest);
  demand(Array.isArray(contentIds) && contentIds.length === manifest.changes.length &&
    new Set(contentIds).size === contentIds.length &&
    manifest.changes.every(change => contentIds.includes(change.id)),
    'typed-content-id-set-mismatch');
  const before = decodeSource(manifest,baseSource,baseBlob);
  const after = decodeSource(manifest,candidateSource,manifest.source.blob);
  demand(isDeepStrictEqual(before.envelope,after.envelope),
    'undeclared-typed-content-envelope-change');
  const declared = new Map(manifest.changes.map(change => [change.entryId,change]));
  const allIds = new Set([...before.byId.keys(),...after.byId.keys()]);
  for (const entryId of allIds) {
    const oldRow = before.byId.get(entryId);
    const newRow = after.byId.get(entryId);
    const change = declared.get(entryId);
    if (!oldRow || !newRow) {
      demand(false, change ? 'typed-content-operation-not-supported' : 'undeclared-typed-content-entry-delta');
    }
    if (!change) {
      demand(isDeepStrictEqual(oldRow,newRow), 'undeclared-typed-content-entry-delta');
      continue;
    }
    const changedFields = [...new Set([...Object.keys(oldRow),...Object.keys(newRow)])]
      .filter(field => !isDeepStrictEqual(oldRow[field],newRow[field]));
    demand(isDeepStrictEqual([...changedFields].sort(),[...change.fields].sort()),
      'typed-content-field-delta-mismatch');
    for (const field of change.fields) {
      demand(isDeepStrictEqual(change.previous[field],oldRow[field]) &&
        isDeepStrictEqual(change.next[field],newRow[field]) &&
        !isDeepStrictEqual(oldRow[field],newRow[field]),
        'typed-content-before-after-value-mismatch');
    }
    declared.delete(entryId);
  }
  demand(declared.size === 0, 'typed-content-entry-id-missing');
  return manifest.changes.length;
}

module.exports = {
  InvalidContentAdapter,validateTypedContentManifest,verifyTypedContentSource,safeSourcePath,
};
