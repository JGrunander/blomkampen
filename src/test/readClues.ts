import words from '../../content/source/clue-review-words-20261228.json';
import grammar from '../../content/source/clue-review-grammar-20261228.json';
import {formatEntryHint} from '@/content/hintOrthography';
import type {ContentEntry} from '@/content/validation';

type Field='hint'|'vagueHint';
const rows=new Map(([...words,...grammar] as {entryId:string;field:string;previous:string;reviewed:string}[]).map(row=>[row.entryId+':'+row.field,row]));

/** The older evidence text, or the text that replaced exactly that text in the clue review of 28 December 2026. */
export function latestClue(entry:ContentEntry,field:Field,text:string){
 const row=rows.get(entry.entryId+':'+field),format=(value:string)=>formatEntryHint(value,entry,entry.language);
 return row&&format(row.previous)===format(text)?format(row.reviewed):text;
}
export const latestClues=(entry:ContentEntry,pair:{hint:string;vagueHint:string})=>({
 hint:latestClue(entry,'hint',pair.hint),vagueHint:latestClue(entry,'vagueHint',pair.vagueHint),
});
export const clueReplacement=(entryId:string,field:Field)=>rows.get(entryId+':'+field);
/** Words in other languages keep the Swedish and English clues they were reviewed with. The build
 * stores such a copy only while it differs from the clue the Swedish or English word has now. */
export function withoutKeptCopies(entry:ContentEntry,saved:object):ContentEntry{
 const before=(saved as ContentEntry).hintTranslations??{},copies={...entry.hintTranslations};
 for(const language of ['sv','en'] as const)if(!before[language])delete copies[language];
 const {hintTranslations:_copies,...rest}=entry;
 return (Object.keys(copies).length?{...rest,hintTranslations:copies}:rest) as ContentEntry;
}
