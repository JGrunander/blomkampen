import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { materialBatchId } from './material-file-manifest.mjs';
import { readApprovedArchive } from './material-intake-archive.mjs';
import audioPublication from './audio-publication-manifest.cjs';

const repo = 'JGrunander/blomkampen';
const owner = repo.split('/')[0];
const journalComment = 7679677087;
const sha = /^[a-f0-9]{40}$/;
const fileHash = /^[a-f0-9]{64}$/;
const idPattern = /^[a-z0-9][a-z0-9_-]*$/;
const jsonBlock = /```json\n([\s\S]*?)\n```/;
const git = (directory, args, encoding = 'utf8') => execFileSync('git', args, {
  cwd: directory, encoding, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
});
const requireProof = (ok, message) => { if (!ok) throw Error(message); };
const blobHash = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function sourceApprovalFor(record, source) {
  if (!record.member) return source.approvals.find(row => row.path === record.path);
  const archive = source.archives.find(row => row.path === record.path &&
    source.head && record.blob && row.blob === record.blob);
  return archive?.members.find(row => row.bankFile === record.member && row.id === record.id);
}

function inspectAudio({ batch, state, source }) {
  requireProof(source.source === 'private-audio' && batch.id === materialBatchId(batch.materials) &&
    Array.isArray(batch.materials) && batch.materials.length > 0 &&
    batch.materials.length <= 180, 'Invalid private audio handoff');
  const temp = mkdtempSync(join(tmpdir(), 'blomkampen-audio-qa-'));
  try {
    const records = [];
    const assets = [];
    const extractedArchives = new Map();
    for (const material of batch.materials) {
      const { id, kind, scope, sha256: expected, target, audioMetadata } = material;
      requireProof(idPattern.test(id) && ['speech', 'effects'].includes(kind) &&
        fileHash.test(expected) && typeof target === 'string', 'Invalid audio handoff identity');
      const record = state.records[[kind, scope, id].join(':')];
      requireProof(record && record.source === 'private-audio' && !record.approvalHeld &&
        record.sha256 === expected && record.target === target && sha.test(record.blob) &&
        JSON.stringify(record.audioMetadata) === JSON.stringify(audioMetadata),
      'Audio record is not current and source-approved');
      const approval = sourceApprovalFor(record, source);
      requireProof(approval && approval.deliveryAllowed === true &&
        approval.deliveryMode === 'public-game-asset' &&
        Object.hasOwn(approval, 'before') && (approval.before === null || sha.test(approval.before)) &&
        Object.hasOwn(approval, 'manifestBefore') &&
        (approval.manifestBefore === null || sha.test(approval.manifestBefore)),
      'Audio lacks explicit public-delivery or expected-target approval');
      const production = audioPublication.validateAudioAsset({
        ...approval,
        sourceManifestSha256: sha256(Buffer.from(JSON.stringify(approval))),
      });
      requireProof(JSON.stringify(production) === JSON.stringify(audioMetadata),
        'Audio production metadata differs from its pinned source approval');
      const archive = record.member && source.archives.find(row =>
        row.path === record.path && row.blob === record.blob);
      let bytes;
      if (record.member) {
        const key = record.path + ':' + record.blob;
        if (!extractedArchives.has(key)) {
          const members = batch.materials.map(row => state.records[[row.kind, row.scope, row.id].join(':')])
            .filter(row => row?.path === record.path && row.blob === record.blob && row.member)
            .map(row => row.member);
          extractedArchives.set(key, readApprovedArchive(source.directory, record.blob, archive, members).bytes);
        }
        bytes = extractedArchives.get(key)?.get(record.member);
      } else {
        bytes = git(source.directory, ['cat-file', 'blob', record.blob], 'buffer');
      }
      requireProof(bytes && sha256(bytes) === expected, 'Audio source bytes differ from the approved digest');
      const extension = target.slice(target.lastIndexOf('.')).toLowerCase();
      const bankFile = id + extension;
      const stagedPath = join(temp, bankFile);
      writeFileSync(stagedPath, bytes, { flag: 'wx', mode: 0o600 });
      assets.push({
        id, kind, scope: kind === 'effects' ? 'language-independent' : scope,
        sha256: expected, bankFile, deliveryAllowed: true, state: 'ready',
        qa: { passed: true }, fallback: approval.fallback,
      });
      const manifestPath = target + '.manifest.json';
      const manifest = Buffer.from(JSON.stringify({ schemaVersion: 1, ...audioMetadata }, null, 2) + '\n');
      records.push({
        material, record, approval, bytes, manifestPath, manifest,
        audioPath: target, before: approval.before, manifestBefore: approval.manifestBefore,
      });
    }
    const manifestPath = join(temp, 'manifest.json');
    writeFileSync(manifestPath, JSON.stringify({ version: 1, assets }), { mode: 0o600 });
    const validator = fileURLToPath(new URL('./stage-approved-assets.mjs', import.meta.url));
    const report = JSON.parse(execFileSync(process.execPath, [validator, temp, manifestPath, '--dry-run'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    }));
    requireProof(report.accepted.length === records.length && !report.rejected.length,
      'Audio decoding, format or checksum preflight failed');
    return records;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

export function githubAudioQueue({ token, source, storage, request = globalThis.fetch, inspect = inspectAudio }) {
  requireProof(token, 'Scoped GitHub publication identity is unavailable');
  async function api(path, method = 'GET', body, allowMissing = false) {
    const response = await request('https://api.github.com/repos/' + repo + path, {
      method,
      headers: {
        authorization: 'Bearer ' + token, accept: 'application/vnd.github+json',
        'content-type': 'application/json',
      },
      ...(body && { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(20000),
    });
    if (allowMissing && response.status === 404) return null;
    requireProof(response.ok, 'Audio handoff API returned HTTP ' + response.status + '; re-read before retry');
    if (response.status === 204) return null;
    return response.json();
  }

  async function getAcceptedBatch(id) {
    const note = await api('/issues/comments/' + journalComment);
    const block = note.body?.match(jsonBlock);
    requireProof(note.issue_url?.endsWith('/issues/731') && block, 'Missing canonical publication journal');
    const journal = JSON.parse(block[1]);
    requireProof(journal.schemaVersion === 1 && Array.isArray(journal.packages),
      'Invalid canonical publication journal');
    const item = journal.packages.find(row => row.id === id);
    if (!item) return null;
    requireProof(Array.isArray(item.materialEvidence) &&
      materialBatchId(item.materialEvidence) === id, 'Audio receipt does not match batch');
    return { id, materials: item.materialEvidence };
  }

  async function stageOnce(batch) {
    const current = await storage.read();
    requireProof(current.bytes !== null, 'Private checkpoint must precede audio staging');
    const records = inspect({ batch, state: JSON.parse(current.bytes), source });
    const branch = 'material-intake/' + batch.id;
    const existing = await api('/pulls?state=all&head=' + encodeURIComponent(owner + ':' + branch));
    if (existing.length) {
      requireProof(existing.length === 1 && existing[0].head.ref === branch &&
        existing[0].base.ref === 'main' && (existing[0].state === 'open' || existing[0].merged_at),
      'Existing audio PR requires reconciliation');
      const block = existing[0].body?.match(jsonBlock);
      const candidate = block && JSON.parse(block[1]);
      const expectedFiles = records.flatMap(row => [
      { path: row.audioPath, before: row.before, after: blobHash(row.bytes) },
      { path: row.manifestPath, before: row.manifestBefore, after: blobHash(row.manifest) },
      ]);
      requireProof(candidate?.id === batch.id && candidate.head === existing[0].head.sha &&
      materialBatchId(candidate.materialEvidence) === batch.id &&
      JSON.stringify(candidate.integrationManifest.files) === JSON.stringify(expectedFiles),
      'Existing audio PR no longer matches approved batch');
      return getAcceptedBatch(batch.id);
    }

    const main = await api('/git/ref/heads/main');
    const base = main.object.sha;
    requireProof(sha.test(base), 'Missing current game main revision');
    const commit = await api('/git/commits/' + base);
    const treeEntries = [];
    const integrationFiles = [];
    const sourceEvidence = [];
    const materialEvidence = batch.materials.map(material => ({
      id: material.id, kind: material.kind, scope: material.scope, sha256: material.sha256,
      target: material.target, audioMetadata: material.audioMetadata,
    }));
    for (const row of records) {
      for (const file of [
        { path: row.audioPath, before: row.before, bytes: row.bytes },
        { path: row.manifestPath, before: row.manifestBefore, bytes: row.manifest },
      ]) {
        const existingFile = await api('/contents/' + file.path + '?ref=' + base, 'GET', undefined, true);
        requireProof((existingFile?.sha ?? null) === file.before &&
          (file.before === null || sha.test(file.before)),
          'Audio target changed or lacks an exact expected prior revision');
        const blob = await api('/git/blobs', 'POST', {
          content: file.bytes.toString('base64'), encoding: 'base64',
        });
        requireProof(sha.test(blob.sha) && blobHash(file.bytes) === blob.sha, 'Audio candidate blob creation failed');
        treeEntries.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
        integrationFiles.push({ path: file.path, before: file.before, after: blob.sha });
      }
      sourceEvidence.push({
        id: row.material.id, kind: row.material.kind, scope: row.material.scope,
        sourceCommit: source.head, sourcePath: row.record.path,
        sourceBlob: row.record.blob, member: row.record.member ?? null,
        sourceArchiveSha256: row.record.member
          ? source.archives.find(archive => archive.path === row.record.path &&
            archive.blob === row.record.blob)?.sha256 ?? null
          : null,
        sourceManifestSha256: row.material.audioMetadata.sourceManifestSha256,
      });
    }
    requireProof(new Set(integrationFiles.map(row => row.path)).size === integrationFiles.length,
      'Audio batch contains duplicate file targets');
    const tree = await api('/git/trees', 'POST', { base_tree: commit.tree.sha, tree: treeEntries });
    requireProof(sha.test(tree.sha) && tree.sha !== commit.tree.sha, 'Invalid audio candidate tree');
    const prior = await api('/git/ref/heads/' + branch, 'GET', undefined, true);
    let head;
    if (prior) {
      const existingCommit = await api('/git/commits/' + prior.object.sha);
      requireProof(existingCommit.tree.sha === tree.sha && existingCommit.parents?.length === 1 &&
        existingCommit.parents[0].sha === base, 'Existing audio branch differs; do not overwrite');
      head = existingCommit.sha;
    } else {
      const candidate = await api('/git/commits', 'POST', {
        message: 'Stage approved audio ' + batch.id, parents: [base], tree: tree.sha,
      });
      requireProof(sha.test(candidate.sha), 'Audio candidate commit creation was not confirmed');
      head = candidate.sha;
      await api('/git/refs', 'POST', { ref: 'refs/heads/' + branch, sha: head });
    }
    const manifest = {
      id: batch.id, owner: ':46', base, head, state: 'awaiting_qa',
      contentIds: batch.materials.map(material => [material.kind, material.scope, material.id].join(':')),
      dependsOn: [], integrationManifest: { kind: 'file-delta', files: integrationFiles },
      materialEvidence, sourceEvidence,
    };
    const body = 'Automatic private audio intake. The central publisher must verify the exact source approval, SHA256, format, language, exercise mapping, production metadata, QA and live playback before marking this package complete. No private source archive is included.\n\n```json\n' +
      JSON.stringify(manifest, null, 2) + '\n```';
    const pull = await api('/pulls', 'POST', {
      title: 'Materialintag – ' + batch.materials.length + ' ljudfiler (' + batch.id + ')',
      head: branch, base: 'main', draft: true, body,
    });
    requireProof(pull.head.sha === head && pull.base.sha === base,
      'Audio PR created but revision changed; reconcile before proceeding');
    await api('/dispatches', 'POST', { event_type: 'blomkampen-material-ready' });
    return null;
  }
  return { getAcceptedBatch, stageOnce };
}

export { inspectAudio };
