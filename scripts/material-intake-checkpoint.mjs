import { materialBatchId } from './material-file-manifest.mjs';
import { eligibleMaterial, initialState, nextBatch, reconcileSource, recordOutcome, SourceReconciliationError } from './material-intake.mjs';

const checkpointPath = 'checkpoints/material-intake-v1.json';
const privateRepository = 'JGrunander/blomkampen-audio';
const checkpointBranch = 'material-intake-checkpoint';
const exactSha = /^[a-f0-9]{40}$/;
const handoffMaxAttempts = 4;
const handoffRetryMs = 300_000;
const reconcileIntervalMs = 3_600_000;
const materialKey = ({ kind, scope, id }) => [kind, scope, id].join(':');

const handleSnapshot = async (storage, update) => {
  const { head, bytes } = await storage.read();
  if (!exactSha.test(head)) throw Error('Could not verify checkpoint branch head');
  const state = bytes === null ? initialState() : JSON.parse(bytes);
  if (state.version !== 1 || !state.checkpoints || !state.records || !state.rejected) {
    throw Error('Unknown or incomplete material checkpoint');
  }
  const next = update(state);
  if (JSON.stringify(next) === JSON.stringify(state)) return { state, head, changed: false };
  const revision = await storage.write(head, JSON.stringify(next, null, 2) + '\n');
  if (!exactSha.test(revision)) throw Error('Checkpoint write could not be verified; re-read before retry');
  return { state: next, head: revision, changed: true };
};

// Persist the detected records and source cursors in the same commit.
export async function persistIntake(storage, sources, now) {
  const names = sources.map(source => source.source);
  if (new Set(names).size !== names.length) throw Error('Duplicate source snapshot');
  return handleSnapshot(storage, state => sources.reduce((current, source) => {
    try {
      const verified = reconcileSource(current, source, now);
      if (verified.sourceFailures?.[source.source]) {
        delete verified.sourceFailures[source.source];
        if (!Object.keys(verified.sourceFailures).length) delete verified.sourceFailures;
      }
      return verified;
    } catch (error) {
      if (!(error instanceof SourceReconciliationError)) throw error;
      // Do not advance this source cursor. Keep a sanitized finding with the
      // other successful source cursors in the same durable checkpoint.
      return { ...current, sourceFailures: {
        ...current.sourceFailures, [source.source]: { reason: error.reason, observedHead: source.head },
      } };
    }
  }, state));
}

function prepareHandoff(state, now, availableSources) {
  if (state.handoff) return state.handoff;
  const keys = nextBatch(state, now, availableSources);
  if (!keys.length) return null;
  const materials = keys.map(key => {
    const { id, kind, scope, sha256, target, audioMetadata } = state.records[key];
    return { id, kind, scope, sha256, target, ...(audioMetadata && { audioMetadata }) };
  });
  return { id: materialBatchId(materials), materials };
}

// Reserve immutable batch membership before contacting the existing queue.
// If this worker dies after writing there, its successor reuses the same ID.
function canHandOff(state, batch, availableSources) {
  return batch.materials.every(material => {
    const item = state.records[materialKey(material)];
    return eligibleMaterial(state, item, availableSources) &&
      item.sha256 === material.sha256 && item.target === material.target;
  });
}

export async function persistHandoff(storage, now, availableSources) {
  return handleSnapshot(storage, state => {
    const resumed = !state.handoff && Object.values(state.deferredHandoffs ?? {}).find(item =>
      item.suspendedAttempts && canHandOff(state, item.batch, availableSources));
    if (resumed) {
      const current = structuredClone(state);
      current.handoff = resumed.batch;
      current.handoffAttempts = resumed.suspendedAttempts;
      delete current.deferredHandoffs[resumed.batch.id];
      for (const material of resumed.batch.materials) current.records[materialKey(material)].status = 'pending';
      return current;
    }
    const handoff = prepareHandoff(state, now, availableSources);
    return handoff ? { ...state, handoff } : state;
  });
}

function deferHandoff(state, batch, now, suspendedAttempts) {
  const deferred = batch.materials.reduce((snapshot, material) =>
    recordOutcome(snapshot, materialKey(material), { type: 'defer-handoff' }, now), state);
  deferred.deferredHandoffs = {
    ...state.deferredHandoffs,
    [batch.id]: { batch, nextCheckAt: now + 1, ...(suspendedAttempts && { suspendedAttempts }) },
  };
  delete deferred.handoff;
  delete deferred.handoffAttempts;
  return deferred;
}

