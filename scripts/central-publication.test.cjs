'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { nextPackage, evaluate } = require('./central-publication.cjs');

const main = 'a'.repeat(40), head = 'b'.repeat(40);
const first = { id:'clues', pr:738, owner:':16', base:main, head, state:'queued', contentIds:['clue:sv:one'],
  evidence:{regressionBaseArtifact:1,regressionCandidateArtifact:2,regressionFindings:0,
    targetedSurfaces:['/','/dela/alla-ord'],receiptComment:3} };
const second = {...first,id:'teacher',pr:739,owner:':46',state:'awaiting_qa',contentIds:['teacher:sv']};
const queue = {schemaVersion:1,packages:[first,second]};
const evidence = { main,live:main,pr:{number:738,state:'open',head:{sha:head},base:{ref:'main',sha:main},mergeable:true},
  checks:['validate-and-test','word-bank-qa','Workers Builds: blomkampen'].map(name=>({name,head_sha:head,conclusion:'success'})),
  baseReport:{id:1,workflow_run:{head_sha:main}},candidateReport:{id:2,workflow_run:{head_sha:head}},
  receipt:{id:3,issue_url:'https://api.github.com/repos/JGrunander/blomkampen/issues/738',body:main+' '+head} };
const update = first => ({...queue,packages:[first,second]});

test('first queued package is read without consuming it', () => {
  const copy = structuredClone(queue);
  assert.equal(evaluate(queue,evidence).state,'qa-ready-dry-run');
  assert.equal(evaluate(queue,evidence).contentCount,1);
  assert.deepEqual(queue,copy);
});
test('a replaced or cancelled waiting run does not drop the durable first row', () => {
  assert.equal(nextPackage(queue).pr,738);
  assert.equal(evaluate(update({...first,state:'awaiting_live'})).pr,738);
  assert.equal(evaluate(update({...first,state:'awaiting_live'})).state,'awaiting_live');
});
test('second package requires full production receipt on both surfaces', () => {
  const production={pr:738,head,merge:'c'.repeat(40),surfaces:['/']};
  assert.throws(()=>nextPackage(update({...first,state:'published',production})),/receipt is incomplete/);
  production.surfaces.push('/dela/alla-ord');
  assert.equal(nextPackage(update({...first,state:'published',production})).pr,739);
});
test('duplicate content cannot enter the queue', () => {
  assert.throws(()=>nextPackage({...queue,packages:[first,{...second,contentIds:first.contentIds}]}),/Duplicate/);
});
test('changes to main, deployment, or candidate head stop the dry run', () => {
  assert.throws(()=>evaluate(queue,{...evidence,main:'c'.repeat(40)}),/base changed/);
  assert.throws(()=>evaluate(queue,{...evidence,live:'c'.repeat(40)}),/base changed/);
  assert.throws(()=>evaluate(queue,{...evidence,pr:{...evidence.pr,head:{sha:'c'.repeat(40)}}}),/base changed/);
});
test('stale or failed checks, missing artifacts and wrong receipt are rejected', () => {
  assert.throws(()=>evaluate(queue,{...evidence,checks:evidence.checks.slice(1)}),/successful check/);
  assert.throws(()=>evaluate(queue,{...evidence,candidateReport:{...evidence.candidateReport,expired:true}}),/regression evidence/);
  assert.throws(()=>evaluate(queue,{...evidence,receipt:{...evidence.receipt,issue_url:'x/issues/739'}}),/QA receipt/);
});
