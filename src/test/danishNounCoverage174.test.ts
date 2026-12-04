import {it,expect} from 'vitest';
import {execFileSync} from 'node:child_process';
it('resolves historical evidence for every current Danish noun pair without claiming new acceptance',()=>{
 const result=JSON.parse(execFileSync(process.execPath,['scripts/audit-danish-nouns-174.cjs'],{encoding:'utf8'}));
 expect(result.entries).toBe(963);
 expect(result.kinds).toEqual({noun:739,'proper-noun':224});
 expect(result.pairs).toBe(11556);
 expect(result.matched).toBe(11556);
 expect(result.unresolved).toBe(0);
 expect(result.fullyMatchedEntries).toBe(963);
 expect(result.categories).toBe(32);
 expect(result.newEntries).toBe(0);
 expect(result.newSemanticReviewedPairs).toBe(0);
 expect(result.wholeDanishAccepted).toBe(false);
});
