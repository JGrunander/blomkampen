'use strict';
const { serializeQueue } = require('./central-queue-format.cjs');
// One-time migration of a release made before the central writer existed.
// No historical QA is promoted to current QA; no PR is reopened or remerged.
const {isDeepStrictEqual}=require('node:util');
const identity={
  id:'dela-teacher-access-p0',pr:742,
  head:'309f1cd906c84dcc7c75cc5b2762784fe317a288',
  base:'6a64048a9219f18223b31d521441c2bb32e279c7',
  merge:'732ae48255f451e3739c9f38cd5c3370549012bb',
  served:'421a2bbdab9e82fb8dc60338535e489a5c832308',
  receiptComment:7733261246,
  sourceComment:7715184703,
  files:[
    {path:'e2e/startChoice.spec.ts',before:'ae2ffeaac1183ee62596932eeab9d5283539f36b',after:'4927e00e77c3a54827ff9ce64d4669c5934231b6'},
    {path:'e2e/svBeginnerActivation.spec.ts',before:'78203233d44925dfa65499b64b328f631913463d',after:'c892213d8aee5500db02c266da427e1391493b66'},
    {path:'src/components/HangmanGame.tsx',before:'5ed68cf4a79c70660bb537b18f918f10c9c627ec',after:'ffef2b4faec5bd4107bb5c04bf0e6502ef9018c3'},
    {path:'src/utils/speechHelper.ts',before:'74e53a0498eb2a75c52ff494643c03237c77aec0',after:'ac0fd27fc43b62f24915f139f8c6bf9ffe3f898c'},
  ],
};
const fence=/```json\n([\s\S]*?)\n```/;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const demand=(v,m)=>{if(!v)throw Error(m)};
const ids=identity.files.map(f=>'p0-dela-teacher:'+f.path);
function hasIdentity(item){
  return ['id','pr','head','base'].every(k=>item[k]===identity[k]) &&
    isDeepStrictEqual(item.contentIds,ids) && item.integrationManifest?.kind==='file-delta' &&
    item.integrationManifest.sourceComment===identity.sourceComment &&
    isDeepStrictEqual(item.integrationManifest.files,identity.files);
}
function productionReceipt(main){
  return {kind:'historical-dela-production',pr:identity.pr,head:identity.head,merge:identity.merge,
    servedBefore:identity.served,servedAfter:identity.served,contentIds:ids,
    receiptComment:identity.receiptComment,verifiedBrowserCases:7,
    verifiedRoutes:['/dela','/dela/svenska/engelska'],unchangedFilesOnServedMain:main};
}
function validHistoricalDela(item){
  return hasIdentity(item)&&sha(item.production?.unchangedFilesOnServedMain) &&
    isDeepStrictEqual(item.production,productionReceipt(item.production.unchangedFilesOnServedMain));
}
async function reconcileHistoricalDela({read,readQueue,readMain,readLive,writeQueue}){
  const {nextPackage,observeMergedPackage,compareFileTrees}=require('./central-publication.cjs');
  const {snapshot}=require('./central-image-adoption.cjs');
  const [note,main,live]=await Promise.all([readQueue(),readMain(),readLive()]);
  const queue=JSON.parse(note.body.match(fence)[1]);nextPackage(queue);
  const item=queue.packages.find(row=>row.pr===identity.pr);
  if(!item||item.state==='published')return {state:'historical-dela-already-reconciled'};
  demand(hasIdentity(item)&&item.state==='awaiting_qa','Unexpected historical Dela queue identity');
  if(!sha(main)||main!==live)return {state:'historical-dela-awaiting-current-live'};
  const [pull,merge,candidate,receipt,baseTree,oldLive,nowLive,ancestor1,ancestor2]=await Promise.all([
    read('/pulls/742'),read('/git/commits/'+identity.merge),snapshot(read,identity.head),
    read('/issues/comments/'+identity.receiptComment),snapshot(read,identity.base),
    snapshot(read,identity.served),snapshot(read,main),
    read('/compare/'+identity.merge+'...'+identity.served),read('/compare/'+identity.served+'...'+main),
  ]);
  observeMergedPackage(item,{main:identity.merge,live:identity.merge,pr:pull,mergeCommit:merge,candidateCommit:candidate.commit});
  demand(receipt.id===identity.receiptComment && receipt.author_association==='OWNER' &&
    receipt.issue_url.endsWith('/issues/731') &&
    [identity.merge,identity.served,'**7/7 godkända**','`/dela`','`/dela/svenska/engelska`','exakt build-info före och efter'].every(s=>receipt.body.includes(s)),
    'Missing exact historical Dela browser receipt');
  demand(ancestor1.behind_by===0&&ancestor1.merge_base_commit?.sha===identity.merge&&
    ancestor2.behind_by===0&&ancestor2.merge_base_commit?.sha===identity.served,'Historical Dela ancestry mismatch');
  const delta=compareFileTrees(baseTree.tree,candidate.tree);
  demand(delta.files.length===identity.files.length&&identity.files.every(f=>
    delta.baseFiles.some(b=>b.path===f.path&&b.sha===f.before)&&
    delta.files.some(b=>b.filename===f.path&&b.sha===f.after&&b.status==='modified')),
    'Historical Dela exact delta mismatch');
  for(const tree of [oldLive.tree,nowLive.tree])
    demand(identity.files.every(f=>tree.tree.some(b=>b.path===f.path&&b.sha===f.after&&b.type==='blob')),
      'Historical Dela changed since the verified receipt');
  const updated={...queue,packages:queue.packages.map(row=>row===item?{...row,state:'published',production:productionReceipt(main)}:row)};
  nextPackage(updated);
  const body=note.body.replace(fence,()=>'```json\n'+serializeQueue(updated)+'\n```');
  demand(Buffer.byteLength(body)<=65536,'Queue size limit reached');
  const [freshNote,freshMain,freshLive]=await Promise.all([readQueue(),readMain(),readLive()]);
  demand(freshNote.body===note.body&&freshNote.updated_at===note.updated_at&&freshMain===main&&freshLive===main,'Historical Dela reconciliation race');
  await writeQueue(body);
  demand((await readQueue()).body===body,'Historical Dela queue write requires reconciliation');
  return {state:'historical-dela-reconciled',pr:742,merge:identity.merge,historicalServed:identity.served,currentServed:main,wroteMain:false};
}
module.exports={identity,productionReceipt,validHistoricalDela,reconcileHistoricalDela};
