const {spawnSync} = require('node:child_process');
const {setTimeout: delay} = require('node:timers/promises');
const {parseArgs} = require('node:util');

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

function parseBrowserTests(args) {
  const {values, positionals: [expected, ...specs]} = parseArgs({
    args,
    allowPositionals: true,
    options: {grep:{type:'string'}, timeout:{type:'string'}},
  });
  const {grep, timeout} = values;
  if (!/^[0-9a-f]{40}$/u.test(expected ?? '') ||
      !specs.length || specs.some(spec => !/^e2e\/[\w-]+\.spec\.ts$/u.test(spec)) ||
      (grep !== undefined && !grep.trim()) ||
      (timeout !== undefined && (!/^[1-9]\d*$/u.test(timeout) || !Number.isSafeInteger(Number(timeout))))) {
    throw new Error('Usage: node scripts/verify-production.cjs <full SHA> e2e/<relevant spec>.spec.ts [...] [--grep <pattern>] [--timeout <ms>]');
  }
  return {
    expected,
    browserArgs: [
      ...specs,
      ...(grep === undefined ? [] : ['--grep', grep]),
      ...(timeout === undefined ? [] : ['--timeout', timeout]),
    ],
  };
}

async function checkAfter(expected, read, pause = delay) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    let current;
    try {
      current = await read();
    } catch (error) {
      if (attempt === 3) throw new Error('Could not confirm production SHA after browser tests', {cause: error});
      console.warn('Production metadata could not be read after browser tests. Retrying.');
      await pause(attempt * 2_000);
      continue;
    }
    if (current !== expected) throw new Error(`Production changed during the tests: ${expected} → ${current}`);
    return current;
  }
}

async function verify(args) {
  const {expected, browserArgs} = parseBrowserTests(args);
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
  const result = spawnSync(process.execPath, [cli, 'test', ...browserArgs], {
    stdio: 'inherit',
    env: {...process.env, E2E_DEPLOYED_URL: production},
  });

  const after = await checkAfter(expected, () => readCommit(production));
  console.log(`Production SHA after browser tests: ${after}`);
  if (result.error) throw result.error;
  return result.status === 0 ? 0 : 1;
}

if (require.main === module) {
  verify(process.argv.slice(2)).then(code => {
    process.exitCode = code;
  }).catch(error => {
    console.error(error.message);
    if (error.cause) console.error(error.cause.message);
    process.exitCode = 1;
  });
}

module.exports = {parseBrowserTests, checkAfter};
