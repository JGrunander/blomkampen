'use strict';
const {spawnSync} = require('node:child_process');

/** The commit log is provenance for code changes, NOT proof of tested/published features. */
function classifyFiles(files) {
  if (files.some(f => /(?:soundPlay|SoundPlay|bornholm|Bornholm|bornholms|Bornholms|sound-play)/.test(f))) return 'Bornholmslek';
  if (files.some(f => /^(src\/pages\/dev\/|scripts\/(?:build-progress|commit-activity)|docs\/content-review\/overview-runs)/.test(f))) return 'Rapportering';
  if (files.some(f => /^(src\/components\/|src\/pages\/|src\/index\.css|src\/App\.tsx)/.test(f))) return 'Design och gränssnitt';
  if (files.some(f => /^(content\/|src\/content\/|scripts\/)/.test(f))) return 'Huvudspelet och innehåll';
  return 'Övrig kod';
}
function parseGitLog(output) {
  const out = [];
  let current = null;
  for (const line of output.split(/\r?\n/)) {
    const match = /^([a-f0-9]{40})\t([^\t]+)\t(.*)$/.exec(line);
    if (match) {
      current = {sha:match[1], date:match[2], subject:match[3].slice(0,200), files:[]};
      out.push(current);
    } else if (current && line.trim() && !line.includes('\t')) {
      current.files.push(line.trim());
    }
  }
  return out.filter(x=>Number.isFinite(Date.parse(x.date))).map(({files,...x})=>({...x,area:classifyFiles(files),filesChanged:files.length}));
}
function readGitActivity(root, limit = 100) {
  function git(args) {
    const result = spawnSync('git', ['-C', root, ...args], {encoding:'utf8', timeout:8000, maxBuffer:4*1024*1024});
    if (result.error || result.status !== 0) return null;
    return result.stdout.trim();
  }
  const sha = git(['rev-parse','HEAD']);
  if (!sha || !/^[a-f0-9]{40}$/.test(sha)) return {head:null, coverage:'unavailable', commits:[]};
  const shallow = git(['rev-parse','--is-shallow-repository']);
  const log = git(['log', '-n', String(Math.min(Math.max(1,limit),150)), '--date=iso-strict', '--pretty=format:%H%x09%cI%x09%s', '--name-only']);
  if (log === null) return {head:sha, coverage:'unavailable', commits:[]};
  const commits = parseGitLog(log);
  return {head:sha,coverage:shallow==='true'?'shallow':'limited',commits};
}
module.exports={readGitActivity,parseGitLog,classifyFiles};
