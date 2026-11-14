import pictureBank from "./soundPlay/fr.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// Franska utkast. Real fr-FR TTS, fonologi, barnbilder, rättigheter, webbläsare
// och iPad har INTE godkänts. Ikonerna används bara i Bornholmslek.
export const frenchChallengePictureOverrides:Record<string,string>={
  "monnaie": "🪙",
  "clés": "🔑🔑",
  "bagages": "🧳🧳",
  "documents": "📄📄",
  "linge": "🧺",
  "vaisselle": "🍽️",
  "cheveux": "👩‍🦱",
  "neige": "❄️",
  "mouches": "🪰🪰",
  "ongles": "💅"
};
const pictures:Record<string,string>=pictureBank as Record<string,string>;
export const frenchChallengePicture=(word:string)=>frenchChallengePictureOverrides[word]??pictures[word];
const initial:Record<string,string>={
  "chat": "ʃ",
  "chien": "ʃ",
  "chapeau": "ʃ",
  "chaise": "ʃ",
  "cheval": "ʃ",
  "chenille": "ʃ",
  "souris": "s",
  "soleil": "s",
  "sac": "s",
  "serpent": "s",
  "pomme": "p",
  "poisson": "p",
  "papillon": "p",
  "panda": "p",
  "pain": "p",
  "lapin": "l",
  "lune": "l",
  "lion": "l",
  "maison": "m",
  "moto": "m",
  "mouton": "m",
  "miroir": "m",
  "vélo": "v",
  "voiture": "v",
  "vache": "v",
  "fourmi": "f",
  "fusée": "f",
  "flûte": "f",
  "guitare": "g",
  "gorille": "g",
  "ballon": "b",
  "banane": "b",
  "bateau": "b",
  "baleine": "b",
  "cochon": "k",
  "carotte": "k",
  "canard": "k",
  "crocodile": "k",
  "nez": "n",
  "nuage": "n"
};
const onsetRows=[
  [
    "chat",
    "chien",
    "lune",
    "ʃ",
    "l"
  ],
  [
    "chapeau",
    "chaise",
    "poisson",
    "ʃ",
    "p"
  ],
  [
    "cheval",
    "chenille",
    "soleil",
    "ʃ",
    "s"
  ],
  [
    "souris",
    "soleil",
    "chat",
    "s",
    "ʃ"
  ],
  [
    "sac",
    "serpent",
    "maison",
    "s",
    "m"
  ],
  [
    "pomme",
    "poisson",
    "lune",
    "p",
    "l"
  ],
  [
    "papillon",
    "panda",
    "chien",
    "p",
    "ʃ"
  ],
  [
    "pain",
    "pomme",
    "vache",
    "p",
    "v"
  ],
  [
    "lapin",
    "lune",
    "vélo",
    "l",
    "v"
  ],
  [
    "lion",
    "lapin",
    "carotte",
    "l",
    "k"
  ],
  [
    "maison",
    "moto",
    "pomme",
    "m",
    "p"
  ],
  [
    "mouton",
    "miroir",
    "sac",
    "m",
    "s"
  ],
  [
    "vélo",
    "voiture",
    "chat",
    "v",
    "ʃ"
  ],
  [
    "vache",
    "voiture",
    "souris",
    "v",
    "s"
  ],
  [
    "fourmi",
    "fusée",
    "chien",
    "f",
    "ʃ"
  ],
  [
    "flûte",
    "fourmi",
    "ballon",
    "f",
    "b"
  ],
  [
    "guitare",
    "gorille",
    "carotte",
    "g",
    "k"
  ],
  [
    "ballon",
    "banane",
    "chat",
    "b",
    "ʃ"
  ],
  [
    "bateau",
    "baleine",
    "maison",
    "b",
    "m"
  ],
  [
    "cochon",
    "carotte",
    "chien",
    "k",
    "ʃ"
  ],
  [
    "canard",
    "crocodile",
    "soleil",
    "k",
    "s"
  ],
  [
    "nez",
    "nuage",
    "lion",
    "n",
    "l"
  ]
] as const;
const removalRows=[
  [
    "porte-monnaie",
    "porte",
    "monnaie",
    "chat",
    "pomme"
  ],
  [
    "porte-clés",
    "porte",
    "clés",
    "chien",
    "lapin"
  ],
  [
    "porte-savon",
    "porte",
    "savon",
    "vélo",
    "maison"
  ],
  [
    "porte-bébé",
    "porte",
    "bébé",
    "lion",
    "carotte"
  ],
  [
    "porte-bagages",
    "porte",
    "bagages",
    "ballon",
    "fourmi"
  ],
  [
    "porte-documents",
    "porte",
    "documents",
    "moto",
    "panda"
  ],
  [
    "lave-linge",
    "lave",
    "linge",
    "souris",
    "bateau"
  ],
  [
    "lave-vaisselle",
    "lave",
    "vaisselle",
    "chat",
    "banane"
  ],
  [
    "sèche-cheveux",
    "sèche",
    "cheveux",
    "lune",
    "cochon"
  ],
  [
    "chasse-neige",
    "chasse",
    "neige",
    "papillon",
    "pomme"
  ],
  [
    "chasse-mouches",
    "chasse",
    "mouches",
    "lapin",
    "soleil"
  ],
  [
    "presse-citron",
    "presse",
    "citron",
    "vache",
    "maison"
  ],
  [
    "taille-crayon",
    "taille",
    "crayon",
    "cheval",
    "panda"
  ],
  [
    "coupe-ongles",
    "coupe",
    "ongles",
    "banane",
    "lion"
  ],
  [
    "garde-robe",
    "garde",
    "robe",
    "canard",
    "soleil"
  ],
  [
    "grille-pain",
    "grille",
    "pain",
    "chien",
    "carotte"
  ],
  [
    "cache-nez",
    "cache",
    "nez",
    "bateau",
    "souris"
  ],
  [
    "pare-soleil",
    "pare",
    "soleil",
    "chien",
    "ballon"
  ]
] as const;
const cap=(w:string)=>w[0].toLocaleUpperCase("fr-FR")+w.slice(1);
export const frenchOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([a,b,different,samePhoneme,differentPhoneme],i):SoundPlayRound=>[
 "Quel mot commence par un son différent ?",different,[a,b,different],
 {stage:"oddOnset",oralTaskId:"fr-odd-onset-"+String(i+1).padStart(3,"0"),
 answerExplanation:cap(a)+" et "+b+" commencent par le son /"+samePhoneme+"/. "+cap(different)+" commence par le son /"+differentPhoneme+"/."}
]);
export const frenchRemovePartRounds:SoundPlayRound[]=removalRows.map(([whole,removed,remaining,wrong1,wrong2],i):SoundPlayRound=>[
 "Enlève une partie",remaining,[remaining,wrong1,wrong2],
 {stage:"removePart",oralTaskId:"fr-remove-part-"+String(i+1).padStart(3,"0"),
 compoundWord:whole,removedPart:removed,
 answerExplanation:"Si on enlève « "+removed+" » de « "+whole+" », il reste « "+remaining+" »."}
]);
export function frenchChallengeSpokenPrompt(round:SoundPlayRound):string|undefined{
 if(round[3]?.stage==="oddOnset")return "Écoute les mots : "+round[2].map(cap).join(" … ")+". Quel mot commence par un son différent ?";
 if(round[3]?.stage==="removePart")return "Écoute le mot « "+round[3].compoundWord+" ». Enlève « "+round[3].removedPart+" ». Quel mot reste ?";
 return undefined;
}
export function frenchChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const round of [...frenchOddOnsetRounds,...frenchRemovePartRounds]){
  const [,answer,options,meta]=round;
  if(options.length!==3||new Set(options).size!==3||!options.includes(answer)||!options.every(w=>Boolean(frenchChallengePicture(w)))||new Set(options.map(frenchChallengePicture)).size!==3||!meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!frenchChallengeSpokenPrompt(round))throw Error("Invalid French oral source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&meta.compoundWord!==meta.removedPart+"-"+answer)throw Error("Invalid French subtraction");
 }
 for(const [a,b,c,s,d] of onsetRows)if(initial[a]!==s||initial[b]!==s||initial[c]!==d||s===d)throw Error("Invalid French first phonemes");
 return {odd:frenchOddOnsetRounds.length,removal:frenchRemovePartRounds.length};
}
