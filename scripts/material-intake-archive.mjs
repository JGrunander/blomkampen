import { execFileSync, spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const prepare = fileURLToPath(new URL('./prepare-private-audio-archive.py', import.meta.url));

export function readApprovedArchive(directory, blob, approval, selectedMembers) {
  const temp = mkdtempSync(join(tmpdir(), 'private-audio-intake-'));
  try {
    const archive = join(temp, 'archive.zip');
    const approvalFile = join(temp, 'approvals.json');
    const output = join(temp, 'prepared');
    const fd = openSync(archive, 'wx', 0o600);
    try {
      execFileSync('git', ['cat-file', 'blob', blob], {
        cwd: directory, stdio: ['ignore', fd, 'ignore'], timeout: 30_000,
      });
    } finally {
      closeSync(fd);
    }
    writeFileSync(approvalFile, JSON.stringify({ version: 1, assets: approval.members }), { mode: 0o600 });
    const parsed = spawnSync('python3', [prepare, archive, approval.sha256, approval.root, approvalFile, output], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30_000,
    });
    if (parsed.error || parsed.signal) throw Error('private ZIP preparation did not complete');
    const report = JSON.parse(parsed.stdout);
    if (parsed.status !== 0) {
      if (!report.error || report.error === 'unreadable-private-input-or-output') {
        throw Error('private ZIP input or output was unavailable');
      }
      return { members: [], report };
    }
    const { assets: members } = JSON.parse(readFileSync(join(output, 'manifest.json'), 'utf8'));
    if (selectedMembers !== undefined) {
      const bytes = new Map();
      for (const member of selectedMembers) {
        if (!members.some(asset => asset.bankFile === member)) throw Error('Approved ZIP member was not extracted');
        bytes.set(member, readFileSync(join(output, 'bank', member)));
      }
      return { members, report, bytes };
    }
    return { members, report };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
