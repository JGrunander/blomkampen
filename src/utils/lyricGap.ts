import {isWordSeparator} from './letterInput';

/** Preserve the lyric context; reveal only the letters of its missing word, including repeated occurrences. */
export function renderLyricGap(prompt:string|undefined,word:string,guessedLetters:Set<string>,gameOver=false):string|undefined{
 if(!prompt)return prompt;
 const letters=Array.from(word.normalize('NFC'));
 if(!gameOver&&!letters.some(c=>!isWordSeparator(c)&&guessedLetters.has(c)))return prompt;
 const missing=letters.map(c=>isWordSeparator(c)||guessedLetters.has(c)||gameOver?c:'＿').join('');
 return prompt.replace(/＿+/gu,missing);
}