async function reconcileDeferredHandoff(storage, queue, now) {
  let batch;
  await handleSnapshot(storage, state => {
    const due = Object.values(state.deferredHandoffs ?? {})
      .filter(item => item.nextCheckAt <= now)
      .sort((left, right) => left.nextCheckAt - right.nextCheckAt)[0];
    if (!due) return state;
    batch = due.batch;
    return {
      ...state,
      deferredHandoffs: {
        ...state.deferredHandoffs,
        [batch.id]: { ...due, nextCheckAt: now + reconcileIntervalMs },
      },
    };
  });
  if (!batch) return null;
  const receipt = await queue.getAcceptedBatch(batch.id);
  if (!receipt) return null;
  if (receipt.id !== batch.id) throw Error('Central queue returned a different batch ID');
  await acknowledgeHandoff(storage, receipt, now);
  return { status: 'queued', id: batch.id };
}

// Record the attempt before any external write. A timeout is indeterminate,
// so the next run always checks the existing queue before trying again.
export async function runMaterialIntake({ storage, queue, sources, now }) {
  await persistIntake(storage, sources, now);
  const availableSources = new Set(sources.map(source => source.source));
  const recovered = await reconcileDeferredHandoff(storage, queue, now);
  if (recovered) return recovered;
  const { state } = await persistHandoff(storage, now, availableSources);
  const batch = state.handoff;
  if (!batch) return { status: Object.keys(state.deferredHandoffs ?? {}).length
    ? 'awaiting-reconciliation' : 'no-ready-batch' };

  const receipt = await queue.getAcceptedBatch(batch.id);
  if (receipt) {
    if (receipt.id !== batch.id) throw Error('Central queue returned a different batch ID');
    await acknowledgeHandoff(storage, receipt, now);
    return { status: 'queued', id: batch.id };
  }

  let held = false;
  const { changed, state: updated } = await handleSnapshot(storage, current => {
    if (current.handoff?.id !== batch.id) return current;
    const attempts = current.handoffAttempts?.count ?? 0;
    if (!canHandOff(current, batch, availableSources)) {
      held = true;
      if (attempts) {
        return deferHandoff(current, batch, now, attempts < handoffMaxAttempts ? current.handoffAttempts : null);
      }
      const recycled = { ...current };
      delete recycled.handoff;
      return recycled;
    }
    const nextAt = current.handoffAttempts?.nextAt ?? 0;
    if (now < nextAt) return current;
    if (attempts >= handoffMaxAttempts) {
      return deferHandoff(current, batch, now);
    }
    return {
      ...current,
      handoffAttempts: { count: attempts + 1, nextAt: now + handoffRetryMs * 2 ** attempts },
    };
  });
  if (held) return { status: 'approval-held', id: batch.id };
  if (updated.deferredHandoffs?.[batch.id]) return { status: 'awaiting-reconciliation', id: batch.id };
  if (!changed) return { status: 'waiting', id: batch.id };
  // The adapter must be idempotent by the full batch identity, even after an
  // uncertain outcome. Transport failures leave the reserved batch untouched.
  const accepted = await queue.stageOnce(batch);
  if (!accepted) return { status: 'awaiting-receipt', id: batch.id };
  if (accepted.id !== batch.id) throw Error('Central queue returned a different batch ID');
  await acknowledgeHandoff(storage, accepted, now);
  return { status: 'queued', id: batch.id };
}

// The caller obtains this receipt from the existing central queue, after
// validation and draft preparation. Taking a batch does not mark it queued.
export async function acknowledgeHandoff(storage, receipt, now) {
  if (!receipt || !/^asset-intake-[a-f0-9]{32}$/.test(receipt.id) || !Array.isArray(receipt.materials)) {
    throw Error('Invalid central handoff receipt');
  }
  return handleSnapshot(storage, state => {
    // Reconstruct from the receipt, so later uploads cannot change the
    // membership of an already accepted batch during an interrupted run.
    if (!receipt.materials.length || receipt.id !== materialBatchId(receipt.materials)) {
      throw Error('Central handoff receipt membership mismatch');
    }
    const keys = receipt.materials.map(material => {
      const { sha256, target } = material;
      const key = materialKey(material);
      const item = Object.hasOwn(state.records, key) && state.records[key];
      if (!item || item.sha256 !== sha256 || item.target !== target ||
          (item.status === 'queued' && item.packageId !== receipt.id)) {
        throw Error('Central receipt does not match the stored material');
      }
      return key;
    });
    if (new Set(keys).size !== keys.length) throw Error('Duplicate material in central receipt');
    if (keys.every(key => state.records[key].status === 'queued')) return state;
    const active = state.handoff?.id === receipt.id;
    if (!active && !state.deferredHandoffs?.[receipt.id]) {
      throw Error('Central receipt does not match the reserved batch');
    }
    const accepted = keys.reduce((current, key) => current.records[key].status === 'queued'
      ? current
      : recordOutcome(current, key, { type: 'queued', packageId: receipt.id }, now), state);
    if (active) {
      delete accepted.handoff;
      delete accepted.handoffAttempts;
    } else {
      delete accepted.deferredHandoffs[receipt.id];
    }
    return accepted;
  });
}

