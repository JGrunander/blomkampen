'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const policy = require('./ui-text-policy.cjs');
const {assertBoundTextDelta} = require('./ui-text-probe.cjs');

const fixtureCoauthor = 'Co-authored-by: copilot-swe-agent[bot] <198982749+Copilot@users.noreply.github.com>';

const initial = fs.readFileSync(
  path.join(__dirname, '../src/content/shareCategoryCopy.json'),
  'utf8',
);
const base = policy.parseTextData(initial, 'trusted base fixture');

function packageText(changes) {
  const texts = structuredClone(base.texts);
  for (const [key, values] of Object.entries(changes)) {
    Object.assign(texts[key], values);
  }
  return `${JSON.stringify({schemaVersion: 1, texts}, null, 2)}\n`;
}

function differentText(current, fixture) {
  return current === fixture ? `${fixture} alternate` : fixture;
}

const textPackageA = packageText({
  difficultyChangeLabel: {
    sv: differentText(base.texts.difficultyChangeLabel.sv, 'Allow difficulty changes'),
    en: differentText(base.texts.difficultyChangeLabel.en, 'Player may change difficulty'),
  },
  difficultyHelp: {
    sv: differentText(base.texts.difficultyHelp.sv, 'Difficulty controls stay in the shared link and QR code.'),
    en: differentText(base.texts.difficultyHelp.en, 'Difficulty controls stay in the shared link and QR code.'),
  },
});
const textPackageB = packageText({
  difficultyHelp: {
    sv: differentText(base.texts.difficultyHelp.sv, 'Player can change difficulty.'),
    en: differentText(base.texts.difficultyHelp.en, 'Player can change difficulty.'),
  },
});

function packageWithLabel(value) {
  const data = JSON.parse(textPackageA);
  data.texts.difficultyChangeLabel.sv = value;
  return `${JSON.stringify(data, null, 2)}\n`;
}

test('binds base and candidate probe values to the exact changed text pair', () => {
  const changes = [{
    key: 'difficultyHelp',
    language: 'sv',
    before: 'Gammal synlig text',
    after: 'Ny synlig text',
  }];
  assert.doesNotThrow(() => assertBoundTextDelta(
    changes, 'difficultyHelp', 'sv', 'Gammal synlig text', 'Ny synlig text', 'base',
  ));
  assert.doesNotThrow(() => assertBoundTextDelta(
    changes, 'difficultyHelp', 'sv', 'Gammal synlig text', 'Ny synlig text', 'candidate',
  ));
  assert.throws(() => assertBoundTextDelta(
    [], 'difficultyHelp', 'sv', 'Gammal synlig text', 'Ny synlig text', 'base',
  ), /unbound base text delta/);
  assert.throws(() => assertBoundTextDelta(
    [{...changes[0], after: 'Different text'}],
    'difficultyHelp', 'sv', 'Gammal synlig text', 'Ny synlig text', 'candidate',
  ), /unbound candidate text delta/);
  assert.throws(() => assertBoundTextDelta(
    changes, 'difficultyHelp', 'sv', 'Samma text', 'Samma text', 'candidate',
  ), /unbound candidate text delta/);
});
const missingKey = structuredClone(base);
delete missingKey.texts.difficultyHelp;
const missingKeyText = `${JSON.stringify(missingKey, null, 2)}\n`;

test('accepts two distinct text-only packages with the same unchanged policy', () => {
  const packageA = policy.validateDataDiff([
    {path: policy.DATA_PATH, status: 'modified', before: initial, after: textPackageA},
  ]);
  const packageB = policy.validateDataDiff([
    {path: policy.DATA_PATH, status: 'modified', before: initial, after: textPackageB},
  ]);
  assert.deepEqual(packageA.map(item => item.key), [
    'difficultyChangeLabel',
    'difficultyChangeLabel',
    'difficultyHelp',
    'difficultyHelp',
  ]);
  assert.deepEqual(packageB.map(item => item.key), ['difficultyHelp', 'difficultyHelp']);
  assert.ok(packageA.every(item => item.before !== item.after));
  assert.notDeepEqual(packageA, packageB);
});

