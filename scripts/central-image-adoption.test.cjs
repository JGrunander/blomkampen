'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const test = require('node:test');
const { adoptImagePackage } = require('./central-image-adoption.cjs');

const hash = (algorithm, bytes) => createHash(algorithm).update(bytes).digest('hex');
const fence = json => '```json\n' + JSON.stringify(json) + '\n```';
const blob = value => {
  const bytes = Buffer.from(value);
  return { sha: hash('sha1', Buffer.concat([Buffer.from('blob ' + bytes.length + '\0'), bytes])),
    content: bytes.toString('base64'), encoding: 'base64' };
};

function fixture({ badHash = false, foreign = false, extraFile = false, wrongBefore = false,
  privateKind = false, priorPackages = [] } = {}) {
  const base = '1'.repeat(40);
  const head = '2'.repeat(40);
  const baseTree = '3'.repeat(40);
  const headTree = '4'.repeat(40);
  const repository = 'JGrunander/blomkampen';
  const target = 'src/assets/bornholmslek/bildbank/spraklekar-sol.webp';
  const source = 'material-inbox/images/sol.webp';
  const picture = blob('synthetic image payload');
  const material = { id: 'sol', kind: privateKind ? 'speech' : 'images', scope: 'shared',
    sha256: hash('sha256', badHash ? 'wrong hash' : 'synthetic image payload'), target };
  const previous = wrongBefore ? 'a'.repeat(40) : null;
  const approvals = blob(JSON.stringify({version:1, approvals:[{
    ...material, approved:true, path:source, blob:picture.sha, before:previous,
  }]}));
  const evidence = [material];
  const id = 'asset-intake-' + hash('sha256', JSON.stringify(evidence)).slice(0, 32);
  const manifest = { id, owner: ':46', state: 'awaiting_qa', base, head, dependsOn: [],
    contentIds: ['images:shared:sol'], integrationManifest: { kind: 'file-delta',
      files: [{ path: target, before: previous, after: picture.sha }] }, materialEvidence: evidence };
  const pull = { state:'open', draft:true, number: 800, body:fence(manifest),
    head:{ref:'material-intake/'+id, sha:head, repo:{full_name:foreign ? 'someone/blomkampen' : repository}},
    base:{ref:'main', sha:'9'.repeat(40), repo:{full_name:repository}} };
  const file = (path, sha) => ({ path, sha, type:'blob', mode:'100644' });
  const current = [file(source,picture.sha),file('docs/content-review/material-intake-approvals.json',approvals.sha)];
  const candidate = [...current,file(target,picture.sha)];
  if (extraFile) candidate.push(file('src/unrelated.ts',picture.sha));
  const responses = new Map([
    ['/pulls/800',pull], ['/git/commits/'+base,{sha:base,tree:{sha:baseTree}}],
    ['/git/commits/'+head,{sha:head,tree:{sha:headTree},parents:[{sha:base}]}],
    ['/git/trees/'+baseTree+'?recursive=1',{sha:baseTree,truncated:false,tree:current}],
    ['/git/trees/'+headTree+'?recursive=1',{sha:headTree,truncated:false,tree:candidate}],
    ['/git/blobs/'+picture.sha,picture], ['/git/blobs/'+approvals.sha,approvals],
  ]);
  let note = {body:'Keep heading.\n\n'+fence({schemaVersion:1, packages:priorPackages})+'\n\nKeep footer.',
    updated_at:'first'};
  let writes = 0;
  const input = {
    repository,
    read: async path => path.startsWith('/pulls?') ? [pull] : responses.get(path),
    readMain: async () => base,
    readQueue: async () => note,
    writeQueue: async body => { writes++; note = { body, updated_at:'new' }; },
  };
  return { input, id, note:()=>note, writes:()=>writes };
}

test('adopts the approved draft into #731 once and leaves it awaiting QA', async () => {
  const f = fixture();
  assert.deepEqual(await adoptImagePackage(f.input), { state:'image-adopted-awaiting-qa',
    id:f.id, pr:800, count:1, rejected:[] });
  const body = f.note().body;
  const item = JSON.parse(body.match(/```json\n([\s\S]*?)\n```/)[1]).packages[0];
  assert.equal(item.state,'awaiting_qa');
  assert.equal(item.pr,800);
  assert.ok(body.startsWith('Keep heading.'));
  assert.ok(body.endsWith('Keep footer.'));
  assert.equal((await adoptImagePackage(f.input)).state,'no-image-adoption');
  assert.equal(f.writes(),1);
});

for (const [option, reason] of Object.entries({
  foreign:'pull-request-revision-mismatch', extraFile:'unexpected-candidate-file-count',
  wrongBefore:'approval-or-file-delta-mismatch', badHash:'approved-content-hash-mismatch',
  privateKind:'invalid-image-identity',
})) {
  test('isolates an invalid image proposal with ' + option, async () => {
    const f = fixture({[option]:true});
    assert.deepEqual(await adoptImagePackage(f.input), {state:'no-image-adoption', rejected:[{pr:800,reason}]});
    assert.equal(f.writes(),0);
  });
}

test('does not overwrite a journal that changed during verification', async () => {
  const f = fixture();
  let reads = 0;
  const result = await adoptImagePackage({...f.input, readQueue:async () =>
    ++reads === 1 ? f.note() : {...f.note(),updated_at:'changed'}});
  assert.equal(result.state,'image-adoption-stale');
  assert.equal(f.writes(),0);
});

test('recovers a write interrupted after the canonical comment was updated', async () => {
  const f = fixture();
  await assert.rejects(adoptImagePackage({...f.input, writeQueue:async body => {
    await f.input.writeQueue(body);
    throw Error('interrupted');
  }}), /interrupted/);
  assert.equal((await adoptImagePackage(f.input)).state,'no-image-adoption');
  assert.equal(f.writes(),1);
});

test('defers adoption when the three slots in the existing queue are occupied', async () => {
  const f = fixture({priorPackages:[
    'awaiting_qa', 'queued', 'awaiting_live',
  ].map((state,index) => ({state, id:'package-'+index, owner:':46', pr:index+1,
    head:'a'.repeat(40),base:'b'.repeat(40),contentIds:['asset-'+index]}))});
  assert.deepEqual(await adoptImagePackage(f.input),{state:'image-adoption-wip-full'});
  assert.equal(f.writes(),0);
});
