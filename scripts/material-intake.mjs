import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const sha = /^[a-f0-9]{40}$/;
const hash = /^[a-f0-9]{64}$/;
const kindLimits = { images: 75, speech: 150, effects: 30 };
const maxAttempts = 4;
const settleMs = 5 * 60 * 1000;
const recordKey = ({ kind, id, scope }) => [kind, scope, id].join(':');
const fileHash = bytes => createHash('sha256').update(bytes).digest('hex');
const safePath = path => typeof path === 'string' &&
  /^[a-zA-Z0-9_./-]+$/.test(path) && !path.split('/').some(part => ['', '.', '..'].includes(part));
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
export function reconcileSource(state, { source, directory, head, prefixes, approvals }, now) {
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
  const inspect = (commit, path) => {
      const [tree] = git(directory, ['ls-tree', '-l', commit, '--', path]).split('\t');
      const [mode, type, blob, size] = tree.trim().split(/\s+/);
      if (!sha.test(blob)) throw Error('Missing source object');
      const entry = mappings.get(path);
      const rejectionKey = source + ':' + path + ':' + blob;
      const reject = reason => {
        next.rejected[rejectionKey] = { source, path, commit, blob, reason };
      };
      if (mode !== '100644' || type !== 'blob' || Number(size) > 5 * 1024 * 1024) {
        return reject('unsupported-source-object');
      }
      if (!entry || !entry.approved || !safePath(entry.target) || !hash.test(entry.sha256) ||
          !/^[a-z0-9][a-z0-9-]*$/.test(entry.id) || !/^(shared|sv|en)$/.test(entry.scope) ||
          !Object.hasOwn(kindLimits, entry.kind) || (source === 'images') !== (entry.kind === 'images')) {
        return reject('missing-approved-mapping');
      }
      if (source === 'private-audio' && !entry.deliveryAllowed) {
        return reject('private-delivery-unapproved');
      }
      const bytes = git(directory, ['cat-file', 'blob', blob], 'buffer');
      const actual = fileHash(bytes);
      if (actual !== entry.sha256) {
        return reject('file-hash-mismatch');
      }
      const key = recordKey(entry);
      const record = next.records[key];
      if (record && (record.sha256 !== actual || record.target !== entry.target)) {
        return reject('stable-id-conflict');
      }
      if (!record && Object.values(next.records).some(candidate => candidate.target === entry.target)) {
        return reject('target-conflict');
      }
      next.records[key] ??= {
        key, kind: entry.kind, id: entry.id, scope: entry.scope, source,
        path, target: entry.target, sha256: actual, blob, commit,
        status: 'pending', attempts: 0, readyAt: now + settleMs,
      };
      delete next.rejected[rejectionKey];
  };
  for (const priorRejection of Object.values(state.rejected)) {
    if (priorRejection.source !== source || !safePath(priorRejection.path)) continue;
    const entry = mappings.get(priorRejection.path);
    if (entry?.approved && (source !== 'private-audio' || entry.deliveryAllowed) &&
        ['missing-approved-mapping', 'private-delivery-unapproved', 'file-hash-mismatch'].includes(priorRejection.reason)) {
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
  return next;
}

export function nextBatch(state, now) {
  const selected = Object.values(state.records)
    .filter(record => record.status === 'pending' && record.readyAt <= now && !state.sourceFailures?.[record.source])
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