test('preserves the bootstrap strings and keeps their component bindings', () => {
  const bootstrapSha = '926a941c5dca7e6db64e20cd5622f6227baf073b';
  const bootstrapData = JSON.parse(require('node:child_process').execFileSync(
    'git',
    ['show', `${bootstrapSha}:src/content/shareCategoryCopy.json`],
    {cwd: path.resolve(__dirname, '..'), encoding: 'utf8'},
  ));
  const mainComponent = require('node:child_process').execFileSync(
    'git',
    ['show', `${bootstrapSha}:src/components/ShareCategories.tsx`],
    {cwd: path.resolve(__dirname, '..'), encoding: 'utf8'},
  );
  const expectedBootstrapText = {
    difficultyChangeLabel: {
      sv: 'Låt spelaren öppna svårighetsinställningarna',
      en: 'Let the player open difficulty settings',
    },
    difficultyHelp: {
      sv: 'Övning, språk och de här inställningarna följer med i både länken och QR-koden.',
      en: 'The exercise, languages and these settings are included in both the link and QR code.',
    },
  };
  assert.deepEqual(bootstrapData.texts, expectedBootstrapText);
  for (const [key, texts] of Object.entries(expectedBootstrapText)) {
    for (const language of Object.keys(texts)) {
      assert.ok(mainComponent.includes(
        `shareCategoryCopy.texts.${key}.${language}`,
      ), `${key}.${language} should remain wired in the main component`);
    }
  }
});

