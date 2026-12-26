'use strict';
const live = require('./clue-draft-receiver-live.cjs');
const { REPOSITORY } = require('./clue-publication.cjs');
const { LEDGER, publishContent } = require('./content-publication.cjs');

const ORIGIN = 'https://blomkampen.joakimgrunander.workers.dev';
const demand = (ok, message) => { if (!ok) throw Error(message); };
const enabled = env => env.GITHUB_REPOSITORY === REPOSITORY && env.GITHUB_REF === 'refs/heads/main' &&
  env.BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED === 'true';

async function main(env = process.env) {
  if (!enabled(env)) { console.log(JSON.stringify({ state: 'disabled', wroteMain: false })); return; }
  demand(env.GH_TOKEN && env.BLOMKAMPEN_PUBLICATION_TOKEN, 'Missing publication identity');
  const read = live.api(env.GH_TOKEN), write = live.api(env.BLOMKAMPEN_PUBLICATION_TOKEN);
  const result = await publishContent({
    read: route => read(route),
    // A conflict or an outdated head is an answer, not a crash: the package waits for its reviewer.
    write: (route, method, body, mayRefuse) => write(route, method, body).catch(error => {
      if (mayRefuse && /HTTP (409|422)/.test(error.message)) return null;
      throw error;
    }),
    readMain: async () => (await read('/git/ref/heads/main')).object.sha,
    readLive: async () => {
      const response = await live.request(ORIGIN + '/build-info.json?t=' + Date.now(), { cache: 'no-store' }, { timeout: 15000 });
      demand(response.ok, 'Live build-info unavailable');
      return (await response.json()).commit;
    },
    // Raw contents: the ledger may grow beyond the 1 MB that the ordinary answer includes.
    readLedger: async commit => {
      const file = await read('/contents/docs/content-review?ref=' + commit);
      const row = file.find(item => item.path === LEDGER);
      if (!row) return null;
      return JSON.parse(Buffer.from((await read('/git/blobs/' + row.sha)).content, 'base64').toString('utf8'));
    },
    sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
  });
  console.log(JSON.stringify(result));
  return result;
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { enabled, main };
