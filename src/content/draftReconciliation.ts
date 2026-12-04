import type {ContentPackage} from './validation';

export interface DraftDifference {key:string; label:string; local:unknown; current:unknown;}
const stable=(value:unknown):string=>JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
/** Without a stored base snapshot, every differing record needs an explicit choice. */
export function draftDifferences(local:ContentPackage,current:ContentPackage):DraftDifference[]{
 const differences:DraftDifference[]=[];
 const entries=new Map(current.entries.map(e=>[e.entryId,e]));
 const categories=new Map(current.categories.map(c=>[c.id,c]));
 for(const entry of local.entries){const latest=entries.get(entry.entryId);if(stable(entry)!==stable(latest))differences.push({key:'entry:'+entry.entryId,label:`${entry.language} · ${entry.displayWord} · ${entry.entryId}`,local:entry,current:latest??null});}
 for(const category of local.categories){const latest=categories.get(category.id);if(stable(category)!==stable(latest))differences.push({key:'category:'+category.id,label:`Kategori · ${category.labels.sv}`,local:category,current:latest??null});}
 return differences;
}
/** Start from the current bank. Only explicitly selected local records are reapplied. */
export function reconcileDraft(local:ContentPackage,current:ContentPackage,selected:ReadonlySet<string>):ContentPackage{
 const entries=new Map(current.entries.map(e=>[e.entryId,e]));
 const categories=new Map(current.categories.map(c=>[c.id,c]));
 for(const c of local.categories)if(selected.has('category:'+c.id))categories.set(c.id,{...c,labels:{...categories.get(c.id)?.labels,...c.labels}});
 for(const e of local.entries)if(selected.has('entry:'+e.entryId))entries.set(e.entryId,{...e,reviewStatus:'draft'});
 return {...current,entries:[...entries.values()],categories:[...categories.values()]};
}