test('runs the trusted workflow only for the classifier’s text-package output', () => {
  const workflow = fs.readFileSync(
    path.join(__dirname, '../.github/workflows/ui-text-policy.yml'),
    'utf8',
  );
  const lines = workflow.split('\n');
  const extractBlock = (start, parentIndent) => {
    const body = [];
    for (let index = start + 1; index < lines.length; index += 1) {
      const line = lines[index];
      if (!line.trim()) {
        body.push(line);
        continue;
      }
      const indent = line.match(/^ */u)[0].length;
      if (indent <= parentIndent) break;
      body.push(line);
    }
    return body;
  };
  const parseMap = (block, childIndent) => {
    const result = {};
    for (const line of block) {
      if (!line.trim()) continue;
      const match = line.match(new RegExp(`^ {${childIndent}}([\\w-]+):\\s*(.*?)\\s*$`, 'u'));
      assert.ok(match, `expected a scalar map entry at indentation ${childIndent}: ${line}`);
      assert.equal(match[1] in result, false, `duplicate map key ${match[1]}`);
      result[match[1]] = match[2].replace(/^(['"])(.*)\1$/u, '$2');
    }
    return result;
  };
  const matchesAtIndent = pattern => lines
    .map((line, index) => ({line, index}))
    .filter(({line}) => pattern.test(line));
  const permissionHeaders = matchesAtIndent(/^ {0,4}permissions:\s*$/u);
  assert.equal(permissionHeaders.length, 2, 'expected only workflow- and job-level permissions maps');
  const permissionMaps = permissionHeaders.map(({line, index}) => {
    const indent = line.match(/^ */u)[0].length;
    return parseMap(extractBlock(index, indent), indent + 2);
  });
  assert.deepEqual(permissionMaps, [
    {contents: 'read', 'pull-requests': 'read', 'id-token': 'none'},
    {contents: 'read', 'pull-requests': 'read', 'id-token': 'none'},
  ]);
  assert.equal(matchesAtIndent(/^ {0,4}permissions:/u).length, 2,
    'permission declarations must use exact mappings, not write-all/read-all');

  const steps = [];
  for (let index = 0; index < lines.length; index += 1) {
    const name = lines[index].match(/^      - name: (.+)$/u)?.[1];
    if (!name) continue;
    let end = index + 1;
    while (end < lines.length && !/^      - /u.test(lines[end])) end += 1;
    steps.push({name, body: lines.slice(index + 1, end)});
  }
  const step = name => {
    const found = steps.filter(item => item.name === name);
    assert.equal(found.length, 1, `expected one step named ${name}`);
    return found[0].body;
  };
  const checkout = step('Check out trusted main').join('\n');
  assert.match(checkout, /^        uses: actions\/checkout@11bd71901bbe5b1630ceea73d27597364c9af683$/mu);
  const checkoutWith = checkout.match(/^        with:\n((?:^          .+\n?)+)/mu)?.[1];
  assert.ok(checkoutWith, 'checkout step must have an explicit with map');
  assert.deepEqual(parseMap(checkoutWith.split('\n'), 10), {
    ref: 'refs/heads/main',
    'fetch-depth': '0',
    'persist-credentials': 'false',
  });
  assert.equal((checkout.match(/^\s+ref:/gmu) || []).length, 1);
  assert.equal((checkout.match(/^\s+persist-credentials:/gmu) || []).length, 1);

  const tokenExpression = /\$\{\{\s*github\.token\s*\}\}/gu;
  const verificationSteps = [
    'Verify trusted dispatch and exact PR refs',
    'Reconfirm exact PR identity and refs after checks',
  ];
  for (const name of verificationSteps) {
    const body = step(name);
    const text = body.join('\n');
    assert.equal((text.match(tokenExpression) || []).length, 1, `${name} must bind github.token once`);
    const envIndex = body.findIndex(line => /^        env:$/u.test(line));
    assert.notEqual(envIndex, -1, `${name} must have a step-level env map`);
    const envLines = [];
    for (let index = envIndex + 1; index < body.length && /^          /u.test(body[index]); index += 1) {
      envLines.push(body[index]);
    }
    const envValues = parseMap(envLines, 10);
    assert.equal(Object.values(envValues).filter(value =>
      /^\$\{\{\s*github\.token\s*\}\}$/u.test(value)).length, 1,
    `${name} must bind github.token in its env map without constraining the variable name`);
    assert.ok(text.includes('--verify-dispatch'), `${name} must run dispatch verification`);
  }
  for (const item of steps.filter(candidate => !verificationSteps.includes(candidate.name))) {
    assert.doesNotMatch(item.body.join('\n'), tokenExpression,
      `github.token must not be used by ${item.name}`);
  }
  assert.equal((workflow.match(tokenExpression) || []).length, 2);
  const verifier = step('Verify trusted dispatch and exact PR refs').join('\n');
  assert.equal((verifier.match(/env -u UI_TEXT_API_TOKEN git fetch/gu) || []).length, 2);

  assert.match(workflow, /workflow_dispatch:/u);
  assert.doesNotMatch(workflow, /^\s*pull_request(?:_target)?:/mu);
  assert.match(workflow, /if: github\.ref == 'refs\/heads\/main'/u);
  assert.match(workflow, /GITHUB_WORKFLOW_REF.*refs\/heads\/main/u);
  assert.match(workflow, /--verify-dispatch/u);
  assert.match(workflow, /refs\/pull\/\$PR_NUMBER\/head/u);
  assert.match(workflow, /test "\$GITHUB_SHA" = "\$BASE_SHA"/u);
  assert.match(workflow, /echo "classification=\$classification" >> "\$GITHUB_OUTPUT"/u);
  assert.match(workflow, /if: steps\.classify\.outputs\.classification == 'text-package'/u);
  assert.match(workflow, /if: steps\.classify\.outputs\.classification == 'not-text-package'/u);
  assert.match(workflow, /This advisory result is not a PR check or approval/u);
  assert.match(workflow, /Reconfirm exact PR identity and refs after checks/u);
  assert.match(workflow, /if: always\(\)/u);
  assert.equal((workflow.match(/--verify-dispatch/gu) || []).length, 2);
  assert.doesNotMatch(workflow, /^\s*["']?GITHUB_[\w]+["']?\s*:/mu);
  assert.doesNotMatch(workflow, /^\s*env:\s*\{/mu);
  assert.match(workflow, /run: GITHUB_EVENT_PATH="\$RUNNER_TEMP\/verified-pr-event\.json" node scripts\/ui-text-probe\.cjs/u);
  assert.doesNotMatch(workflow, /(?:contents|pull-requests|checks|actions):\s*write/u);
  assert.doesNotMatch(workflow, /(?:contents|pull-requests|checks|actions):\s*\*/u);
  assert.doesNotMatch(workflow, /id-token:\s*write/u);
  assert.match(workflow, /id-token:\s*none/u);
  assert.equal((workflow.match(/actions\/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020/gu) || []).length, 1);
  assert.doesNotMatch(workflow, /actions\/setup-node@(?:v\d|[^0-9])/u);
  assert.doesNotMatch(workflow, /^\s*(?!env -u)git fetch --no-tags origin/mu);
  assert.doesNotMatch(workflow, /\$\{\{\s*secrets\./u);
});

test('removes the dispatch API token from every git environment', () => {
  const env = {
    UI_TEXT_API_TOKEN: 'test-token-not-a-credential',
    GH_TOKEN: 'other-sensitive-value',
    PATH: process.env.PATH,
  };
  const gitEnv = policy.dispatchGitEnv(env);
  assert.equal('UI_TEXT_API_TOKEN' in gitEnv, false);
  assert.equal(gitEnv.GH_TOKEN, 'other-sensitive-value');
});

test('requires a scoped API token and never exposes it in fetch failures', async () => {
  const previousToken = process.env.UI_TEXT_API_TOKEN;
  const previousFetch = global.fetch;
  const token = 'test-token-not-a-credential';
  const args = ['.', '42', 'a'.repeat(40), 'b'.repeat(40), 'JGrunander/blomkampen'];
  let request;
  try {
    delete process.env.UI_TEXT_API_TOKEN;
    await assert.rejects(policy.createDispatchEvent(...args), /missing dispatch API token/u);
    process.env.UI_TEXT_API_TOKEN = token;
    global.fetch = async (url, options) => {
      request = {url, authorization: options.headers.Authorization, redirect: options.redirect};
      throw new Error(token);
    };
    await assert.rejects(policy.createDispatchEvent(...args), error =>
      error.message === 'could not verify dispatch PR' && !error.message.includes(token));
    assert.deepEqual(request, {
      url: 'https://api.github.com/repos/JGrunander/blomkampen/pulls/42',
      authorization: `Bearer ${token}`,
      redirect: 'error',
    });
    global.fetch = async () => ({ok: false, status: 401});
    await assert.rejects(policy.createDispatchEvent(...args), /could not verify dispatch PR \(HTTP 401\)/u);
  } finally {
    global.fetch = previousFetch;
    if (previousToken === undefined) delete process.env.UI_TEXT_API_TOKEN;
    else process.env.UI_TEXT_API_TOKEN = previousToken;
  }
});

test('completes createDispatchEvent, rejects invalid PR metadata and refs, and keeps token from git child', async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-text-dispatch-full-'));
  const remote = path.join(temp, 'remote.git');
  const work = path.join(temp, 'work');
  const git = (...args) => execFileSync('git', args, {
    cwd: work,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  fs.mkdirSync(work);
  execFileSync('git', ['init', '--bare', '--quiet', remote], {stdio: 'ignore'});
  git('init', '--quiet');
  git('config', 'user.name', 'Dispatch test');
  git('config', 'user.email', 'dispatch-test@example.invalid');
  fs.writeFileSync(path.join(work, 'base.txt'), 'base\n');
  git('add', 'base.txt');
  git('commit', '--quiet', '-m', 'base', '-m', fixtureCoauthor);
  const base = git('rev-parse', 'HEAD').trim();
  git('branch', '-M', 'main');
  git('remote', 'add', 'origin', remote);
  git('push', '--quiet', 'origin', `HEAD:refs/heads/main`);
  fs.writeFileSync(path.join(work, 'head.txt'), 'head\n');
  git('add', 'head.txt');
  git('commit', '--quiet', '-m', 'head', '-m', fixtureCoauthor);
  const head = git('rev-parse', 'HEAD').trim();
  git('push', '--quiet', 'origin', `HEAD:refs/pull/42/head`);
  fs.writeFileSync(path.join(work, 'stale.txt'), 'stale\n');
  git('add', 'stale.txt');
  git('commit', '--quiet', '-m', 'stale expected SHA fixture', '-m', fixtureCoauthor);
  const stale = git('rev-parse', 'HEAD').trim();
  assert.notEqual(stale, base);
  assert.notEqual(stale, head);
  const recordFile = path.join(temp, 'git-child-env.jsonl');
  const wrapperDirectory = path.join(temp, 'bin');
  fs.mkdirSync(wrapperDirectory);
  const realGit = execFileSync('which', ['git'], {encoding: 'utf8'}).trim();
  const fixedLiveRefs = execFileSync(realGit, [
    'ls-remote', remote, 'refs/heads/main', 'refs/pull/42/head',
  ], {encoding: 'utf8'});
  fs.writeFileSync(path.join(wrapperDirectory, 'git'), `#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const {spawnSync} = require('node:child_process');
fs.appendFileSync(process.env.UI_TEXT_TEST_GIT_RECORD,
  JSON.stringify({hasDispatchToken: Object.hasOwn(process.env, 'UI_TEXT_API_TOKEN'),
    args: process.argv.slice(2)}) + '\\n');
const result = spawnSync(${JSON.stringify(realGit)}, process.argv.slice(2),
  {stdio: 'inherit', env: process.env});
process.exit(result.status === null ? 1 : result.status);
`);
  fs.chmodSync(path.join(wrapperDirectory, 'git'), 0o755);
  const previousToken = process.env.UI_TEXT_API_TOKEN;
  const previousPath = process.env.PATH;
  const previousRecord = process.env.UI_TEXT_TEST_GIT_RECORD;
  const previousFetch = global.fetch;
  process.env.UI_TEXT_API_TOKEN = 'test-token-not-a-credential';
  process.env.PATH = `${wrapperDirectory}${path.delimiter}${previousPath}`;
  process.env.UI_TEXT_TEST_GIT_RECORD = recordFile;
  const validPull = (pullBase = base, pullHead = head) => ({
    number: 42,
    state: 'open',
    merged_at: null,
    base: {ref: 'main', sha: pullBase, repo: {full_name: 'JGrunander/blomkampen'}},
    head: {sha: pullHead, repo: {full_name: 'JGrunander/blomkampen'}},
  });
  global.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => validPull(),
  });
  try {
    const event = await policy.createDispatchEvent(
      work, '42', base, head, 'JGrunander/blomkampen',
    );
    assert.equal(event.pull_request.number, 42);
    let childEntries = fs.readFileSync(recordFile, 'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(childEntries.length, 1);
    assert.equal(childEntries[0].hasDispatchToken, false,
      'the actual git child process must not inherit UI_TEXT_API_TOKEN');
    assert.deepEqual(childEntries[0].args.slice(0, 1), ['ls-remote']);

    fs.writeFileSync(recordFile, '');
    global.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({...validPull(), state: 'closed'}),
    });
    await assert.rejects(
      policy.createDispatchEvent(work, '42', base, head, 'JGrunander/blomkampen'),
      /exact open same-repository PR/u,
    );
    assert.equal(fs.readFileSync(recordFile, 'utf8'), '',
      'invalid PR metadata must be rejected before starting git');

    global.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => validPull(stale, head),
    });
    await assert.rejects(
      policy.createDispatchEvent(work, '42', stale, head, 'JGrunander/blomkampen'),
      /dispatch PR refs changed/u,
    );
    childEntries = fs.readFileSync(recordFile, 'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(childEntries.length, 1);
    assert.equal(childEntries[0].hasDispatchToken, false);
    assert.equal(execFileSync(realGit, [
      'ls-remote', remote, 'refs/heads/main', 'refs/pull/42/head',
    ], {encoding: 'utf8'}), fixedLiveRefs);

    fs.writeFileSync(recordFile, '');
    global.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => validPull(base, stale),
    });
    await assert.rejects(
      policy.createDispatchEvent(work, '42', base, stale, 'JGrunander/blomkampen'),
      /dispatch PR refs changed/u,
    );
    childEntries = fs.readFileSync(recordFile, 'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(childEntries.length, 1);
    assert.equal(childEntries[0].hasDispatchToken, false);
    assert.equal(execFileSync(realGit, [
      'ls-remote', remote, 'refs/heads/main', 'refs/pull/42/head',
    ], {encoding: 'utf8'}), fixedLiveRefs);
  } finally {
    global.fetch = previousFetch;
    if (previousToken === undefined) delete process.env.UI_TEXT_API_TOKEN;
    else process.env.UI_TEXT_API_TOKEN = previousToken;
    if (previousPath === undefined) delete process.env.PATH;
    else process.env.PATH = previousPath;
    if (previousRecord === undefined) delete process.env.UI_TEXT_TEST_GIT_RECORD;
    else process.env.UI_TEXT_TEST_GIT_RECORD = previousRecord;
    fs.rmSync(temp, {recursive: true, force: true});
  }
});

test('accepts dispatch metadata only for the exact open same-repository main PR', () => {
  const expected = {
    number: 42,
    repository: 'JGrunander/blomkampen',
    base: 'a'.repeat(40),
    head: 'b'.repeat(40),
  };
  const pull = {
    number: expected.number,
    state: 'open',
    merged_at: null,
    base: {
      ref: 'main',
      sha: expected.base,
      repo: {full_name: expected.repository},
    },
    head: {
      sha: expected.head,
      repo: {full_name: expected.repository},
    },
  };
  assert.deepEqual(policy.validateDispatchPull(pull, expected), {
    number: expected.number,
    base: {ref: 'main', sha: expected.base, repo: {full_name: expected.repository}},
    head: {sha: expected.head, repo: {full_name: expected.repository}},
  });
  for (const invalid of [
    {...pull, state: 'closed'},
    {...pull, number: 43},
    {...pull, base: {...pull.base, ref: 'other'}},
    {...pull, base: {...pull.base, sha: 'c'.repeat(40)}},
    {...pull, head: {...pull.head, sha: 'c'.repeat(40)}},
    {...pull, head: {...pull.head, repo: {full_name: 'attacker/fork'}}},
  ]) {
    assert.throws(() => policy.validateDispatchPull(invalid, expected));
  }
});

test('rejects invalid PR metadata and manipulated live dispatch refs', () => {
  const expected = {
    number: 42,
    repository: 'JGrunander/blomkampen',
    base: 'a'.repeat(40),
    head: 'b'.repeat(40),
  };
  const pull = {
    number: expected.number,
    state: 'open',
    merged_at: null,
    base: {
      ref: 'main',
      sha: expected.base,
      repo: {full_name: expected.repository},
    },
    head: {
      sha: expected.head,
      repo: {full_name: expected.repository},
    },
  };
  for (const invalid of [
    {...pull, state: 'closed'},
    {...pull, merged_at: '2026-12-23T00:00:00Z'},
    {...pull, number: 43},
    {...pull, base: {...pull.base, ref: 'other'}},
    {...pull, base: {...pull.base, sha: 'c'.repeat(40)}},
    {...pull, base: {...pull.base, repo: {full_name: 'attacker/fork'}}},
    {...pull, head: {...pull.head, sha: 'c'.repeat(40)}},
    {...pull, head: {...pull.head, repo: {full_name: 'attacker/fork'}}},
  ]) {
    assert.throws(() => policy.validateDispatchPull(invalid, expected));
  }
  assert.throws(() => policy.validateDispatchPull(pull, {...expected, base: 'bad-sha'}));
  assert.throws(() => policy.validateDispatchPull(pull, {...expected, head: 'bad-sha'}));

  const validRefs =
    `${expected.base}\trefs/heads/main\n${expected.head}\trefs/pull/42/head\n`;
  assert.doesNotThrow(() => policy.validateDispatchRefs(
    validRefs, expected.number, expected.base, expected.head,
  ));
  for (const manipulated of [
    `${'c'.repeat(40)}\trefs/heads/main\n${expected.head}\trefs/pull/42/head\n`,
    `${expected.base}\trefs/heads/main\n${'c'.repeat(40)}\trefs/pull/42/head\n`,
    `${expected.head}\trefs/pull/42/head\n`,
    `${expected.base}\trefs/heads/main\n`,
    `${expected.base}\trefs/heads/main\n${expected.head}\trefs/pull/43/head\n`,
    `${expected.base}\trefs/heads/main\n${expected.head}\trefs/pull/42/head\n${expected.head}\trefs/pull/42/head\n`,
    'malformed ref output\n',
  ]) {
    assert.throws(() => policy.validateDispatchRefs(
      manipulated, expected.number, expected.base, expected.head,
    ));
  }
  assert.throws(() => policy.validateDispatchRefs(
    validRefs, 0, expected.base, expected.head,
  ));
});

for (const [label, invalid] of [
  ['empty text', packageWithLabel('')],
  ['URL', packageWithLabel('https://example.com')],
  ['email address', packageWithLabel('help@example.com')],
  ['domain address', packageWithLabel('visit example.com now')],
  ['password prompt', packageWithLabel('Ange ditt lösenord')],
  ['password word', packageWithLabel('Password required')],
  ['secret prompt', packageWithLabel('Write the secret here')],
  ['token prompt', packageWithLabel('Enter your access token')],
  ['markup', packageWithLabel('<script>alert(1)</script>')],
  ['code braces', packageWithLabel('{window.location}')],
  ['script expression', packageWithLabel('alert(1)')],
  ['style assignment', packageWithLabel('style=color')],
  ['option assignment', packageWithLabel('option=value')],
  ['control characters', packageWithLabel('New\ntext')],
  ['oversized text', packageWithLabel('x'.repeat(241))],
  ['unknown key', (() => {
    const data = JSON.parse(textPackageA);
    data.texts.script = {sv: 'x', en: 'x'};
    return `${JSON.stringify(data, null, 2)}\n`;
  })()],
  ['removed key', missingKeyText],
  ['wrong language key', (() => {
    const data = JSON.parse(initial);
    delete data.texts.difficultyChangeLabel.sv;
    data.texts.difficultyChangeLabel.fr = 'Texte';
    return `${JSON.stringify(data, null, 2)}\n`;
  })()],
  ['unsupported schema', (() => {
    const data = JSON.parse(textPackageA);
    data.schemaVersion = 2;
    return `${JSON.stringify(data, null, 2)}\n`;
  })()],
  ['duplicate key', textPackageA.replace('"difficultyChangeLabel": {', '"difficultyChangeLabel": {"sv":"dup","en":"dup"},\n    "difficultyChangeLabel": {')],
  ['non-canonical JSON', textPackageA.replaceAll('  ', ' ')],
  ['invalid JSON', textPackageA.slice(0, -2)],
]) {
  test(`rejects ${label}`, () => {
    assert.throws(() => policy.parseTextData(invalid));
  });
}

test('rejects invalid UTF-8, invalid Unicode and files over the fixed size limit', () => {
  assert.throws(() => policy.parseTextData('{"x":"\ufffd"}'));
  assert.throws(() => policy.parseTextData('x'.repeat(policy.MAX_FILE_BYTES + 1)));
  const invalidUtf8 = Buffer.from([0x7b, 0x22, 0x78, 0x22, 0x3a, 0x22, 0xff, 0x22, 0x7d]).toString('utf8');
  assert.throws(() => policy.parseTextData(invalidUtf8));
});

for (const file of [
  {path: 'src/components/ShareCategories.tsx', status: 'modified', before: 'old', after: 'style={{color:"red"}}'},
  {path: 'src/components/ShareCategories.tsx', status: 'modified', before: 'old', after: '<script>code</script>'},
  {path: 'src/components/ShareCategories.tsx', status: 'modified', before: 'old', after: '<option value="x">y</option>'},
  {path: 'src/index.css', status: 'modified', before: 'old', after: 'style'},
  {path: '.github/workflows/release.yml', status: 'modified', before: 'old', after: 'script'},
  {path: 'package.json', status: 'modified', before: 'old', after: 'new'},
  {path: 'package-lock.json', status: 'modified', before: 'old', after: 'new'},
  {path: 'scripts/test.cjs', status: 'modified', before: 'old', after: 'new'},
  {path: 'src/content/published.json', status: 'modified', before: 'old', after: 'new'},
  {path: 'src/content/shareCategoryCopy.json', status: 'added', before: initial, after: textPackageA},
  {path: 'src/content/shareCategoryCopy.json', status: 'deleted', before: initial, after: textPackageA},
  {path: 'src/content/shareCategoryCopy.js', status: 'modified', before: initial, after: textPackageA},
]) {
  test(`rejects code/config/file-type change ${file.path} (${file.status})`, () => {
    assert.throws(() => policy.validateDataDiff([file]));
  });
}

test('rejects missing, duplicate and extra diff entries', () => {
  const valid = {path: policy.DATA_PATH, status: 'modified', before: initial, after: textPackageA};
  assert.throws(() => policy.validateDataDiff([]));
  assert.throws(() => policy.validateDataDiff([valid, valid]));
  assert.throws(() => policy.validateDataDiff([valid, {path: 'src/App.tsx', status: 'modified'}]));
});

test('rejects stale exact refs and non-ancestor base', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-text-policy-refs-'));
  try {
    const git = (...args) => execFileSync('git', args, {cwd: root, stdio: 'ignore'});
    git('init', '--quiet');
    git('config', 'user.name', 'Policy test');
    git('config', 'user.email', 'policy-test@example.invalid');
    fs.mkdirSync(path.join(root, 'src/content'), {recursive: true});
    fs.writeFileSync(path.join(root, policy.DATA_PATH), '{"schemaVersion":1}\n');
    git('add', '.');
    git('commit', '--quiet', '-m', 'base', '-m', fixtureCoauthor);
    const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
    }).trim();
    git('checkout', '--quiet', '--orphan', 'unrelated');
    fs.writeFileSync(path.join(root, policy.DATA_PATH), '{"schemaVersion":2}\n');
    git('add', '.');
    git('commit', '--quiet', '-m', 'unrelated', '-m', fixtureCoauthor);
    const headSha = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
    }).trim();
    assert.throws(
      () => policy.verifyExactRefs(root, baseSha, headSha, '4a6dbc08e8b7932710a2f8400154ea70a8277d7b', headSha),
      /stale or unexpected/,
    );
    assert.throws(
      () => policy.verifyExactRefs(root, headSha, baseSha, headSha, baseSha),
      /base is not an ancestor/,
    );
    assert.throws(
      () => policy.classifyDiff(root, baseSha, headSha, baseSha, headSha),
      /base is not an ancestor/,
    );
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
});

