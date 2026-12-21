'use strict';

const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const languages = new Set(['sv','en','fi','nb','da','es','fr','de','sr','zh-Hans','ja','ko','is','it','en-US','en-CA','en-AU']);
const categories = new Set(['clues','ordinary-words','exercise','sound-play','history']);
const operations = new Set(['add','replace','remove','append']);
const demand = (ok, message) => { if (!ok) throw new InvalidContentAdapter(message); };
class InvalidContentAdapter extends Error {}

function safeSourcePath(category, language, path) {
  if (category === 'clues') return path === 'content/source/launch-sv-clue-revisions.json' && language === 'sv';
  if (category === 'ordinary-words' || category === 'exercise') {
    return /^content\/source\/[a-zA-Z0-9][a-zA-Z0-9_.-]*\.json$/.test(path) &&
      (path.includes('-' + language + '-') || path.includes('-' + language + '.') ||
       path.startsWith(language + '-') || path.includes('swedish') || path.includes('english') ||
       path.includes('german') || path.includes('french') || path.includes('norwegian') ||
       path.includes('danish') || path.includes('icelandic') || path.includes('finnish') ||
       path.includes('serbian') || path.includes('geography'));
  }
  if (category === 'sound-play') {
    return /^docs\/content-review\/(?:drafts\/sound-play\/[a-z]{2,5}\/|sound-play-[a-z]{2,5}-).+\.json$/.test(path);
  }
  if (category === 'history') {
    return ['docs/content-review/overview-runs.json','docs/content-review/current-workstream.json'].includes(path);
  }
  return false;
}

function validateTypedContentManifest(manifest) {
  demand(manifest?.kind === 'typed-content-delta-v1', 'unsupported-typed-content-kind');
  demand(categories.has(manifest.category) && languages.has(manifest.language),
    'invalid-content-category-or-language');
  demand(manifest.activationApproved === true, 'content-activation-not-approved');
  demand(manifest.source?.path && sha(manifest.source.blob) &&
    manifest.source.encoding === 'base64' && safeSourcePath(manifest.category,manifest.language,manifest.source.path),
    'invalid-content-source-path');
  demand(manifest.category !== 'sound-play' || !manifest.source.path.includes('/drafts/sound-play/'),
    'sound-play-draft-cannot-be-activated');
  demand(Array.isArray(manifest.changes) && manifest.changes.length > 0 && manifest.changes.length <= 100,
    'invalid-content-change-list');
  const ids = new Set();
  for (const change of manifest.changes) {
    demand(change && typeof change.id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9:._-]{0,159}$/.test(change.id),
      'invalid-content-change-id');
    demand(!ids.has(change.id), 'duplicate-content-change-id');
    ids.add(change.id);
    demand(operations.has(change.operation) && typeof change.entryId === 'string' && change.entryId,
      'invalid-content-change-operation');
    demand(change.category === undefined || change.category === manifest.category,
      'content-change-category-mismatch');
    demand(change.language === undefined || change.language === manifest.language,
      'content-change-language-mismatch');
    if (change.operation === 'replace') {
      demand(Array.isArray(change.fields) && change.fields.length > 0 &&
        change.fields.every(field => typeof field === 'string' && field),
        'missing-content-change-fields');
      demand(change.previous && typeof change.previous === 'object' &&
        change.next && typeof change.next === 'object',
        'missing-content-before-after');
    }
  }
  if (manifest.history) {
    demand(Array.isArray(manifest.history) && manifest.history.length <= 20 &&
      manifest.history.every(row => typeof row.path === 'string' &&
        safeSourcePath('history',manifest.language,row.path)),
      'invalid-content-history');
  }
  return manifest;
}

function verifyTypedContentSource(manifest, source) {
  validateTypedContentManifest(manifest);
  demand(source?.sha === manifest.source.blob && source.path === manifest.source.path &&
    source.encoding === 'base64' && typeof source.content === 'string',
    'typed-content-source-mismatch');
  let rows;
  try { rows = JSON.parse(Buffer.from(source.content,'base64').toString('utf8')); } catch {
    throw new InvalidContentAdapter('invalid-typed-content-source-json');
  }
  demand(Array.isArray(rows), 'typed-content-source-not-array');
  if (manifest.category === 'sound-play') {
    demand(manifest.activationApproved === true &&
      !manifest.source.path.includes('/drafts/sound-play/'),
      'sound-play-draft-cannot-be-activated');
  }
  const ids = new Set();
  for (const row of rows) {
    const id = row.entryId ?? row.exerciseId ?? row.id;
    if (typeof id === 'string') ids.add(id);
  }
  for (const change of manifest.changes) {
    demand(ids.has(change.entryId), 'typed-content-entry-id-missing');
  }
  return manifest.changes.length;
}

module.exports = {InvalidContentAdapter,validateTypedContentManifest,verifyTypedContentSource,safeSourcePath};
