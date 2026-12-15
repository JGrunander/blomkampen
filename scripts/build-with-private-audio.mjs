import { spawnSync } from 'node:child_process';
const enabled = Boolean(process.env.BLOMKAMPEN_AUDIO_TOKEN);
const result = enabled
  ? spawnSync('python3', ['scripts/build-private-audio.py'], { stdio: 'inherit' })
  : spawnSync('npm', ['run', 'build:base'], { stdio: 'inherit', shell: process.platform === 'win32' });
if (result.error) console.error('Unable to start configured build.');
process.exit(result.status ?? 1);
