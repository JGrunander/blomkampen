import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import audioPublication from './audio-publication-manifest.cjs';

const gitSha = /^[a-f0-9]{40}$/;
const fileSha = /^[a-f0-9]{64}$/;
const stableId = /^[a-z0-9][a-z0-9_-]*$/;
const imageStableId = /^[a-z0-9][a-z0-9-]*$/;
const languageTag = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?$/;
const allowedExtensions = { images: /\.(webp|png)$/i, speech: /\.(mp3|wav)$/i, effects: /\.mp3$/i };
const key = ({ kind, scope, id }) => [kind, scope, id].join(':');
const validTarget = path => typeof path === 'string' && /^(public\/|src\/assets\/)[a-zA-Z0-9_./-]+$/.test(path) &&
  path.split('/').every(part => !['', '.', '..', '.git'].includes(part));
const digest = (algorithm, bytes) => createHash(algorithm).update(bytes).digest('hex');

export const materialBatchId = materials => 'asset-intake-' + digest('sha256', JSON.stringify(materials)).slice(0, 32);

function requireProof(condition, message) {
  if (!condition) throw Error(message);
}

// Construct the exact file-delta payload that the existing central queue reads.
// This helper cannot write its result, add a queue receipt, or publish a PR.
export function prepareMaterialFileManifest({ directory, base, head, pr, batch, approvedTargets, technicalReport }) {
  requireProof(gitSha.test(base) && gitSha.test(head) && base !== head && Number.isSafeInteger(pr) && pr > 0,
    'Invalid candidate identity');
  requireProof(Array.isArray(batch?.materials) && batch.materials.length > 0 && batch.id === materialBatchId(batch.materials),
    'Invalid material batch identity');
  requireProof(Array.isArray(approvedTargets) && Array.isArray(technicalReport?.accepted) &&
    Array.isArray(technicalReport.rejected) && !technicalReport.rejected.length, 'Technical acceptance is incomplete');
  const approved = new Map(approvedTargets.map(row => [key(row), row]));
  const examined = new Map(technicalReport.accepted.map(row => [JSON.stringify([row.kind, row.id]), row.sha256]));
  const count = batch.materials.length;
  const expectedFiles = batch.materials.reduce((sum, material) =>
    sum + (['speech', 'effects'].includes(material.kind) ? 2 : 1), 0);
  requireProof(approved.size === count && approvedTargets.length === count &&
    examined.size === count && technicalReport.accepted.length === count, 'Proof must cover the exact material batch');

  const git = (args, encoding = 'utf8') => execFileSync('git', args, {
    cwd: directory, encoding, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
  });
  try {
    git(['merge-base', '--is-ancestor', base, head]);
  } catch {
    throw Error('Candidate does not contain its declared base');
  }
  const diff = git(['diff', '--raw', '--no-abbrev', '--no-renames', '-z', base, head]).split('\0');
  requireProof(diff.at(-1) === '' && diff.length === expectedFiles * 2 + 1, 'Candidate file set does not match the batch');
  const changedPaths = new Map();
  for (let i = 0; i < diff.length - 1; i += 2) {
    const revision = /^:(000000|100644) 100644 ([a-f0-9]{40}) ([a-f0-9]{40}) ([AM])$/.exec(diff[i]);
    requireProof(revision, 'Candidate contains unsupported file operations');
    const [, mode, beforeSha, after, operation] = revision;
    const before = operation === 'A' && mode === '000000' && beforeSha === '0'.repeat(40) ? null : beforeSha;
    requireProof(!changedPaths.has(diff[i + 1]), 'Candidate contains a duplicate target');
    changedPaths.set(diff[i + 1], { before, after });
  }
  const contentIds = [], files = [], materialEvidence = [];
  for (const material of batch.materials) {
    const { id, kind, scope, target, sha256 } = material;
    const validStableId = kind === 'images' ? imageStableId : stableId;
    requireProof(typeof id === 'string' && validStableId.test(id) && Object.hasOwn(allowedExtensions, kind) &&
      (kind === 'speech' ? languageTag.test(scope) : scope === 'shared') &&
      validTarget(target) && allowedExtensions[kind].test(target) && fileSha.test(sha256), 'Invalid material identity');
    const stableKey = key(material);
    const approval = approved.get(stableKey);
    requireProof(approval?.approved === true && approval.target === target && approval.sha256 === sha256 &&
      (kind === 'images' || approval.deliveryAllowed === true), 'Material lacks matching delivery approval');
    requireProof(examined.get(JSON.stringify([kind, id])) === sha256, 'File lacks matching technical acceptance');
    const file = changedPaths.get(target);
    requireProof(file && file.before === approval.before, 'Candidate target has an unexpected prior revision');
    const bytes = git(['cat-file', 'blob', file.after], 'buffer');
    requireProof(digest('sha256', bytes) === sha256, 'Candidate bytes differ from the approved digest');
    changedPaths.delete(target);
    files.push({ path: target, before: file.before, after: file.after });
    if (['speech', 'effects'].includes(kind)) {
      const sourceMetadata = audioPublication.validateAudioAsset({
        ...approval, sourceManifestSha256: digest('sha256', JSON.stringify(approval)),
      });
      requireProof(JSON.stringify(sourceMetadata) === JSON.stringify(material.audioMetadata),
        'Audio production manifest differs from its pinned approval');
      const manifestPath = target + '.manifest.json';
      const manifestFile = changedPaths.get(manifestPath);
      requireProof(manifestFile && manifestFile.before === approval.manifestBefore,
        'Audio manifest has an unexpected prior revision');
      const manifestBytes = git(['cat-file', 'blob', manifestFile.after], 'buffer');
      const actualManifest = JSON.parse(manifestBytes.toString('utf8'));
      requireProof(JSON.stringify(actualManifest) === JSON.stringify({
        schemaVersion: 1, ...material.audioMetadata,
      }), 'Audio manifest bytes differ from approved production metadata');
      changedPaths.delete(manifestPath);
      files.push({ path: manifestPath, before: manifestFile.before, after: manifestFile.after });
    }
    contentIds.push(stableKey);
    materialEvidence.push({ id, kind, scope, target, sha256,
      ...(material.audioMetadata && { audioMetadata: material.audioMetadata }) });
  }
  requireProof(!changedPaths.size && new Set(contentIds).size === count, 'Candidate has conflicting material identities');
  return { id: batch.id, owner: ':46', pr, base, head, state: 'awaiting_qa', contentIds,
    integrationManifest: { kind: 'file-delta', files }, materialEvidence };
}