export function githubCheckpointStorage(token, request = globalThis.fetch, imageOnly = false) {
  if (!token) throw Error('Checkpoint access unavailable');
  const repositoryName = imageOnly ? 'JGrunander/blomkampen' : privateRepository;
  const branchName = imageOnly ? 'material-intake-image-checkpoint' : checkpointBranch;
  const [owner, name] = repositoryName.split('/');
  const privateExpected = !imageOnly;
  function validateScope(bytes) {
    if (!imageOnly || bytes === null) return;
    const state = JSON.parse(bytes);
    // Never use the public checkpoint for private sources, even accidentally.
    const imagePath = p => typeof p === 'string' && p.startsWith('material-inbox/images/');
    const material = row => row.kind === 'images' && row.scope === 'shared' &&
      /^src\/assets\/bornholmslek\/bildbank\/spraklekar-[a-z0-9-]+\.webp$/.test(row.target);
    const batch = b => b && Array.isArray(b.materials) && b.materials.every(material);
    if (state.version !== 1 || Object.keys(state.checkpoints ?? {}).some(k => k !== 'images') ||
      Object.keys(state.sourceFailures ?? {}).some(k => k !== 'images') || Object.keys(state.archives ?? {}).length ||
      Object.values(state.records ?? {}).some(row => row.source !== 'images' || !imagePath(row.path) || !material(row)) ||
      Object.values(state.rejected ?? {}).some(row => row.source !== 'images' || !imagePath(row.path)) ||
      (state.handoff && !batch(state.handoff)) || Object.values(state.deferredHandoffs ?? {}).some(row => !batch(row.batch))) {
      throw Error('Image checkpoint cannot contain private or out-of-scope material');
    }
  }
  let verifiedHead;
  async function graphql(query, variables) {
    const result = await request('https://api.github.com/graphql', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    if (!result.ok) throw Error('Private checkpoint request failed: HTTP ' + result.status);
    const body = await result.json();
    if (body.errors?.length) throw Error('Private checkpoint request rejected; re-read before retry');
    if (body.data?.repository && body.data.repository.isPrivate !== privateExpected) {
      throw Error(imageOnly ? 'Image checkpoint repository must be public' : 'Checkpoint storage must remain private');
    }
    return body.data;
  }
  return {
    async read() {
      verifiedHead = undefined;
      const { repository } = await graphql(`query($owner:String!,$name:String!,$ref:String!) {
        repository(owner:$owner,name:$name) { isPrivate ref(qualifiedName:$ref) { target { oid } } }
      }`, { owner, name, ref: 'refs/heads/' + branchName });
      if (repository?.isPrivate !== privateExpected || !exactSha.test(repository.ref?.target?.oid)) {
        throw Error('Approved checkpoint branch does not exist');
      }
      const head = repository.ref.target.oid;
      const pinned = await graphql(`query($owner:String!,$name:String!,$file:String!) {
        repository(owner:$owner,name:$name) { isPrivate object(expression:$file) { ... on Blob { text isTruncated } } }
      }`, { owner, name, file: head + ':' + checkpointPath });
      if (pinned.repository?.isPrivate !== privateExpected || pinned.repository.object?.isTruncated) {
        throw Error('Could not read the complete private checkpoint');
      }
      const object = pinned.repository.object;
      if (object && typeof object.text !== 'string') throw Error('Checkpoint path is not a text blob');
      validateScope(object?.text ?? null);
      verifiedHead = head;
      return { head, bytes: object?.text ?? null };
    },
    async write(expectedHead, bytes) {
      if (!exactSha.test(expectedHead) || verifiedHead !== expectedHead) {
        throw Error('Read the verified private checkpoint before writing');
      }
      validateScope(bytes);
      verifiedHead = undefined;
      const { createCommitOnBranch } = await graphql(`mutation($input:CreateCommitOnBranchInput!) {
        createCommitOnBranch(input:$input) { commit { oid } }
      }`, { input: {
        branch: { repositoryNameWithOwner: repositoryName, branchName },
        expectedHeadOid: expectedHead,
        message: { headline: 'Record material intake checkpoint' },
        fileChanges: { additions: [{ path: checkpointPath, contents: Buffer.from(bytes).toString('base64') }] },
      } });
      return createCommitOnBranch?.commit?.oid;
    },
  };
}

