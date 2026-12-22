'use strict';
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const sha=value=>typeof value==='string' && /^[a-f0-9]{40}$/.test(value);

function uniqueIds(value) {
  if(!Array.isArray(value) || value.some(id=>typeof id!=='string'||!id.trim()) ||
      new Set(value).size!==value.length) throw Error('Invalid or duplicate expected audio IDs');
  return new Set(value);
}

// In central QA, use the exact base and tested candidate already verified by
// risk-classification. The checked-out candidate also supplies the test code
// during the base-browser pass. Do not infer the base from a second parent.
function expectedAudioIds(env=process.env,cwd=process.cwd()) {
  if(env.AUDIO_QA_EXPECTED_IDS!==undefined) return uniqueIds(JSON.parse(env.AUDIO_QA_EXPECTED_IDS));
  const git=args=>execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:20*1024*1024}).trim();
  const head=git(['rev-parse','HEAD']);
  let base=env.QA_AUDIO_BASE, candidate=env.QA_AUDIO_CANDIDATE;
  if(base!==undefined || candidate!==undefined || env.GITHUB_ACTIONS==='true') {
    if(!sha(base)||!sha(candidate)||candidate!==head||base===candidate)
      throw Error('Missing or mismatched exact audio QA revisions');
  } else {
    candidate=head;
    base=git(['rev-parse','HEAD^1']);
  }
  const paths=git(['diff','--name-only','--no-renames','-z',base,candidate,'--'])
    .split('\0').filter(path=>path.endsWith('.mp3.manifest.json'));
  return uniqueIds(paths.map(path=>JSON.parse(readFileSync(join(cwd,path),'utf8')).id));
}

module.exports={expectedAudioIds};
