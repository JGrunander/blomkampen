export const SWEDISH_HAND_ALPHABET=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'];
const columns=[12,259,510,766,1021,1278,1525];
const rows=[6,242,466,672,854,1016];
// Tight masks cover only the printed glyphs; broad masks can cut the hand or arrows.
const printedLabels=[
 [180,20,65,77],[430,20,61,77],[684,20,65,77],[940,20,64,77],[1198,20,65,77],[1452,15,65,82],
 [177,255,66,68],[426,255,68,68],[695,255,53,68],[948,255,57,68],[1191,250,72,73],[1449,250,67,73],
 [165,478,81,65],[427,478,67,65],[680,478,68,65],[940,478,65,65],[1194,478,70,65],[1452,478,68,65],
 [195,680,53,65],[428,680,62,65],[687,680,65,65],[939,680,66,65],[1169,678,97,70],[1447,680,73,65],
 [196,865,53,68],[429,865,63,68],[685,861,66,72],[943,861,64,72],[1194,860,69,74],
];
export function handAlphabetCell(letter:string){
 const index=SWEDISH_HAND_ALPHABET.indexOf(letter.normalize('NFC').toUpperCase());
 if(index<0)return null;
 const column=index%6,row=Math.floor(index/6),x=columns[column]+4,y=rows[row]+4;
 const width=columns[column+1]-columns[column]-8,height=rows[row+1]-rows[row]-8;
 const [maskX,maskY,maskWidth,maskHeight]=printedLabels[index];
 return {letter:SWEDISH_HAND_ALPHABET[index],x,y,width,height,maskX,maskY,maskWidth,maskHeight};
}
export const handAlphabetMediaIds=SWEDISH_HAND_ALPHABET.map(letter=>'sv-handalphabet.'+letter);
