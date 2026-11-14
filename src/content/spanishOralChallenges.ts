import pictureBank from "./soundPlay/es.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// Individually selected es-ES oral questions. Native listening, child image,
// rights, browser and iPad acceptance are still OPEN. These provisional icons
// do not extend the normal positional-memory Spanish picture bank.
export const spanishChallengePictureOverrides:Record<string,string>={"césped":"🌱🌱","platos":"🍽️🍽️","latas":"🥫🥫","pájaros":"🐦🐦","gotas":"💧💧","aviones":"✈️✈️","moscas":"🪰🪰","patatas":"🥔🥔","botas":"🥾🥾","fotos":"🖼️🖼️","uñas":"💅"};
const bank:Record<string,string>=pictureBank as Record<string,string>;
export const spanishChallengePicture=(word:string)=>spanishChallengePictureOverrides[word]??bank[word];
const onsetRows=[["gato","gallo","luna","/g/","/l/"],["casa","conejo","perro","/k/","/p/"],["coche","coco","silla","/k/","/s/"],["pato","pera","flor","/p/","/f/"],["pelota","pez","mano","/p/","/m/"],["mano","manzana","tigre","/m/","/t/"],["luna","limón","oso","/l/","/o/"],["león","lobo","gato","/l/","/g/"],["sol","sopa","pato","/s/","/p/"],["silla","serpiente","libro","/s/","/l/"],["tigre","tomate","luna","/t/","/l/"],["tambor","tortuga","gato","/t/","/g/"],["flor","fresa","luna","/f/","/l/"],["foca","fuego","pato","/f/","/p/"],["barco","boca","sol","/b/","/s/"],["nariz","nube","gato","/n/","/g/"]] as const;
const removeRows=[["girasol","gira","sol","pato","mano"],["cortacésped","corta","césped","gato","libro"],["lavaplatos","lava","platos","luna","perro"],["abrelatas","abre","latas","vaca","casa"],["espantapájaros","espanta","pájaros","gato","silla"],["cuentagotas","cuenta","gotas","tigre","libro"],["portaaviones","porta","aviones","casa","pez"],["matamoscas","mata","moscas","luna","tomate"],["pelapatatas","pela","patatas","gato","tigre"],["limpiabotas","limpia","botas","mono","sol"],["portafotos","porta","fotos","perro","flor"],["cortauñas","corta","uñas","lobo","pato"]] as const;
const cap=(word:string)=>word[0].toLocaleUpperCase("es-ES")+word.slice(1);
export const spanishOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([first,second,odd,same,different],i):SoundPlayRound=>[
 "¿Qué palabra empieza con un sonido diferente?",odd,[first,second,odd],
 {stage:"oddOnset",oralTaskId:`es-odd-onset-${String(i+1).padStart(3,"0")}`,
 answerExplanation:`${cap(first)} y ${second} empiezan con el sonido ${same}. ${cap(odd)} empieza con ${different}.`}
]);
export const spanishRemovePartRounds:SoundPlayRound[]=removeRows.map(([whole,part,answer,wrong1,wrong2],i):SoundPlayRound=>[
 "Quita una parte",answer,[answer,wrong1,wrong2],
 {stage:"removePart",oralTaskId:`es-remove-part-${String(i+1).padStart(3,"0")}`,
 compoundWord:whole,removedPart:part,
 answerExplanation:`Si quitamos «${part}» de «${whole}», queda «${answer}».`}
]);
export function spanishChallengeSpokenPrompt(round:SoundPlayRound):string|undefined {
 if(round[3]?.stage==="oddOnset")return `Escucha las palabras: ${round[2].map(cap).join(" … ")}. ¿Qué palabra empieza con un sonido diferente?`;
 if(round[3]?.stage==="removePart")return `Escucha la palabra «${round[3].compoundWord}». Quita «${round[3].removedPart}». ¿Qué palabra queda?`;
 return undefined;
}
export function spanishChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const r of [...spanishOddOnsetRounds,...spanishRemovePartRounds]){
  const [,answer,choices,meta]=r;
  if(choices.length!==3||new Set(choices).size!==3||!choices.includes(answer)||
    !choices.every(word=>Boolean(spanishChallengePicture(word)))||
    new Set(choices.map(spanishChallengePicture)).size!==3||
    !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||
    !spanishChallengeSpokenPrompt(r))throw Error("Invalid Spanish challenge source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&(!meta.compoundWord||!meta.removedPart||
     !meta.compoundWord.startsWith(meta.removedPart)||
     meta.compoundWord.slice(meta.removedPart.length)!==answer))throw Error("Invalid compound subtraction");
 }
 for(const [a,b,c,s,d] of onsetRows)if(s===d||new Set([a,b,c]).size!==3)throw Error("Invalid phoneme group");
 return {odd:spanishOddOnsetRounds.length,removal:spanishRemovePartRounds.length};
}
