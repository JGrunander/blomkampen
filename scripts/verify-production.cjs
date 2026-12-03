const {spawnSync} = require('node:child_process');
const {setTimeout: delay} = require('node:timers/promises');

const production = 'https://blomkampen.joakimgrunander.workers.dev';
const publishDelayMs = 10 * 60_000;
const intervalMs = 30_000;

async function readCommit(origin) {
  const url = new URL('/build-info.json', origin);
  url.searchParams.set('check', String(Date.now()));
  const response = await fetch(url, {cache: 'no-store', signal: AbortSignal.timeout(8_000)});
  if (!response.ok) throw new Error(`build-info.json returned HTTP ${response.status}`);
  const info = await response.json();
  if (typeof info.commit !== 'string' || !/^[0-9a-f]{40}$/u.test(info.commit)) {
    throw new Error('Production metadata has no full commit SHA');
  }
  return info.commit;
}

async function verify([expected, ...specs]) {
  if (!/^[0-9a-f]{40}$/u.test(expected ?? '') ||
      !specs.length || specs.some(spec => !/^e2e\/[\w-]+\.spec\.ts$/u.test(spec))) {
    throw new Error('Usage: node scripts/verify-production.cjs <full SHA> e2e/<relevant spec>.spec.ts [...]');
  }

  const deadline = Date.now() + publishDelayMs;
  for (;;) {
    let current;
    try {
      current = await readCommit(production);
    } catch (error) {
      console.log(error.message);
    }
    if (current === expected) break;
    console.log(`Waiting for ${expected}. Observed ${current ?? 'no confirmed SHA'}.`);
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      console.error('Production verification pending. Resume this SHA on the next pass.');
      return 2;
    }
    await delay(Math.min(intervalMs, remaining));
  }

  console.log(`Production SHA before browser tests: ${expected}`);
  const cli = require.resolve('@playwright/test/cli');
  const result = spawnSync(process.execPath, [cli, 'test', ...specs], {
    stdio: 'inherit',
    env: {...process.env, E2E_DEPLOYED_URL: production},
  });

  const after = await readCommit(production);
  if (after !== expected) throw new Error(`Production changed during the tests: ${expected} → ${after}`);
  console.log(`Production SHA after browser tests: ${after}`);
  if (result.error) throw result.error;
  return result.status === 0 ? 0 : 1;
}

verify(process.argv.slice(2)).then(code => {
  process.exitCode = code;
}).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
