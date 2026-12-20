'use strict';

const { createHash } = require('node:crypto');
const { mkdtempSync, writeFileSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { execFileSync } = require('node:child_process');
const { isDeepStrictEqual } = require('node:util');
const { compareFileTrees, nextPackage } = require('./central-publication.cjs');
const audio = require('./audio-publication-manifest.cjs');

const repository = 'JGrunander/blomkampen';
const privateRepository = 'JGrunander/blomkampen-audio';
const approvalPath = 'docs/content-review/material-intake-approvals.json';
const branchPattern = /^material-intake\/(asset-intake-[a-f0-9]{32})$/;
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const jsonBlock = /```json\n([\s\S]*?)\n```/;
const fileBlob = bytes => createHash('sha1')
  .update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const requireProof = (ok, message) => { if (!ok) throw Error(message); };

class InvalidAudioPackage extends Error {}
const invalid = (condition, message) => { if (!condition) throw new InvalidAudioPackage(message); };

function parseManifest(body) {
  const block = typeof body === 'string' && body.match(jsonBlock);
  invalid(block, 'missing-audio-manifest');
  try { return JSON.parse(block[1]); }
  catch { throw new InvalidAudioPackage('malformed-audio-manifest'); }
}

function audioPullIdentity(pull, item, repo = repository) {
  return /^asset-intake-[a-f0-9]{32}$/.test(item?.id || '') &&
    Number.isSafeInteger(item.pr) && item.pr > 0 && pull?.number === item.pr &&
    pull.state === 'open' && pull.merged !== true &&
    pull.head?.ref === 'material-intake/' + item.id && pull.head.repo?.full_name === repo &&
    pull.head.sha === item.head && sha(item.head) && pull.base?.repo?.full_name === repo &&
    pull.base.ref === 'main' && sha(pull.base.sha);
}

async function bytesAt(read, revision) {
  const blob = await read('/git/blobs/' + revision);
  invalid(blob.sha === revision && blob.encoding === 'base64' && typeof blob.content === 'string',
    'audio-blob-unavailable');
  const bytes = Buffer.from(blob.content, 'base64');
  invalid(fileBlob(bytes) === revision, 'audio-blob-revision-mismatch');
  return bytes;
}

async function privateBytesAt(readPrivate, revision) {
  const blob = await readPrivate('/git/blobs/' + revision);
  invalid(blob.sha === revision && blob.encoding === 'base64' && typeof blob.content === 'string',
    'private-audio-blob-unavailable');
  const bytes = Buffer.from(blob.content, 'base64');
  invalid(fileBlob(bytes) === revision, 'private-audio-blob-revision-mismatch');
  return bytes;
}

async function snapshot(read, revision) {
  const commit = await read('/git/commits/' + revision);
  invalid(commit.sha === revision && sha(commit.tree?.sha), 'audio-commit-revision-mismatch');
  const tree = await read('/git/trees/' + commit.tree.sha + '?recursive=1');
  invalid(tree.sha === commit.tree.sha && tree.truncated === false, 'incomplete-audio-tree');
  return { commit, tree };
}

function verifyArchiveMembers(archiveBytes, archiveApproval) {
  const temporary = mkdtempSync(join(tmpdir(), 'central-audio-archive-'));
  try {
    const archivePath = join(temporary, 'source.zip');
    const approvalsPath = join(temporary, 'approvals.json');
    const outputPath = join(temporary, 'prepared');
    writeFileSync(archivePath, archiveBytes, { flag: 'wx', mode: 0o600 });
    writeFileSync(approvalsPath, JSON.stringify({ version: 1, assets: archiveApproval.members }),
      { flag: 'wx', mode: 0o600 });
    const script = join(__dirname, 'prepare-private-audio-archive.py');
    const result = execFileSync('python3', [
      script, archivePath, archiveApproval.sha256, archiveApproval.root,
      approvalsPath, outputPath,
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000, maxBuffer: 1024 * 1024 });
    const report = JSON.parse(result);
    invalid(!report.error && report.accepted > 0 && !report.rejected?.length,
      'private-audio-archive-rejected');
    const manifest = JSON.parse(readFileSync(join(outputPath, 'manifest.json'), 'utf8'));
    return new Map(manifest.assets.map(asset =>
      [asset.bankFile, readFileSync(join(outputPath, 'bank', asset.bankFile))]));
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

function preflightAudioAssets(assets) {
  const temporary = mkdtempSync(join(tmpdir(), 'central-audio-qa-'));
  try {
    const bank = join(temporary, 'bank');
    const manifestPath = join(temporary, 'manifest.json');
    require('node:fs').mkdirSync(bank, { mode: 0o700 });
    const manifest = [];
    for (const asset of assets) {
      writeFileSync(join(bank, asset.bankFile), asset.bytes, { flag: 'wx', mode: 0o600 });
      manifest.push({
        id: asset.id, kind: asset.kind,
        scope: asset.kind === 'effects' ? 'language-independent' : asset.scope,
        sha256: asset.sha256, bankFile: asset.bankFile, state: 'ready',
        deliveryAllowed: true, qa: { passed: true }, fallback: asset.fallback,
      });
    }
    writeFileSync(manifestPath, JSON.stringify({ version: 1, assets: manifest }), { mode: 0o600 });
    const report = JSON.parse(execFileSync(process.execPath, [
      join(__dirname, 'stage-approved-assets.mjs'), bank, manifestPath, '--dry-run',
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 }));
    invalid(report.accepted.length === assets.length && report.rejected.length === 0,
      'audio-format-or-production-preflight-failed');
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

async function verifySource({ readPrivate, sourceEvidence, material, cache }) {
  const source = sourceEvidence;
  invalid(source.id === material.id && sha(source.sourceCommit) && sha(source.sourceBlob) &&
    digest(source.sourceManifestSha256) &&
    (source.member === null || typeof source.member === 'string'),
  'invalid-private-source-evidence');
  let registry = cache.registries.get(source.sourceCommit);
  if (!registry) {
    const registryResponse = await readPrivate('/contents/' + approvalPath + '?ref=' + source.sourceCommit);
    invalid(registryResponse.encoding === 'base64' && sha(registryResponse.sha) &&
      registryResponse.type === 'file', 'private-audio-approval-manifest-unavailable');
    const registryBytes = Buffer.from(registryResponse.content, 'base64');
    registry = JSON.parse(registryBytes.toString('utf8'));
    cache.registries.set(source.sourceCommit, registry);
  }
  invalid(registry.version === 1 && Array.isArray(registry.approvals) &&
    Array.isArray(registry.archives), 'invalid-private-audio-approval-manifest');
  let approval;
  let sourceBytes;
  if (source.member === null) {
    const matches = registry.approvals.filter(row => row.path === source.sourcePath &&
      row.blob === source.sourceBlob && row.id === material.id);
    invalid(matches.length === 1 && matches[0].approved === true,
      'private-audio-source-approval-not-unique');
    approval = matches[0];
    sourceBytes = cache.blobs.get(source.sourceBlob);
    if (!sourceBytes) {
      sourceBytes = await privateBytesAt(readPrivate, source.sourceBlob);
      cache.blobs.set(source.sourceBlob, sourceBytes);
    }
  } else {
    const archives = registry.archives.filter(row => row.path === source.sourcePath &&
      row.blob === source.sourceBlob && row.sha256 === source.sourceArchiveSha256);
    invalid(archives.length === 1 && digest(source.sourceArchiveSha256),
      'private-audio-archive-approval-not-unique');
    const archive = archives[0];
    const members = archive.members.filter(row => row.id === material.id && row.bankFile === source.member);
    invalid(members.length === 1, 'private-audio-member-approval-not-unique');
    approval = members[0];
    let extracted = cache.archives.get(source.sourceBlob);
    if (!extracted) {
      let archiveBytes = cache.blobs.get(source.sourceBlob);
      if (!archiveBytes) {
        archiveBytes = await privateBytesAt(readPrivate, source.sourceBlob);
        cache.blobs.set(source.sourceBlob, archiveBytes);
      }
      invalid(sha256(archiveBytes) === source.sourceArchiveSha256, 'private-audio-archive-hash-mismatch');
      extracted = verifyArchiveMembers(archiveBytes, archive);
      cache.archives.set(source.sourceBlob, extracted);
    }
    sourceBytes = extracted.get(source.member);
    invalid(sourceBytes, 'approved-audio-member-not-extracted');
  }
  invalid(sha256(Buffer.from(JSON.stringify(approval))) === source.sourceManifestSha256 &&
    (source.member === null ? approval.approved === true : true) &&
    approval.deliveryAllowed === true &&
    approval.deliveryMode === 'public-game-asset' && approval.id === material.id &&
    approval.kind === material.kind && approval.scope === material.scope &&
    typeof approval.fallback === 'string' && approval.fallback.length > 0 &&
    approval.sha256 === material.sha256 && approval.target === material.target &&
    Object.hasOwn(approval, 'before') && (approval.before === null || sha(approval.before)) &&
    Object.hasOwn(approval, 'manifestBefore') &&
    (approval.manifestBefore === null || sha(approval.manifestBefore)),
  'audio-metadata-not-source-approved');
  const validated = audio.validateAudioAsset({
    ...approval, sourceManifestSha256: source.sourceManifestSha256,
  });
  invalid(isDeepStrictEqual(validated, material.audioMetadata), 'audio-production-metadata-mismatch');
  invalid(sha256(sourceBytes) === material.sha256, 'private-audio-source-hash-mismatch');
  return { approval, sourceBytes };
}

async function audioPackage({
  read, readPrivate, repositoryName, pull, main, packages, preflight = preflightAudioAssets,
  allowReady = false,
}) {
  const id = pull.head?.ref?.match(branchPattern)?.[1];
  const manifest = parseManifest(pull.body);
  const { base, head, materialEvidence, integrationManifest, contentIds, dependsOn, sourceEvidence } = manifest ?? {};
  invalid(id && manifest.id === id && manifest.owner === ':46' && manifest.state === 'awaiting_qa' &&
    (pull.draft === true || (allowReady && pull.draft === false)) &&
    audioPullIdentity(pull, { id, pr: pull.number, head }, repositoryName) &&
    sha(base) && base === main && sha(head) && head !== base,
  'audio-pull-request-revision-mismatch');
  invalid(Array.isArray(materialEvidence) && materialEvidence.length >= 1 &&
    materialEvidence.length <= 180 &&
    id === 'asset-intake-' + createHash('sha256').update(JSON.stringify(materialEvidence)).digest('hex').slice(0, 32) &&
    integrationManifest?.kind === 'file-delta' && Array.isArray(integrationManifest.files) &&
    integrationManifest.files.length === materialEvidence.length * 2 &&
    Array.isArray(contentIds) && contentIds.length === materialEvidence.length &&
    Array.isArray(dependsOn) && dependsOn.length === 0 &&
    Array.isArray(sourceEvidence) && sourceEvidence.length === materialEvidence.length,
  'invalid-audio-batch');

  const [before, after] = await Promise.all([snapshot(read, base), snapshot(read, head)]);
  invalid(after.commit.parents?.[0]?.sha === base && after.commit.parents.length === 1,
    'unexpected-audio-candidate-parent');
  const { files, baseFiles } = compareFileTrees(before.tree, after.tree);
  invalid(files.length === materialEvidence.length * 2, 'unexpected-audio-candidate-file-count');
  const originals = new Map(baseFiles.map(file => [file.path, file]));
  const changes = new Map(files.map(file => [file.filename, file]));
  const evidenceById = new Map(sourceEvidence.map(row => [[row.kind, row.scope, row.id].join(':'), row]));
  const audioPackageSourceCache = {
    registries: new Map(), blobs: new Map(), archives: new Map(),
  };
  invalid(evidenceById.size === sourceEvidence.length, 'duplicate-audio-source-evidence');
  const contentIdentities = new Set();
  const targets = new Set();
  const stableIds = new Set();
  const preflightAssets = [];
  for (const [index, material] of materialEvidence.entries()) {
    const { id: stableId, kind, scope, target, sha256: expected, audioMetadata } = material ?? {};
    invalid(material && Object.keys(material).length === 6 &&
      /^[a-z0-9][a-z0-9_-]{0,99}$/.test(stableId) &&
      ['speech', 'effects'].includes(kind) && digest(expected) && typeof target === 'string' &&
      !contentIdentities.has(kind + ':' + scope + ':' + stableId) &&
      !stableIds.has(stableId) && !targets.has(target),
    'invalid-audio-identity');
    const contentId = [kind, scope, stableId].join(':');
    invalid(contentIds[index] === contentId, 'audio-content-id-mismatch');
    contentIdentities.add(contentId);
    stableIds.add(stableId);
    targets.add(target);
    const filesForAudio = integrationManifest.files.slice(index * 2, index * 2 + 2);
    const targetFile = filesForAudio[0];
    const manifestFile = filesForAudio[1];
    invalid(targetFile?.path === target && manifestFile?.path === target + '.manifest.json' &&
      (targetFile.before === null || sha(targetFile.before)) &&
      (manifestFile.before === null || sha(manifestFile.before)) &&
      sha(targetFile.after) && sha(manifestFile.after), 'audio-integration-manifest-mismatch');
    const source = evidenceById.get(contentId);
    invalid(source && source.sourceCommit === sourceEvidence[0].sourceCommit,
      'audio-source-evidence-mismatch');
    const { approval, sourceBytes } = await verifySource({
      readPrivate, sourceEvidence: source, material, cache: audioPackageSourceCache,
    });
    const existingTarget = originals.get(target);
    const existingManifest = originals.get(manifestFile.path);
    invalid((existingTarget?.sha ?? null) === approval.before &&
      (existingManifest?.sha ?? null) === approval.manifestBefore &&
      targetFile.before === approval.before && manifestFile.before === approval.manifestBefore,
    'audio-target-before-revision-mismatch');
    const candidateAudio = changes.get(target);
    const candidateSidecar = changes.get(manifestFile.path);
    invalid(candidateAudio?.sha === targetFile.after &&
      candidateAudio.status === (approval.before === null ? 'added' : 'modified') &&
      candidateSidecar?.sha === manifestFile.after &&
      candidateSidecar.status === (approval.manifestBefore === null ? 'added' : 'modified'),
    'audio-candidate-file-delta-mismatch');
    const bytes = await bytesAt(read, targetFile.after);
    invalid(sha256(bytes) === expected && bytes.equals(sourceBytes),
    'audio-candidate-bytes-mismatch');
    const sidecar = JSON.parse((await bytesAt(read, manifestFile.after)).toString('utf8'));
    invalid(isDeepStrictEqual(sidecar, { schemaVersion: 1, ...audioMetadata }),
      'audio-sidecar-content-mismatch');
    preflightAssets.push({
      id: stableId, kind, scope, sha256: expected,
      bankFile: stableId + target.slice(target.lastIndexOf('.')), fallback: approval.fallback, bytes,
    });
    changes.delete(target);
    changes.delete(manifestFile.path);
  }
  invalid(!changes.size, 'unexpected-audio-candidate-file');
  preflight(preflightAssets);
  const currentIds = new Set(packages.flatMap(item => item.contentIds ?? []));
  invalid(!contentIds.some(contentId => currentIds.has(contentId)), 'active-audio-content-overlap');
  return {
    id, owner: ':46', pr: pull.number, base, head, state: 'awaiting_qa',
    contentIds, dependsOn, integrationManifest, materialEvidence, sourceEvidence,
  };
}

async function adoptAudioPackage({
  read, readPrivate, readQueue, readMain, writeQueue, repositoryName = repository,
  preflight = preflightAudioAssets,
}) {
  const [note, main] = await Promise.all([readQueue(), readMain()]);
  const queue = parseManifest(note.body);
  invalid(queue?.schemaVersion === 1 && Array.isArray(queue.packages), 'invalid-publication-queue');
  nextPackage(queue);
  const active = queue.packages.filter(item =>
    ['queued', 'awaiting_qa', 'awaiting_live'].includes(item.state));
  if (active.length >= 3) return { state: 'audio-adoption-wip-full' };
  const rejected = [];
  for (let page = 1; ; page++) {
    const pulls = await read('/pulls?state=open&base=main&sort=created&direction=asc&per_page=100&page=' + page);
    for (const pull of pulls) {
      if (!branchPattern.test(pull.head?.ref || '') ||
          queue.packages.some(item => item.pr === pull.number || item.id === pull.head.ref.split('/').at(-1))) continue;
      try {
        const item = await audioPackage({
          read, readPrivate, repositoryName, pull, main, packages: queue.packages, preflight,
        });
        const updatedQueue = { ...queue, packages: [...queue.packages, item] };
        try { nextPackage(updatedQueue); }
        catch { throw new InvalidAudioPackage('conflicting-publication-identity'); }
        const body = note.body.replace(jsonBlock, () =>
          '```json\n' + JSON.stringify(updatedQueue, null, 2) + '\n```');
        invalid(Buffer.byteLength(body) <= 65536, 'publication-queue-size-limit');
        const [latestNote, latestMain, latestPull] = await Promise.all([
          readQueue(), readMain(), read('/pulls/' + item.pr),
        ]);
        if (latestMain !== main || latestNote.body !== note.body ||
            latestNote.updated_at !== note.updated_at ||
            !audioPullIdentity(latestPull, item, repositoryName) || latestPull.draft !== true ||
            latestPull.body !== pull.body) return { state: 'audio-adoption-stale', rejected };
        await writeQueue(body);
        if ((await readQueue()).body !== body) throw Error('Audio adoption write needs reconciliation');
        return { state: 'audio-adopted-awaiting-qa', pr: item.pr, id: item.id,
          count: item.contentIds.length, rejected };
      } catch (error) {
        if (!(error instanceof InvalidAudioPackage)) throw error;
        rejected.push({ pr: pull.number, reason: error.message });
      }
    }
    if (pulls.length < 100) return { state: 'no-audio-adoption', rejected };
  }
}

module.exports = {
  adoptAudioPackage, audioPackage, audioPullIdentity, InvalidAudioPackage, parseManifest,
};