test('binds a real git text-only candidate to exact refs and trusted base tools', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-text-policy-git-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'scripts'), {recursive: true});
  fs.mkdirSync(path.join(root, 'src/content'), {recursive: true});
  for (const file of ['scripts/ui-text-policy.cjs', 'scripts/ui-text-probe.cjs']) {
    fs.copyFileSync(path.resolve(__dirname, '..', file), path.join(root, file));
  }
  fs.writeFileSync(path.join(root, policy.DATA_PATH), initial);
  const git = (...args) => execFileSync('git', args, {cwd: root, stdio: 'ignore'});
  git('init', '--quiet');
  git('config', 'user.name', 'Policy test');
  git('config', 'user.email', 'policy-test@example.invalid');
  git('add', '.');
  git('commit', '--quiet', '-m', 'trusted base', '-m', fixtureCoauthor);
  const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();

  fs.writeFileSync(path.join(root, policy.DATA_PATH), textPackageA);
  git('add', '.');
  git('commit', '--quiet', '-m', 'text-only candidate', '-m', fixtureCoauthor);
  const headSha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  const result = policy.runDataPolicy(root, baseSha, headSha, baseSha, headSha);
  assert.equal(result.changes.length, 4);
  assert.equal(
    policy.classifyDiff(root, baseSha, headSha, baseSha, headSha).classification,
    'text-package',
  );
  assert.equal(execFileSync(process.execPath, [
    path.join(root, 'scripts/ui-text-policy.cjs'),
    '--classify', baseSha, headSha, baseSha, headSha,
  ], {cwd: root, encoding: 'utf8'}), 'classification=text-package\n');
  assert.throws(
    () => policy.runDataPolicy(root, baseSha, headSha, baseSha, baseSha),
    /stale or unexpected/,
  );

  fs.writeFileSync(path.join(root, 'src/content/other.json'), '{}\n');
  git('add', '.');
  git('commit', '--quiet', '-m', 'unrelated candidate file', '-m', fixtureCoauthor);
  const unsafeHead = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  assert.throws(
    () => policy.runDataPolicy(root, baseSha, unsafeHead, baseSha, unsafeHead),
    /only the approved UI text JSON file/,
  );
  assert.equal(
    policy.classifyDiff(root, baseSha, unsafeHead, baseSha, unsafeHead).classification,
    'not-text-package',
  );
  assert.equal(execFileSync(process.execPath, [
    path.join(root, 'scripts/ui-text-policy.cjs'),
    '--classify', baseSha, unsafeHead, baseSha, unsafeHead,
  ], {cwd: root, encoding: 'utf8'}), 'classification=not-text-package\n');

  fs.rmSync(path.join(root, 'src/content/other.json'));
  fs.writeFileSync(path.join(root, 'src/content/extra.json'), '{}\n');
  git('add', '.');
  git('commit', '--quiet', '-m', 'added unrelated file', '-m', fixtureCoauthor);
  const addedHead = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  assert.equal(
    policy.classifyDiff(root, baseSha, addedHead, baseSha, addedHead).classification,
    'not-text-package',
  );

  fs.rmSync(path.join(root, 'src/content/extra.json'));
  fs.chmodSync(path.join(root, policy.DATA_PATH), 0o755);
  git('add', '.');
  git('commit', '--quiet', '-m', 'executable text file', '-m', fixtureCoauthor);
  const executableHead = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  assert.throws(
    () => policy.runDataPolicy(root, baseSha, executableHead, baseSha, executableHead),
    /regular non-executable file/,
  );
});
