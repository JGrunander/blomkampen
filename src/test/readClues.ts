import words from '../../content/source/clue-review-words-20261228.json';
import british from '../../content/source/british-answer-words.json';
import grammar from '../../content/source/clue-review-grammar-20261228.json';
import {formatEntryHint} from '@/content/hintOrthography';
import round3 from '../../content/source/clue-review-round3-20261229.json';
import type {ContentEntry} from '@/content/validation';

type Field='hint'|'vagueHint';
type Row={entryId:string;field:string;previous:string;reviewed:string};
// In the order the build applies them: a later file starts from the text of an earlier one.
const reviews=[words,grammar,british.clues,round3] as Row[][];
const rows=reviews.map(list=>new Map(list.map(row=>[row.entryId+':'+row.field,row])));
const answers=new Map(british.words.map(row=>[row.entryId,row]));

/** The older evidence text, or the text that replaced exactly that text in the clue review of 28 December 2026. */
export function latestClue(entry:ContentEntry,field:Field,text:string){
 const format=(value:string)=>formatEntryHint(value,entry,entry.language);
 for(const review of rows){
  const row=review.get(entry.entryId+':'+field);
  if(row&&format(row.previous)===format(text))text=format(row.reviewed);
 }
 return text;
}
/** The older answer word, or the British word that replaced exactly that word. */
export function latestAnswer(entryId:string,word:string){
 const row=answers.get(entryId);
 return row?.american===word?row.british:word;
}
export const latestClues=(entry:ContentEntry,pair:{hint:string;vagueHint:string})=>({
 hint:latestClue(entry,'hint',pair.hint),vagueHint:latestClue(entry,'vagueHint',pair.vagueHint),
});
/** From the first replaced text to the text used now, also when a clue has been rewritten in several rounds. */
export function clueReplacement(entryId:string,field:Field):Row|undefined{
 const found=rows.flatMap(review=>review.get(entryId+':'+field)??[]);
 return found.length?{...found[0],reviewed:found[found.length-1].reviewed}:undefined;
}
/** Words in other languages keep the Swedish and English clues they were reviewed with. The build
 * stores such a copy only while it differs from the clue the Swedish or English word has now. */
export function withoutKeptCopies(entry:ContentEntry,saved:object):ContentEntry{
 const before=(saved as ContentEntry).hintTranslations??{},copies={...entry.hintTranslations};
 for(const language of ['sv','en'] as const)if(!before[language])delete copies[language];
 const {hintTranslations:_copies,...rest}=entry;
 return (Object.keys(copies).length?{...rest,hintTranslations:copies}:rest) as ContentEntry;
}
