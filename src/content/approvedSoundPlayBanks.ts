import {categoriesFor,readApprovedSoundPlayBanks} from "./soundPlayBankRegistry";
import type {ContentLanguage} from "./validation";
// Only explicit approved files; never pending-review or test fixtures.
const banks=import.meta.glob<unknown>("./soundPlay/approved-banks/*.json",{eager:true,import:"default"});
export const approvedSoundPlayBankEntries=readApprovedSoundPlayBanks(banks);
export const approvedCategoriesFor=(language:ContentLanguage)=>categoriesFor(approvedSoundPlayBankEntries,language);
