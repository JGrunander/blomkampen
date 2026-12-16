const test=require('node:test');
const assert=require('node:assert/strict');
const {effectiveImpact}=require('./qa-effective-impact.cjs');
const pair={hint:'old',vagueHint:'old vague'},replacement={hint:'new',vagueHint:'new vague'};
const e={entryId:'cat.sv',conceptId:'cat',language:'sv',acceptedAnswers:['KATT'],...pair};
const peer={entryId:'cat.en',conceptId:'cat',language:'en',acceptedAnswers:['CAT'],hint:'cat hint',vagueHint:'cat vague'};
const old={languageVariants:{sv:{},en:{}},entries:[e,peer]};
const next={...old,entries:[{...e,...replacement},peer]};
const plan={scope:'review-pending',entries:[{id:e.entryId,language:'sv',conceptId:'cat',answer:'KATT',before:pair,after:replacement}]};
const hint=(b,e,l)=>{const target=b.entries.find(r=>r.conceptId===e.conceptId&&r.language===l);return target?{hint:target.hint,vagueHint:target.vagueHint}:null};
const run=(a=old,b=next,h=hint)=>effectiveImpact(plan,a,b,h,x=>x);
test('native plus actual peer dependency are both covered',()=>{const p=run();assert.equal(p.scope,'native-clues');assert.equal(p.affected.length,2)});
test('unexpected structural change falls back',()=>assert.equal(run(old,{...next,entries:[{...next.entries[0],acceptedAnswers:['HUND']},peer]}).scope,'full'));
test('missing effective source change falls back',()=>assert.throws(()=>run(old,old),/P1: intended clue not effective/));
test('unrelated clue change falls back',()=>assert.equal(run(old,{...next,entries:[next.entries[0],{...peer,hint:'unexpected'}]}).scope,'full'));

test('redundant explicit storage with unchanged effective meaning is verified',()=>{
  const preserved={...peer,hintTranslations:{sv:pair}};
  const p=effectiveImpact(plan,old,{...next,entries:[next.entries[0],preserved]},(b,e,l)=>e.hintTranslations?.[l]||hint(b,e,l),x=>x);
  assert.equal(p.scope,'native-clues');assert.equal(p.stored[0].representationOnly,true);
});
test('unrelated or dormant wrong stored clue cannot narrow',()=>{
  const wrong={...peer,hintTranslations:{sv:{hint:'wrong',vagueHint:'wrong'}}};
  assert.equal(run(old,{...next,entries:[next.entries[0],wrong]}).scope,'full');
});
