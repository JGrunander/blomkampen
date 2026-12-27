'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = () => import('../worker/index.mjs');
const players = 'https://bkse.pages.dev', url = 'https://blomkampen.joakimgrunander.workers.dev/api/feedback';
const post = (body, headers = {}) => new Request(url, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { origin: players, ...headers } });
const good = { kind: 'idea', text: 'Fler djur!\nTack', game: 'word', language: 'sv', screen: '390x844', version: 'abcdef1' };
const never = () => assert.fail('sent');

test('a message is saved as an issue in the private archive', async () => {
  const { feedback } = await load(), sent = [];
  const reply = await feedback(post(good), { FEEDBACK_KEY: 'k' }, async (to, options) => { sent.push([to, options]); return { status: 201 }; });
  assert.deepEqual([reply.status, await reply.json(), reply.headers.get('access-control-allow-origin')], [200, { sent: true }, players]);
  assert.equal(sent[0][0], 'https://api.github.com/repos/JGrunander/blomkampen-audio/issues');
  // Cloudflare refuses redirect: 'error', and then no message at all was saved.
  assert.equal(sent[0][1].redirect, 'manual');
  assert.deepEqual(JSON.parse(sent[0][1].body), { title: 'Feedback: Förslag', labels: ['feedback'],
    body: '    Fler djur!\n    Tack\n\n- Spel: word\n- Språk: sv\n- Skärm: 390x844\n- Version: abcdef1' });
});
test('text from a player is never formatted, and unknown facts are dropped', async () => {
  const { toIssue } = await load();
  const issue = toIssue({ ...good, text: '@JGrunander [x](http://y)\r\n# rubrik', game: '<b>', screen: 'stor', email: 'a@b.se' });
  assert(issue.body.split('\n').filter(line => /@|#/.test(line)).every(line => line.startsWith('    ')));
  assert(!/<b>|stor|a@b/.test(issue.body));
});
for (const [name, body] of [['no text', { kind: 'idea', text: ' ' }], ['too long', { kind: 'idea', text: 'a'.repeat(1001) }], ['an unknown kind', { kind: 'constructor', text: 'hej' }], ['no JSON', 'hej'], ['a huge body', JSON.stringify({ ...good, extra: 'a'.repeat(7000) })]])
  test('refused: ' + name, async () => { const { feedback } = await load(); assert.equal((await feedback(post(body), { FEEDBACK_KEY: 'k' }, never)).status, 400); });
test('other sites, too many messages and a missing key send nothing', async () => {
  const { feedback } = await load(), env = { FEEDBACK_KEY: 'k' };
  assert.equal((await feedback(post(good, { origin: 'https://example.com' }), env, never)).status, 403);
  assert.equal((await feedback(post(good), { ...env, FEEDBACK_VISITOR: { limit: async () => ({ success: false }) } }, never)).status, 429);
  assert.equal((await feedback(post(good), {}, never)).status, 503);
  assert.deepEqual(await (await feedback(new Request(url), {})).json(), { ready: false });
  assert.deepEqual(await (await feedback(new Request(url), env)).json(), { ready: true });
});
test('a failure at GitHub is told to the player and shows nothing else', async () => {
  const { feedback } = await load();
  for (const fetcher of [async () => ({ status: 401 }), async () => { throw Error('secret k'); }]) {
    const reply = await feedback(post(good), { FEEDBACK_KEY: 'k' }, fetcher);
    assert.deepEqual([reply.status, await reply.json()], [502, { sent: false }]);
  }
});
test('everything else is still served as files', async () => {
  const { default: worker } = await load();
  assert.equal(await worker.fetch(new Request('https://x.se/'), { ASSETS: { fetch: async () => 'fil' } }), 'fil');
});
