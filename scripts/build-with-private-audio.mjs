import { spawnSync } from 'node:child_process';
const cloudflareBranch = process.env.WORKERS_CI ? process.env.WORKERS_CI_BRANCH
  : process.env.CF_PAGES ? process.env.CF_PAGES_BRANCH : 'main';
const env = { ...process.env };
const enabled = cloudflareBranch === 'main' && Boolean(env.BLOMKAMPEN_AUDIO_TOKEN);
if (!enabled) delete env.BLOMKAMPEN_AUDIO_TOKEN;
const result = enabled
  ? spawnSync('python3', ['scripts/build-private-audio.py'], { stdio: 'inherit', env })
  : spawnSync('npm', ['run', 'build:base'], { stdio: 'inherit', env, shell: process.platform === 'win32' });
if (result.error) console.error('Unable to start configured build.');
process.exit(result.status ?? 1);
