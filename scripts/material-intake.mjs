import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readApprovedArchive } from './material-intake-archive.mjs';
import audioPublication from './audio-publication-manifest.cjs';

const sha = /^[a-f0-9]{40}$/;
const hash = /^[a-f0-9]{64}$/;
const imageStableId = /^[a-z0-9][a-z0-9-]*$/;
const audioStableId = /^[a-z0-9][a-z0-9_-]*$/;
const kindLimits = { images: 75, speech: 150, effects: 30 };
const maxAttempts = 4;
const settleMs = 5 * 60 * 1000;
const maxArchiveBytes = 32 * 1024 * 1024;
const archivesPerScan = 2;
const recordKey = ({ kind, id, scope }) => [kind, scope, id].join(':');
const fileHash = bytes => createHash('sha256').update(bytes).digest('hex');
const languageTag = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?$/;
const safePath = path => typeof path === 'string' &&
  /^[a-zA-Z0-9_./-]+$/.test(path) && !path.split('/').some(part => ['', '.', '..'].includes(part));

function audioMetadata(entry) {
  try {
    return audioPublication.validateAudioAsset({
      ...entry, sourceManifestSha256: fileHash(Buffer.from(JSON.stringify(entry))),
    });
  } catch {
    return null;
  }
}

function matchesRevision(record, approval, scope) {
  return approval && approval.id === record.id && approval.kind === record.kind &&
    scope === record.scope && approval.sha256 === record.sha256 && approval.target === record.target;
}

function stillApproved(state, record, mappings, zipMappings) {
  if (!record.member) {
    const approval = mappings.get(record.path);
    const audio = ['speech', 'effects'].includes(record.kind);
    return matchesRevision(record, approval, approval?.scope) && approval.approved === true &&
      (!approval.blob || approval.blob === record.blob) &&
      (record.source !== 'private-audio' || approval.deliveryAllowed === true) &&
      (!audio || JSON.stringify(record.audioMetadata) === JSON.stringify(audioMetadata(approval)));
  }
  const key = record.path + ':' + record.blob;
  const zip = zipMappings.get(key);
  const examined = state.archives?.[key];
  if (!zip || examined?.plan !== zip.plan || !examined.report || examined.report.error) return false;
  const approval = zip.archive.members.find(member => member?.id === record.id && member.bankFile === record.member);
  const scope = approval?.kind === 'effects' ? 'shared' : approval?.scope;
  return matchesRevision(record, approval, scope) && approval.deliveryAllowed === true &&
    JSON.stringify(record.audioMetadata) === JSON.stringify(audioMetadata(approval)) &&
    !examined.report.rejected.some(rejection => rejection.id === record.id) &&
    !examined.mappingRejections.some(rejection => rejection.id === record.id);
}
export class SourceReconciliationError extends Error {
  constructor(reason, message) {
    super(message);
    this.reason = reason;
  }
}

