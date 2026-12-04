import source from '../../content/source/popculture-image-questions-2026-10-31.json';
import type {ContentPackage} from './validation';

const reviewed=new Map(source.entries.map(entry=>[entry.entryId,entry]));
/** Apply the authoritative reviewed clues to checked-in publication snapshots too.
 * The content build regenerates published.json from the equally updated shard.
 * Never touch teacher entries, other exercise types, identities, answers or levels.
 */
export function applyCharacterClues(bank:ContentPackage):ContentPackage {
  return {...bank,entries:bank.entries.map(entry=>{
    const replacement=reviewed.get(entry.entryId);
    if(!replacement||entry.exerciseType!=='character-image'||
      entry.conceptId!==replacement.conceptId||entry.language!==replacement.language||
      entry.requiredMediaId!==replacement.requiredMediaId)return entry;
    return {...entry,hint:replacement.hint,vagueHint:replacement.vagueHint};
  })};
}
