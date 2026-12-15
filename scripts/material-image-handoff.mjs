import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { materialBatchId } from './material-file-manifest.mjs';

const repo = 'JGrunander/blomkampen';
const owner = repo.split('/')[0];
const journalComment = 7679677087;
const sha = /^[a-f0-9]{40}$/;
const requireProof = (ok, message) => { if (!ok) throw Error(message); };
const git = (directory, args, encoding = 'utf8') => execFileSync('git', args, {
  cwd: directory, encoding, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
});
const idPattern = /^[a-z0-9][a-z0-9-]*$/;
const targetFor = id => 'src/assets/bornholmslek/bildbank/spraklekar-' + id + '.webp';
const branchFor = id => 'material-intake/' + id;

// Only the approved shared picture bank is eligible here. Private audio must
// use the separate private-build resolver; never publish its original blobs.
export function inspectImages({ batch, state, source }) {
  requireProof(source.source === 'images' && batch.id === materialBatchId(batch.materials) && batch.materials.length > 0 && batch.materials.length <= 75, 'Invalid image handoff');
  const temporary = mkdtempSync(join(tmpdir(), 'blomkampen-image-qa-'));
  try {
    const entries = [], assets = [];
    for (const material of batch.materials) {
      const { id, kind, scope, sha256, target } = material;
      requireProof(kind === 'images' && scope === 'shared' && idPattern.test(id) && target === targetFor(id), 'Only exact shared picture targets may be staged');
      const record = state.records['images:shared:' + id];
      const approval = source.approvals.find(row => row.path === record?.path && row.id === id && row.kind === kind && row.scope === scope && row.sha256 === sha256 && row.target === target && row.approved === true);
      requireProof(record && record.source === 'images' && !record.approvalHeld && record.sha256 === sha256 && sha.test(record.blob) && approval && record.path.startsWith('material-inbox/images/') && (approval.before === null || sha.test(approval.before)), 'Missing current approval or expected previous blob');
      requireProof(approval.blob === record.blob, 'Source revision was not approved');
      const bytes = git(source.directory, ['cat-file','blob',record.blob], 'buffer');
      requireProof(createHash('sha256').update(bytes).digest('hex') === sha256, 'Pinned source bytes changed');
      const bankFile = id + '.webp';
      writeFileSync(join(temporary, bankFile), bytes, {flag:'wx'});
      assets.push({id, kind, scope:'language-independent', sha256, bankFile, state:'ready', qa:{passed:true}, fallback:target});
      entries.push({path:target,before:approval.before,after:record.blob});
    }
    requireProof(new Set(entries.map(e=>e.path)).size === entries.length, 'Duplicate target');
    const manifest = join(temporary,'manifest.json');
    writeFileSync(manifest, JSON.stringify({version:1,assets}));
    const verifier = fileURLToPath(new URL('./stage-approved-assets.mjs', import.meta.url));
    const report = JSON.parse(execFileSync(process.execPath,[verifier,temporary,manifest,'--dry-run'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
    requireProof(report.accepted.length === entries.length && !report.rejected.length, 'Image decoding/alpha QA failed');
    return entries;
  } finally { rmSync(temporary,{recursive:true,force:true}); }
}

export function githubImageQueue({ token, source, storage, request = globalThis.fetch, inspect = inspectImages }) {
  requireProof(token, 'Scoped GitHub publication identity is unavailable');
  async function api(path, method='GET', body, allowMissing=false) {
    const res = await request('https://api.github.com/repos/'+repo+path,{method,headers:{authorization:'Bearer '+token,accept:'application/vnd.github+json','content-type':'application/json'},...(body && {body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)});
    if (allowMissing && res.status===404) return null;
    requireProof(res.ok, 'Image handoff API returned HTTP '+res.status+'; re-read state before retry');
    if (res.status===204) return null;
    return res.json();
  }
  async function getAcceptedBatch(id) {
    const note = await api('/issues/comments/'+journalComment);
    const block=note.body?.match(/```json\n([\s\S]*?)\n```/);
    requireProof(note.issue_url?.endsWith('/issues/731') && block, 'Missing canonical publication journal');
    const journal=JSON.parse(block[1]);
    requireProof(journal.schemaVersion===1 && Array.isArray(journal.packages),'Invalid canonical publication journal');
    const item=journal.packages.find(row=>row.id===id);
    if (!item) return null;
    requireProof(Array.isArray(item.materialEvidence) && materialBatchId(item.materialEvidence)===id,'Receipt does not match batch');
    return {id,materials:item.materialEvidence};
  }
  async function stageOnce(batch) {
    const current=await storage.read();
    requireProof(current.bytes!==null,'Checkpoint must precede staging');
    const entries=inspect({batch,state:JSON.parse(current.bytes),source});
    const branch=branchFor(batch.id);
    const existing=await api('/pulls?state=all&head='+encodeURIComponent(owner+':'+branch));
    if (existing.length) {
      requireProof(existing.length===1 && existing[0].head.ref===branch && existing[0].base.ref==='main' && (existing[0].state==='open'||existing[0].merged_at), 'Existing PR requires reconciliation');
      const block=existing[0].body?.match(/```json\n([\s\S]*?)\n```/);
      const candidate=block && JSON.parse(block[1]);
      requireProof(candidate?.id===batch.id && candidate.head===existing[0].head.sha && materialBatchId(candidate.materialEvidence)===batch.id && JSON.stringify(candidate.integrationManifest.files)===JSON.stringify(entries),'Existing PR no longer matches approved batch');
      return getAcceptedBatch(batch.id);
    }
    const base=source.head;
    requireProof(sha.test(base),'Missing pinned source/main revision');
    const main=await api('/git/ref/heads/main');
    requireProof(main.object.sha===base,'Main changed since source snapshot');
    const commit=await api('/git/commits/'+base);
    for(const entry of entries){
      const currentFile=await api('/contents/'+entry.path+'?ref='+base,'GET',undefined,true);
      requireProof((currentFile?.sha??null)===entry.before && entry.after!==entry.before,'Target revision changed or already integrated');
    }
    const tree=await api('/git/trees','POST',{base_tree:commit.tree.sha,tree:entries.map(e=>({path:e.path,mode:'100644',type:'blob',sha:e.after}))});
    requireProof(sha.test(tree.sha) && tree.sha!==commit.tree.sha,'Invalid candidate tree');
    const prior=await api('/git/ref/heads/'+branch,'GET',undefined,true);
    let head;
    if(prior){
      const existingCommit=await api('/git/commits/'+prior.object.sha);
      requireProof(existingCommit.tree.sha===tree.sha && existingCommit.parents?.length===1 && existingCommit.parents[0].sha===base,'Existing candidate branch differs; do not overwrite');
      head=existingCommit.sha;
    }else{
      const candidate=await api('/git/commits','POST',{message:'Stage '+batch.id,parents:[base],tree:tree.sha});
      requireProof(sha.test(candidate.sha),'Candidate commit creation not confirmed');
      head=candidate.sha;
      await api('/git/refs','POST',{ref:'refs/heads/'+branch,sha:head});
    }
    const manifest={id:batch.id,owner:':46',base,head,state:'awaiting_qa',contentIds:batch.materials.map(m=>'images:shared:'+m.id),dependsOn:[],integrationManifest:{kind:'file-delta',files:entries},materialEvidence:batch.materials};
    // A centrally owned journal is the authority for acceptance. The PR is a
    // durable idempotent proposal, never a second journal, never a merge.
    const body='Automatic approved image intake. Central :16 owner: validate exact head/base and adopt this manifest into #731, then run ordinary QA and production verification. No private source files.\n\n```json\n'+JSON.stringify(manifest,null,2)+'\n```';
    const pr=await api('/pulls','POST',{title:'Materialintag – '+entries.length+' bilder ('+batch.id+')',head:branch,base:'main',body,draft:true});
    requireProof(pr.head.sha===head && pr.base.sha===base,'PR created but revision changed; reconcile before proceeding');
    // This is a wake-up signal. The draft stays discoverable if the dispatch
    // fails or its pending run is replaced by another event.
    await api('/dispatches','POST',{event_type:'blomkampen-material-ready'});
    return null; // No canonical receipt until the central owner adopts the PR.
  }
  return {getAcceptedBatch,stageOnce};
}
