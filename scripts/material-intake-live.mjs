import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { githubCheckpointStorage, persistIntake, runMaterialIntake } from './material-intake-checkpoint.mjs';
import { githubImageQueue } from './material-image-handoff.mjs';
import { githubAudioQueue } from './material-audio-handoff.mjs';

const repository = 'JGrunander/blomkampen';
const approvalPath = 'docs/content-review/material-intake-approvals.json';
const sha = /^[a-f0-9]{40}$/;
const safePrefix = /^[A-Za-z0-9_.-]+$/;
const git = (directory, args) => execFileSync('git', args, {
  cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
}).trim();
function readApprovals(directory, head) {
  // Read only the pinned Git object, never execute a script from the source.
  const path = head + ':' + approvalPath;
  if (!git(directory, ['ls-tree', head, '--', approvalPath])) return { version: 1, approvals: [], archives: [] };
  const manifest = JSON.parse(git(directory, ['show', path]));
  if (manifest.version !== 1 || !Array.isArray(manifest.approvals) || !Array.isArray(manifest.archives)) {
    throw Error('Invalid pinned source approval manifest');
  }
  return manifest;
}

export function sourceSnapshot(directory, source) {
  const head = git(directory, ['rev-parse', 'HEAD']);
  if (!sha.test(head)) throw Error('Source head could not be pinned');
  const { approvals, archives } = readApprovals(directory, head);
  // All historical top-level paths are considered in the private source,
  // including previous ZIP names. Do not limit intake to the latest push.
  const roots = source === 'images' ? ['material-inbox/images'] :
    [...new Set(git(directory, ['log', '--first-parent', '--format=', '--name-only', head])
      .split('\n').filter(Boolean).map(path => path.split('/')[0])
      .filter(root => safePrefix.test(root) && root !== '.' && root !== '..' && root !== 'docs'))];
  return { source, directory, head, prefixes: roots.length ? roots : ['material-inbox'], approvals, archives: source === 'images' ? [] : archives };
}

export function summarize(state, now) {
  const status = {};
  for (const { status: key, approvalHeld } of Object.values(state.records)) {
    const name = approvalHeld ? 'approval-held' : key;
    status[name] = (status[name] ?? 0) + 1;
  }
  return {
    records: status,
    ready: Object.values(state.records).filter(row => row.status === 'pending' && !row.approvalHeld &&
      !state.sourceFailures?.[row.source] && row.readyAt <= now).length,
    unmapped: Object.keys(state.rejected).length,
    archivesAwaitingMapping: Object.values(state.archives ?? {}).filter(row => !row.plan).length,
    failedSources: Object.keys(state.sourceFailures ?? {}),
  };
}

// A source scan records material but never calls it delivered. The central PR
// handoff and private playback deployment are separate proof gates.
export async function scan({ storage, sources, now = Date.now() }) {
  const { state, changed } = await persistIntake(storage, sources, now);
  return { checkpointWritten: changed, ...summarize(state, now) };
}

async function main() {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (process.env.GITHUB_REPOSITORY !== repository || event.repository?.full_name !== repository ||
      process.env.GITHUB_REF !== 'refs/heads/main') throw Error('Run only in the trusted main workflow');
  const lane = process.env.MATERIAL_INTAKE_LANE;
  if (!['images','private-audio'].includes(lane)) throw Error('Select exactly one intake lane');
  const images = resolve(process.env.GITHUB_WORKSPACE, 'game');
  const audio = resolve(process.env.GITHUB_WORKSPACE, 'private-audio');
  const imageOnly = lane === 'images';
  const directory = imageOnly ? images : audio;
  const checkpointToken = imageOnly ? process.env.GITHUB_TOKEN : process.env.BLOMKAMPEN_CHECKPOINT_TOKEN;
  if (!checkpointToken) throw Error('Missing scoped checkpoint access');
  if (!existsSync(join(directory, '.git'))) throw Error('Required source checkout missing');
  const storage = githubCheckpointStorage(checkpointToken, globalThis.fetch, imageOnly);
  const source = sourceSnapshot(directory, lane);
  const result = await scan({ storage, sources: [source] });
  console.log(JSON.stringify(result));
  if (result.failedSources.length) process.exitCode = 1;
  if (imageOnly && process.env.BLOMKAMPEN_PUBLICATION_TOKEN && !result.failedSources.includes('images')) {
    const queue = githubImageQueue({token:process.env.BLOMKAMPEN_PUBLICATION_TOKEN,source,storage});
    const handoff = await runMaterialIntake({storage,queue,sources:[source],now:Date.now()});
    console.log(JSON.stringify({imageHandoff:handoff.status}));
  } else if (lane === 'private-audio' && process.env.BLOMKAMPEN_PUBLICATION_TOKEN &&
      !result.failedSources.includes('private-audio')) {
    const queue = githubAudioQueue({token:process.env.BLOMKAMPEN_PUBLICATION_TOKEN,source,storage});
    const handoff = await runMaterialIntake({storage,queue,sources:[source],now:Date.now()});
    console.log(JSON.stringify({audioHandoff:handoff.status}));
  } else if (imageOnly) console.log(JSON.stringify({imageHandoff:'not-enabled-or-source-unavailable'}));
  else console.log(JSON.stringify({audioHandoff:'not-enabled-or-source-unavailable'}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(() => { console.error('Material scan failed; private checkpoint unchanged or must be re-read before retry. Check source access and manifest format.'); process.exitCode = 1; });
}


