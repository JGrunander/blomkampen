import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./stage-approved-assets.mjs', import.meta.url));
const fixtureImages = {
  transparentPng: 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAH0lEQVR4nGP8//8/Az7AhFeWZAUn5Y0x7GOksxuwAQDYZQgjLVwOSwAAAABJRU5ErkJggg==',
  transparentWebp: 'UklGRiAAAABXRUJQVlA4TBQAAAAvB8ABEA8wHoM8MvMf8BiEiP4HAg==',
  opaquePng: 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAIElEQVR4nGP8////fwY8gAmfJOkKTsobYyhgpLMbsAEAxoUJIo560G4AAAAASUVORK5CYII=',
  emptyPng: 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFUlEQVR4nGP8//8/Az7AhFd22CgAABhjAw0z+maXAAAAAElFTkSuQmCC',
  cornerPng: 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAALElEQVR4nGP8////fwYGBkYGHIAJnyRMAV6AouCkvPF/dAWMECdQywqyFAAA3VMJJNnu+U0AAAAASUVORK5CYII=',
};

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stage-approved-assets-'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  const bank = path.join(root, 'private-bank');
  const manifest = path.join(root, 'manifest.json');
  const output = path.join(root, 'build-output');
  fs.mkdirSync(bank);
  return {
    output,
    asset(id, filename, bytes, overrides = {}) {
      fs.writeFileSync(path.join(bank, filename), bytes);
      return { id, kind: 'images', bankFile: filename, state: 'ready', scope: 'language-independent',
        qa: { passed: true }, fallback: 'original',
        sha256: crypto.createHash('sha256').update(bytes).digest('hex'), ...overrides };
    },
    run(assets, dryRun = true) {
      fs.writeFileSync(manifest, JSON.stringify({ version: 1, assets }));
      return spawnSync(process.execPath, [cli, bank, manifest, dryRun ? '--dry-run' : output], { encoding: 'utf8' });
    },
  };
}

test('alpha preflight measures decoded PNG and WebP pixels and stages exact bytes', t => {
  const files = fixture(t);
  const png = Buffer.from(fixtureImages.transparentPng, 'base64');
  const webp = Buffer.from(fixtureImages.transparentWebp, 'base64');
  const assets = [files.asset('sample-png', 'input.png', png), files.asset('sample-webp', 'input.webp', webp)];
  const first = files.run(assets);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(first.stdout, files.run(assets).stdout);
  assert.deepEqual(JSON.parse(first.stdout), {
    accepted: assets.map(({ id, kind, sha256 }) => ({ id, kind, sha256 })), rejected: [],
  });
  assert.equal(fs.existsSync(files.output), false);
  assert.equal(files.run(assets, false).status, 0);
  const index = JSON.parse(fs.readFileSync(path.join(files.output, 'index.json'), 'utf8'));
  assert.deepEqual(fs.readFileSync(path.join(files.output, index.images['sample-png'].file)), png);
  assert.deepEqual(fs.readFileSync(path.join(files.output, index.images['sample-webp'].file)), webp);
  assert.equal(files.run(assets, false).status, 1);
});

test('a mixed manifest identifies bad files and leaves a valid subset eligible', t => {
  const files = fixture(t);
  const cases = [
    ['white', 'opaquePng', 'white.png', 'image-has-no-transparent-pixels'],
    ['empty', 'emptyPng', 'empty.png', 'image-has-no-opaque-subject'],
    ['corner', 'cornerPng', 'corner.png', 'image-corners-not-transparent'],
    ['wrong-format', 'transparentPng', 'wrong.webp', 'image-decode-failed'],
    ['jpeg', 'transparentPng', 'legacy.jpg', 'unexpected-format'],
  ];
  const invalid = cases.map(([id, image, filename]) => files.asset(id, filename, Buffer.from(fixtureImages[image], 'base64')));
  const valid = files.asset('valid', 'good.png', Buffer.from(fixtureImages.transparentPng, 'base64'));
  const rejected = files.run([valid, ...invalid], false);
  assert.equal(rejected.status, 1, rejected.stderr);
  assert.deepEqual(JSON.parse(rejected.stdout).accepted.map(asset => asset.id), ['valid']);
  assert.deepEqual(JSON.parse(rejected.stdout).rejected.map(asset => [asset.id, asset.reason]),
    cases.map(([id, , , reason]) => [id, reason]));
  assert.doesNotMatch(rejected.stdout, /private-bank|good\.png|white\.png|base64/);
  assert.equal(fs.existsSync(files.output), false);
  assert.equal(files.run([valid], false).status, 0);
});

test('staging rejects unauthorized private effects, altered bytes and duplicate IDs', t => {
  const files = fixture(t);
  const png = Buffer.from(fixtureImages.transparentPng, 'base64');
  const assets = [
    files.asset('effect', 'private.mp3', Buffer.from('synthetic private source'), { kind: 'effects' }),
    files.asset('altered', 'altered.png', png, { sha256: '0'.repeat(64) }),
    files.asset('duplicate', 'copy-one.png', png),
    files.asset('duplicate', 'copy-two.png', png),
  ];
  const result = files.run(assets);
  assert.equal(result.status, 1, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).rejected.map(asset => asset.reason),
    ['private-delivery-unapproved', 'hash-mismatch', 'invalid-or-duplicate-id', 'invalid-or-duplicate-id']);
  assert.doesNotMatch(result.stdout, /private\.mp3|synthetic private source/);
  assert.equal(fs.existsSync(files.output), false);
});
