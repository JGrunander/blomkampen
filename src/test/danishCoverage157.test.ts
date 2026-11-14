import {it,expect} from 'vitest';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
type Pair={hint:string;vagueHint:string};
const {comparePair}=require('../../scripts/audit-danish-coverage-157.cjs') as {comparePair:(expected:Pair,actual:Pair|null)=>string};
it('reconciles current source pairs without granting new language acceptance',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['scripts/audit-danish-coverage-157.cjs'],{encoding:'utf8'}));
 expect(r.categories).toBe(42);expect(r.verbs).toBe(133);expect(r.verbPairs).toBe(1596);expect(r.historicalContexts).toBe(265);expect(r.staleContexts).toEqual([]);expect(r.additionPairs).toBe(312);expect(r.staleAdditions).toEqual([]);
});
it('requires both actual clue texts to match their evidence',()=>{const p={hint:'Direct.',vagueHint:'Scene.'};expect(comparePair(p,{...p})).toBe('exact-source-match');expect(comparePair(p,{...p,vagueHint:'Changed.'})).toBe('changed-since-evidence');});
it('does not accept an ID or an empty clue as pair evidence',()=>{const p={hint:'Direct.',vagueHint:'Scene.'};expect(comparePair(p,null)).toBe('missing');expect(comparePair(p,{hint:'Direct.',vagueHint:' '})).toBe('missing');});
