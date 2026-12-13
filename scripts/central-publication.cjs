'use strict';

const { readFile } = require('node:fs/promises');

const repository = 'JGrunander/blomkampen';
const journal = 731;
const queueComment = 7679677087;
const liveBuild = 'https://blomkampen.joakimgrunander.workers.dev/build-info.json';
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const surfaces = ['/','/dela/alla-ord'];

function demand(condition, message) {
  if (!condition) throw new Error(message);
}

function nextPackage(queue) {
  demand(queue.schemaVersion === 1 && Array.isArray(queue.packages), 'Invalid release queue');
  const packages = new Set(), content = new Set();
  for (const item of queue.packages) {
    demand(typeof item.id === 'string' && item.id && !packages.has(item.id), 'Duplicate or invalid package ID');
    demand(Number.isSafeInteger(item.pr) && item.pr > 0 && sha(item.head) && sha(item.base) &&
      typeof item.owner === 'string' && item.owner, 'Invalid package identity');
    demand(['awaiting_qa','queued','awaiting_live','published'].includes(item.state), 'Invalid release state');
    demand(Array.isArray(item.contentIds) && item.contentIds.length, 'Package needs stable content IDs');
    for (const id of item.contentIds) {
      demand(typeof id === 'string' && id && !content.has(id), 'Duplicate or invalid content ID');
      content.add(id);
    }
    packages.add(item.id);
    if (item.state === 'published') {
      demand(item.production?.pr === item.pr && item.production?.head === item.head &&
        sha(item.production?.merge) &&
        surfaces.every(route => item.production?.surfaces?.includes(route)), 'Publication receipt is incomplete');
    }
  }
  return queue.packages.find(item => item.state !== 'published');
}

function evaluate(queue, evidence) {
  const item = nextPackage(queue);
  if (!item) return { state: 'empty' };
  const result = { id: item.id, pr: item.pr, head: item.head, base: item.base };
  if (item.state !== 'queued') return { ...result, state: item.state };
  const { main, live, pr, checks, baseReport, candidateReport, receipt } = evidence;
  demand(main === item.base && live === main && pr.base?.sha === main &&
    pr.base?.ref === 'main' && pr.head?.sha === item.head && pr.number === item.pr &&
    pr.state === 'open' && !pr.draft && pr.mergeable === true, 'PR or deployed base changed, or mergeability is unverified');
  for (const name of ['validate-and-test','word-bank-qa','Workers Builds: blomkampen']) {
    const exact = checks.filter(check => check.name === name && check.head_sha === item.head);
    demand(exact.length === 1 && exact[0].conclusion === 'success', 'Missing exact successful check: ' + name);
  }
  demand(baseReport.id === item.evidence.regressionBaseArtifact && baseReport.workflow_run?.head_sha === main &&
    candidateReport.id === item.evidence.regressionCandidateArtifact && candidateReport.workflow_run?.head_sha === item.head &&
    !baseReport.expired && !candidateReport.expired && item.evidence.regressionFindings === 0,
    'Missing freshly verified base and candidate regression evidence');
  demand(receipt.id === item.evidence.receiptComment && receipt.issue_url.endsWith('/issues/'+item.pr) &&
    receipt.body.includes(item.head) && receipt.body.includes(main) &&
    surfaces.every(route => item.evidence.targetedSurfaces.includes(route)), 'Missing targeted QA receipt');
  return { ...result, state: 'qa-ready-dry-run', contentCount: item.contentIds.length, main, live };
}

async function run({ eventPath, repo, token }) {
  const event = JSON.parse(await readFile(eventPath, 'utf8'));
  demand(repo === repository && event.repository?.full_name === repository && token, 'Invalid Actions repository context');
  async function get(endpoint) {
    const response = await fetch('https://api.github.com/repos/'+repository+endpoint, {
      headers: { authorization: 'Bearer '+token, accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(20000),
    });
    demand(response.ok, 'GitHub read failed: '+endpoint+' ('+response.status+')');
    return response.json();
  }
  const note = await get('/issues/comments/'+queueComment);
  demand(note.issue_url.endsWith('/issues/'+journal), 'Queue note is outside the release journal');
  const manifest = note.body.match(/```json\n([\s\S]*?)\n```/);
  demand(manifest, 'Release journal has no manifest');
  const queue = JSON.parse(manifest[1]);
  const item = nextPackage(queue);
  if (!item || item.state !== 'queued') return evaluate(queue);
  const { evidence } = item;
  demand(Number.isSafeInteger(evidence.receiptComment) && Number.isSafeInteger(evidence.regressionBaseArtifact) &&
    Number.isSafeInteger(evidence.regressionCandidateArtifact), 'Invalid QA evidence references');
  const [main,pr,checks,baseReport,candidateReport,receipt,live] = await Promise.all([
    get('/git/ref/heads/main'),
    get('/pulls/'+item.pr),
    get('/commits/'+item.head+'/check-runs?per_page=100'),
    get('/actions/artifacts/'+evidence.regressionBaseArtifact),
    get('/actions/artifacts/'+evidence.regressionCandidateArtifact),
    get('/issues/comments/'+evidence.receiptComment),
    fetch(liveBuild, { signal: AbortSignal.timeout(20000), cache: 'no-store' }).then(response => {
      demand(response.ok, 'Cannot read Cloudflare production revision');
      return response.json();
    }),
  ]);
  demand(checks.total_count === checks.check_runs.length, 'Check inventory is incomplete');
  const result = evaluate(queue, {main:main.object.sha,pr,checks:checks.check_runs,baseReport,candidateReport,receipt,live:live.commit});
  const freshMain = await get('/git/ref/heads/main');
  demand(freshMain.object.sha === result.main, 'Main moved during the read-only trial');
  return result;
}

if (require.main === module) {
  run({eventPath:process.env.GITHUB_EVENT_PATH,repo:process.env.GITHUB_REPOSITORY,token:process.env.GH_TOKEN})
    .then(result => console.log(JSON.stringify({...result,wroteMain:false,changedQueue:false})))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { nextPackage, evaluate };
