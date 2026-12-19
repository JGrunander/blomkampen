'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { hasGeneralProbe, validGeneralReceipt } = require('./central-general-production.cjs');

const base='a'.repeat(40),head='b'.repeat(40),merge='c'.repeat(40);
const item={
  id:'design-1',pr:800,base,head,state:'queued',owner:'JGrunander',
  contentIds:['design:home','game:teacher'],
  dependsOn:[],
  integrationManifest:{kind:'general-package',files:[
    {path:'src/index.css',before:base,after:head},
  ]},
  productionManifest:{routes:['/','/dela/spraklekar','/lärarlage']},
};

test('general package requires an explicit route manifest',()=>{
  assert.equal(hasGeneralProbe(item),true);
  assert.equal(hasGeneralProbe({...item,productionManifest:{routes:[]}}),false);
  assert.equal(hasGeneralProbe({...item,productionManifest:{routes:['not-a-route']}}),false);
});

test('general production receipt requires exact merge and mobile tablet desktop evidence',()=>{
  const receipt={
    kind:'general-browser-production',pr:item.pr,head,merge,servedBefore:merge,servedAfter:merge,
    contentIds:item.contentIds,runId:123,
    probes:item.productionManifest.routes.map(route=>({
      route,commit:merge,loaded:true,visible:true,mobile:true,tablet:true,desktop:true,
    })),
  };
  assert.equal(validGeneralReceipt({...item,state:'published',production:receipt}),true);
  assert.equal(validGeneralReceipt({...item,production:{...receipt,merge:base}}),false);
  assert.equal(validGeneralReceipt({...item,production:{...receipt,
    probes:receipt.probes.map((probe,i)=>i===0?{...probe,desktop:false}:probe)}}),false);
  assert.equal(validGeneralReceipt({...item,production:{...receipt,runId:0}}),false);
});