function git(directory, args, encoding = 'utf8') {
  try {
    return execFileSync('git', args, {
      cwd: directory, encoding, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    if (error instanceof TypeError) throw error;
    throw new SourceReconciliationError('source-unavailable', 'Source git snapshot could not be read');
  }
}

export const initialState = () => ({ version: 1, checkpoints: {}, records: {}, rejected: {} });

// Each first-parent transition represents the snapshot actually pushed to the
// source ref. A missed notification never substitutes for the stored cursor.
export function reconcileSource(state, { source, directory, head, prefixes, approvals, archives = [] }, now) {
  if (!['images', 'private-audio'].includes(source) || !sha.test(head)) throw Error('Invalid source snapshot');
  if (!Array.isArray(prefixes) || !prefixes.length || prefixes.some(prefix => !safePath(prefix))) {
    throw Error('Missing source paths');
  }
  if (git(directory, ['rev-parse', '--is-shallow-repository']).trim() !== 'false') {
    throw new SourceReconciliationError('source-history-incomplete',
      'Source history is incomplete; preserve the verified checkpoint');
  }
  const firstParent = git(directory, ['rev-list', '--first-parent', '--reverse', head]).trim().split('\n');
  const prior = state.checkpoints[source];
  const index = prior ? firstParent.indexOf(prior) : -1;
  if (prior && index < 0) throw new SourceReconciliationError('source-history-diverged',
    'Source history diverged; preserve the verified checkpoint');
  if (!Array.isArray(approvals) || new Set(approvals.map(approval => approval.path)).size !== approvals.length) {
    throw Error('Duplicate or invalid approved source paths');
  }
  const mappings = new Map(approvals.map(approval => [approval.path, approval]));
  const next = structuredClone(state);
  const zipMappings = new Map();
  for (const archive of archives) {
    const key = [archive.path, archive.blob].join(':');
    if (source !== 'private-audio' || !safePath(archive.path) || !/\.zip$/i.test(archive.path) ||
        !sha.test(archive.blob) || !hash.test(archive.sha256) || typeof archive.root !== 'string' ||
        !Array.isArray(archive.members) || archive.members.length > 1000 || zipMappings.has(key)) {
      throw Error('Invalid or duplicate approved archive mapping');
    }
    zipMappings.set(key, { archive, plan: fileHash(JSON.stringify(archive)) });
  }
  const addRecord = (entry, origin, reject, production = entry) => {
    const key = recordKey(entry);
    const record = next.records[key];
    if (record && (record.sha256 !== entry.sha256 || record.target !== entry.target)) {
      // A new image revision may reuse its stable ID only after the previous
      // acknowledged bytes are actually in main. Pending/deferred work and
      // unrelated target changes stay isolated, never overwritten blindly.
      const targetBlob = git(directory, ['ls-tree', head, '--', entry.target]).trim().split(/\s+/)[2];
      const replacement = source === 'images' && record.source === source &&
        record.status === 'queued' && record.target === entry.target &&
        sha.test(record.blob) && entry.before === record.blob && targetBlob === record.blob &&
        entry.blob === origin.blob;
      if (!replacement) return reject('stable-id-conflict');
      delete next.records[key];
    }
    if (!record && Object.values(next.records).some(candidate => candidate.target === entry.target)) {
      return reject('target-conflict');
    }
    const metadata = ['speech', 'effects'].includes(entry.kind) ? audioMetadata(production) : null;
    if (['speech', 'effects'].includes(entry.kind) && !metadata) {
      return reject('audio-production-metadata-invalid');
    }
    next.records[key] ??= {
      key, kind: entry.kind, id: entry.id, scope: entry.scope, source,
      ...origin, target: entry.target, sha256: entry.sha256,
      ...(metadata && { audioMetadata: metadata }),
      status: 'pending', attempts: 0, readyAt: now + settleMs,
    };
  };
  const inspect = (commit, path) => {
      const [tree] = git(directory, ['ls-tree', '-l', commit, '--', path]).split('\t');
      const [mode, type, blob, size] = tree.trim().split(/\s+/);
      if (!sha.test(blob)) throw Error('Missing source object');
      const entry = mappings.get(path);
      const rejectionKey = source + ':' + path + ':' + blob;
      const reject = reason => {
        next.rejected[rejectionKey] = { source, path, commit, blob, reason };
      };
      if (source === 'private-audio' && /\.zip$/i.test(path)) {
        if (mode !== '100644' || type !== 'blob' || Number(size) > maxArchiveBytes) {
          return reject('unsupported-private-archive');
        }
        (next.archives ??= {})[path + ':' + blob] ??= { path, blob, commit };
        delete next.rejected[rejectionKey];
        return;
      }
      if (mode !== '100644' || type !== 'blob' || Number(size) > 5 * 1024 * 1024) {
        return reject('unsupported-source-object');
      }
      if (!entry || !entry.approved || !safePath(entry.target) || !hash.test(entry.sha256) ||
          !(source === 'private-audio' ? audioStableId : imageStableId).test(entry.id) ||
          !(entry.scope === 'shared' || languageTag.test(entry.scope)) ||
          !Object.hasOwn(kindLimits, entry.kind) || (source === 'images') !== (entry.kind === 'images')) {
        return reject('missing-approved-mapping');
      }
      if (entry.kind === 'speech' && !languageTag.test(entry.scope)) return reject('invalid-audio-language');
      if (entry.kind === 'effects' && entry.scope !== 'shared') return reject('invalid-audio-language');
      if (source === 'private-audio' && !entry.deliveryAllowed) {
        return reject('private-delivery-unapproved');
      }
      const bytes = git(directory, ['cat-file', 'blob', blob], 'buffer');
      const actual = fileHash(bytes);
      if (actual !== entry.sha256) {
        return reject('file-hash-mismatch');
      }
      delete next.rejected[rejectionKey];
      addRecord(entry, { path, blob, commit }, reject);
  };
  for (const priorRejection of Object.values(state.rejected)) {
    if (priorRejection.source !== source || !safePath(priorRejection.path)) continue;
    if (source === 'private-audio' && /\.zip$/i.test(priorRejection.path) &&
        ['missing-approved-mapping', 'unsupported-source-object'].includes(priorRejection.reason)) {
      inspect(priorRejection.commit, priorRejection.path);
      continue;
    }
    const entry = mappings.get(priorRejection.path);
    if (entry?.approved && (source !== 'private-audio' || entry.deliveryAllowed) &&
        ['missing-approved-mapping', 'private-delivery-unapproved', 'file-hash-mismatch',
          'audio-production-metadata-invalid', ...(source === 'images' ? ['stable-id-conflict'] : [])].includes(priorRejection.reason)) {
      inspect(priorRejection.commit, priorRejection.path);
    }
  }
  for (const [offset, commit] of firstParent.slice(index + 1).entries()) {
    const parent = firstParent[index + offset];
    const diff = parent
      ? git(directory, ['diff', '--no-renames', '--name-only', '--diff-filter=AMT', '-z', parent, commit, '--', ...prefixes], 'latin1')
      : git(directory, ['ls-tree', '-r', '-z', '--name-only', commit, '--', ...prefixes], 'latin1');
    for (const rawPath of diff.split('\0').filter(Boolean).sort()) {
      if (!/\.(webp|png|mp3|wav|zip)$/i.test(rawPath)) continue;
      const path = Buffer.from(rawPath, 'latin1').toString('utf8');
      if (safePath(path)) {
        inspect(commit, path);
      } else {
        // Keep the rejection in the private checkpoint and preserve distinct
        // filenames even if their byte sequences decode to the same text.
        const key = source + ':path:' + commit + ':' + fileHash(Buffer.from(rawPath, 'latin1'));
        next.rejected[key] = { source, path, commit, reason: 'unsupported-source-path' };
      }
    }
    // The caller must persist records, rejections and the cursor atomically.
    next.checkpoints[source] = commit;
  }
  let scanned = 0;
  for (const [key, archive] of Object.entries(next.archives ?? {})) {
    const zip = zipMappings.get(key);
    if (!zip) continue;
    const { archive: approval, plan } = zip;
    if (archive.plan === plan) continue;
    const attempts = archive.retry?.plan === plan ? archive.retry.attempts : 0;
    if (attempts && (attempts >= maxAttempts || archive.retry.readyAt > now)) continue;
    if (scanned === archivesPerScan) break;
    scanned++;
    let prepared;
    try {
      prepared = readApprovedArchive(directory, archive.blob, approval);
    } catch {
      archive.retry = { plan, attempts: attempts + 1, readyAt: now + settleMs * 2 ** attempts };
      continue;
    }
    const { members, report } = prepared;
    archive.plan = plan;
    archive.report = report;
    archive.mappingRejections = [];
    delete archive.retry;
    for (const item of members) {
      const { id, kind, bankFile: member, sha256, target } = item;
      const scope = kind === 'effects' ? 'shared' : item.scope;
      const sourceApproval = approval.members.find(row => row?.id === id && row.bankFile === member);
      const reject = reason => archive.mappingRejections.push({ id, reason });
      if (!safePath(target) || !/^(?:public\/|src\/assets\/)/.test(target) ||
          target.split('/').includes('.git') || target.slice(-4).toLowerCase() !== member.slice(-4).toLowerCase()) {
        reject('invalid-approved-target');
        continue;
      }
      if (!sourceApproval) {
        reject('missing-source-manifest-member');
        continue;
      }
      addRecord({ ...item, kind, scope, id, sha256, target },
        { path: archive.path, blob: archive.blob, commit: archive.commit, member }, reject, sourceApproval);
    }
  }
  for (const record of Object.values(next.records)) {
    if (record.source !== source) continue;
    if (stillApproved(next, record, mappings, zipMappings)) delete record.approvalHeld;
    else record.approvalHeld = true;
  }
  return next;
}

export function eligibleMaterial(state, record, availableSources) {
  return record && !record.approvalHeld && !state.sourceFailures?.[record.source] &&
    (!availableSources || availableSources.has(record.source));
}

export function nextBatch(state, now, availableSources) {
  const selected = Object.values(state.records)
    .filter(record => record.status === 'pending' && record.readyAt <= now && eligibleMaterial(state, record, availableSources))
    .sort((left, right) => left.readyAt - right.readyAt ||
      (left.key < right.key ? -1 : Number(left.key > right.key)));
  const remaining = { ...kindLimits };
  return selected.filter(record => remaining[record.kind]-- > 0).map(record => record.key);
}

// A transient failure never moves the source cursor or discards the record.
// Only an acknowledged central handoff can transition it to queued.
export function recordOutcome(state, key, outcome, now) {
  const status = Object.hasOwn(state.records, key) && state.records[key].status;
  if (status !== 'pending' && !(status === 'handoff-deferred' && outcome.type === 'queued')) {
    throw Error('Material record is not pending');
  }
  const next = structuredClone(state);
  const record = next.records[key];
  if (outcome.type === 'queued' && /^[-a-z0-9]{1,100}$/.test(outcome.packageId)) {
    record.status = 'queued';
    record.packageId = outcome.packageId;
  } else if (outcome.type === 'defer-handoff') {
    record.status = 'handoff-deferred';
  } else if (outcome.type === 'retry') {
    record.attempts++;
    record.readyAt = now + settleMs * 2 ** (record.attempts - 1);
    if (record.attempts >= maxAttempts) record.status = 'blocked';
  } else {
    throw Error('Invalid integration outcome');
  }
  return next;
}

