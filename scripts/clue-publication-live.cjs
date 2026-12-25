'use strict';
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const receiver = require('./clue-draft-receiver.cjs');
const live = require('./clue-draft-receiver-live.cjs');
const { REPOSITORY, publishClues } = require('./clue-publication.cjs');

// '/' plays every changed word; the shared page proves which clue bank it loads.
const CONFIGS = { '/': 'qa-impact.playwright.config.ts', '/dela/alla-ord': 'qa-published.playwright.config.ts' };
const root = path.resolve(__dirname, '..');
const ORIGIN = 'https://blomkampen.joakimgrunander.workers.dev';
const demand = (ok, message) => { if (!ok) throw Error(message); };
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

function enabled(env) {
  return env.GITHUB_REPOSITORY === REPOSITORY && env.GITHUB_REF === 'refs/heads/main' &&
    env.BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED === 'true' && env.BLOMKAMPEN_CLUE_RECEIVER_ENABLED === 'true';
}

// The browser runs trusted main code against the public game, without tokens.
function probe({ side, entries, routes }, { origin = ORIGIN, run = execFileSync } = {}) {
  const env = Object.fromEntries(['PATH', 'HOME', 'CI', 'LANG', 'RUNNER_TEMP', 'PLAYWRIGHT_BROWSERS_PATH', 'PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH']
    .filter(key => process.env[key] !== undefined).map(key => [key, process.env[key]]));
  for (const route of routes) {
    demand(CONFIGS[route], 'No production probe for ' + route);
    run('npx', ['--no-install', 'playwright', 'test', '--config=' + CONFIGS[route], '--retries=2', '--reporter=line'], {
      cwd: root, stdio: ['ignore', 'inherit', 'inherit'], timeout: 10 * 60 * 1000,
      env: { ...env, E2E_DEPLOYED_URL: origin, QA_IMPACT_SIDE: side, QA_IMPACT_PLAN: JSON.stringify({ scope: 'native-clues', entries }) },
    });
  }
}

function readTexts(language, main) {
  const review = JSON.parse(git(['show', main + ':' + receiver.reviewPath(language)]));
  const answers = new Map(live.readCatalog(root).map(entry => [entry.entryId, entry.acceptedAnswers[0]]));
  return new Map(review.map(row => [row.entryId, { hint: row.hint, vagueHint: row.vagueHint, answer: answers.get(row.entryId) }]));
}

async function recompute(manifest, request) {
  const { base, approvals, selection } = await live.inventory({ request, base: manifest.base });
  const rows = manifest.changes.map(change => selection.ready.find(row => row.id === change.id && row.blob === change.draft.blob && row.ref === change.draft.ref));
  demand(rows.every(Boolean), 'A clue in the package is no longer approved');
  return live.withWorktree(base, directory => {
    const { good, bad, files, mirrored } = live.prober({ directory, language: manifest.language, approvals }).isolate(rows);
    demand(!bad.length, 'A clue in the package no longer passes the content build');
    return receiver.buildPlan({ base, language: manifest.language, rows: good, files, mirrored });
  });
}

async function main(env = process.env) {
  if (!enabled(env)) { console.log(JSON.stringify({ state: 'disabled', wroteMain: false })); return { state: 'disabled', wroteMain: false }; }
  demand(env.GH_TOKEN && env.BLOMKAMPEN_PUBLICATION_TOKEN && Number(env.GITHUB_RUN_ID) > 0, 'Missing publication identity');
  const read = live.api(env.GH_TOKEN), write = live.api(env.BLOMKAMPEN_PUBLICATION_TOKEN);
  const readMain = async () => (await read('/git/ref/heads/main')).object.sha;
  const checkedOut = git(['rev-parse', 'HEAD']).trim();
  if (await readMain() !== checkedOut) { console.log(JSON.stringify({ state: 'main-moved', wroteMain: false })); return { state: 'main-moved', wroteMain: false }; }
  const result = await publishClues({
    read: route => read(route), write, readMain, probe, runId: Number(env.GITHUB_RUN_ID),
    readLive: async () => {
      const response = await fetch(ORIGIN + '/build-info.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      demand(response.ok, 'Live build-info unavailable');
      return (await response.json()).commit;
    },
    readBlob: async (commit, file) => {
      git(['fetch', '-q', '--no-tags', 'origin', commit]);
      return git(['show', commit + ':' + file]);
    },
    readTexts: (language, commit) => { git(['fetch', '-q', '--no-tags', 'origin', commit]); return readTexts(language, commit); },
    recompute: manifest => recompute(manifest, route => read(route)),
    markReady: async id => {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST', headers: { authorization: 'Bearer ' + env.BLOMKAMPEN_PUBLICATION_TOKEN, 'content-type': 'application/json' },
        body: JSON.stringify({ query: 'mutation($id:ID!){markPullRequestReadyForReview(input:{pullRequestId:$id}){pullRequest{isDraft}}}', variables: { id } }),
        signal: AbortSignal.timeout(20000),
      });
      const result = response.ok ? await response.json() : null;
      demand(result && !result.errors?.length && result.data?.markPullRequestReadyForReview?.pullRequest?.isDraft === false, 'Draft was not marked ready');
    },
    sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
  });
  console.log(JSON.stringify(result));
  return result;
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { CONFIGS, enabled, main, probe, readTexts, recompute };
