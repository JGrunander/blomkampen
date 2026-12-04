import {it,expect} from 'vitest';
import {execFileSync} from 'node:child_process';
it('reconciles1464 actual pairs across current categories without inflating review or acceptance',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['scripts/audit-danish-adjectives-169.cjs'],{encoding:'utf8'}));
 expect(r.categories).toBe(42);expect(r.categoriesWithAdjectives).toBeGreaterThan(0);expect(r.adjectives).toBe(122);expect(r.pairs).toBe(1464);expect(r.newEntries).toBe(0);expect(r.newSemanticReviewedPairs).toBe(0);expect(r.wholeDanishAccepted).toBe(false);expect(r.allCategoriesRemainOpen).toBe(true);
});
