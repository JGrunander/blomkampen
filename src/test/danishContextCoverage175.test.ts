import {it,expect} from 'vitest';
import {execFileSync} from 'node:child_process';
it('traces4740 context pairs and preserves42-category evidence without claiming language acceptance',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['scripts/audit-danish-contexts-175.cjs'],{encoding:'utf8'}));
 expect(r.entries).toBe(395);expect(r.pairs).toBe(4740);expect(r.matched).toBe(4740);expect(r.unresolved).toBe(0);expect(r.fullyMatchedEntries).toBe(395);
 expect(r.kinds).toEqual({'character-image':34,'building-image':55,'grammar-completion':210,'nursery-lyric':96});
 expect(r.combinedCategories).toBe(42);expect(r.newEntries).toBe(0);expect(r.newSemanticReviewedPairs).toBe(0);expect(r.wholeDanishAccepted).toBe(false);
});
