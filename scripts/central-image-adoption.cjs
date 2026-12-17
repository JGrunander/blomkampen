'use strict';

const { createHash } = require('node:crypto');
const { compareFileTrees, nextPackage } = require('./central-publication.cjs');

const approvalPath = 'docs/content-review/material-intake-approvals.json';
const imageBranch = /^material-intake\/(asset-intake-[a-f0-9]{32})$/;
const commitSha = /^[a-f0-9]{40}$/;
const fileHash = /^[a-f0-9]{64}$/;
const jsonBlock = /```json\n([\s\S]*?)\n```/;

class InvalidImagePackage extends Error {}

function check(condition, message) {
  if (!condition) throw new InvalidImagePackage(message);
}

function parseManifest(body) {
  const block = typeof body === 'string' && body.match(jsonBlock);
  check(block, 'missing-manifest');
  try {
    return JSON.parse(block[1]);
  } catch {
    throw new InvalidImagePackage('malformed-manifest');
  }
}

async function snapshot(read, revision) {
  const commit = await read('/git/commits/' + revision);
  check(commit.sha === revision && commitSha.test(commit.tree?.sha), 'commit-revision-mismatch');
  const tree = await read('/git/trees/' + commit.tree.sha + '?recursive=1');
  check(tree.sha === commit.tree.sha && tree.truncated === false, 'incomplete-tree');
  return { commit, tree };
}

async function bytesAt(read, blob) {
  const object = await read('/git/blobs/' + blob);
  check(object.sha === blob && object.encoding === 'base64' && typeof object.content === 'string',
    'blob-unavailable');
  const bytes = Buffer.from(object.content, 'base64');
  check(createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex') === blob,
    'blob-revision-mismatch');
  return bytes;
}

async function imagePackage({ read, repository, pull, main, packages, allowReady = false }) {
  const id = pull.head?.ref?.match(imageBranch)?.[1];
  const manifest = parseManifest(pull.body);
  const { base, head, materialEvidence, integrationManifest, contentIds, dependsOn } = manifest ?? {};
  check(id && manifest.id === id && manifest.owner === ':46' && manifest.state === 'awaiting_qa' &&
    pull.state === 'open' && (pull.draft === true || (allowReady && pull.draft === false)) && pull.head.repo?.full_name === repository &&
    pull.base?.repo?.full_name === repository && pull.base.ref === 'main' && commitSha.test(base) &&
    pull.base.sha === main && base === main && pull.head.sha === head && commitSha.test(head) && head !== base &&
    Number.isSafeInteger(pull.number) && pull.number > 0, 'pull-request-revision-mismatch');
  check(Array.isArray(materialEvidence) && materialEvidence.length >= 1 && materialEvidence.length <= 75 &&
    id === 'asset-intake-' + createHash('sha256').update(JSON.stringify(materialEvidence)).digest('hex').slice(0, 32) &&
    integrationManifest?.kind === 'file-delta' && Array.isArray(integrationManifest.files) &&
    integrationManifest.files.length === materialEvidence.length && Array.isArray(contentIds) &&
    contentIds.length === materialEvidence.length && Array.isArray(dependsOn) &&
    new Set(dependsOn).size === dependsOn.length && dependsOn.every(dependency =>
      packages.some(item => item.id === dependency)), 'invalid-image-batch');

  const [before, after] = await Promise.all([snapshot(read, base), snapshot(read, head)]);
  check(after.commit.parents?.[0]?.sha === base && (
    (after.commit.parents.length === 1 && manifest.rebasedFrom === undefined) ||
    (after.commit.parents.length === 2 && commitSha.test(manifest.rebasedFrom) &&
      manifest.rebasedFrom !== base && manifest.rebasedFrom !== head &&
      after.commit.parents[1].sha === manifest.rebasedFrom)), 'unexpected-candidate-parent');
  const { files, baseFiles } = compareFileTrees(before.tree, after.tree);
  check(files.length === materialEvidence.length, 'unexpected-candidate-file-count');
  const original = new Map(baseFiles.map(file => [file.path, file]));
  const changes = new Map(files.map(file => [file.filename, file]));
  const approvalFile = original.get(approvalPath);
  check(approvalFile?.type === 'blob' && approvalFile.mode === '100644', 'missing-image-approvals');
  const registry = JSON.parse((await bytesAt(read, approvalFile.sha)).toString('utf8'));
  check(registry.version === 1 && Array.isArray(registry.approvals), 'invalid-image-approvals');
  const identities = new Set();
  for (const [index, material] of materialEvidence.entries()) {
    const { id: stableId, kind, scope, sha256, target } = material ?? {};
    const contentId = 'images:shared:' + stableId;
    const entry = integrationManifest.files[index];
    check(material && Object.keys(material).length === 5 && kind === 'images' && scope === 'shared' &&
      typeof stableId === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(stableId) && fileHash.test(sha256) &&
      target === 'src/assets/bornholmslek/bildbank/spraklekar-' + stableId + '.webp' &&
      !identities.has(contentId) && contentIds[index] === contentId &&
      entry?.path === target && (entry.before === null || commitSha.test(entry.before)) &&
      commitSha.test(entry.after), 'invalid-image-identity');
    identities.add(contentId);
    check(!packages.some(item => ['queued', 'awaiting_qa', 'awaiting_live'].includes(item.state) &&
      (item.contentIds?.includes(contentId) || item.integrationManifest?.files?.some(file => file.path === target))),
    'active-package-overlap');
    const approval = registry.approvals.filter(row => row.approved === true && row.id === stableId &&
      row.kind === kind && row.scope === scope && row.sha256 === sha256 && row.target === target &&
      row.before === entry.before && row.blob === entry.after && typeof row.path === 'string' &&
      row.path.startsWith('material-inbox/images/'));
    const sourceFile = approval.length === 1 && original.get(approval[0].path);
    const change = changes.get(target);
    check(sourceFile?.sha === entry.after && sourceFile.type === 'blob' && sourceFile.mode === '100644' &&
      (original.get(target)?.sha ?? null) === entry.before && change?.sha === entry.after &&
      change.status === (entry.before === null ? 'added' : 'modified'), 'approval-or-file-delta-mismatch');
    const bytes = await bytesAt(read, entry.after);
    check(createHash('sha256').update(bytes).digest('hex') === sha256, 'approved-content-hash-mismatch');
  }
  return { id, owner: ':46', pr: pull.number, base, head, state: 'awaiting_qa', contentIds, dependsOn,
    integrationManifest, materialEvidence };
}

async function adoptImagePackage({ read, readQueue, readMain, writeQueue, repository }) {
  const [note, main] = await Promise.all([readQueue(), readMain()]);
  const queue = parseManifest(note.body);
  check(queue?.schemaVersion === 1 && Array.isArray(queue.packages), 'invalid-publication-queue');
  nextPackage(queue);
  const active = queue.packages.filter(item => ['queued', 'awaiting_qa', 'awaiting_live'].includes(item.state));
  if (active.length >= 3) return { state: 'image-adoption-wip-full' };
  const rejected = [];
  for (let page = 1; ; page++) {
    const pulls = await read('/pulls?state=open&base=main&sort=created&direction=asc&per_page=100&page=' + page);
    for (const pull of pulls) {
      const id = pull.head?.ref?.match(imageBranch)?.[1];
      if (!id || queue.packages.some(item => item.pr === pull.number || item.id === id)) continue;
      try {
        const item = await imagePackage({ read, repository, pull, main, packages: queue.packages });
        const updatedQueue = { ...queue, packages: [...queue.packages, item] };
        try {
          nextPackage(updatedQueue);
        } catch {
          throw new InvalidImagePackage('conflicting-publication-identity');
        }
        const body = note.body.replace(jsonBlock, () =>
          '```json\n' + JSON.stringify(updatedQueue, null, 2) + '\n```');
        check(Buffer.byteLength(body) <= 65536, 'publication-queue-size-limit');
        const [latestNote, latestMain, latestPull] = await Promise.all([
          readQueue(), readMain(), read('/pulls/' + item.pr),
        ]);
        if (latestMain !== main || latestNote.body !== note.body || latestNote.updated_at !== note.updated_at ||
          latestPull.state !== 'open' || latestPull.draft !== true || latestPull.head?.sha !== item.head ||
          latestPull.base?.sha !== item.base || latestPull.body !== pull.body) {
          return { state: 'image-adoption-stale', rejected };
        }
        await writeQueue(body);
        if ((await readQueue()).body !== body) throw Error('Image adoption write needs reconciliation');
        return { state: 'image-adopted-awaiting-qa', pr: item.pr, id: item.id, count: item.contentIds.length, rejected };
      } catch (error) {
        if (!(error instanceof InvalidImagePackage)) throw error;
        rejected.push({ pr: pull.number, reason: error.message });
      }
    }
    if (pulls.length < 100) return { state: 'no-image-adoption', rejected };
  }
}

module.exports = { adoptImagePackage, imagePackage, parseManifest, snapshot, InvalidImagePackage };
