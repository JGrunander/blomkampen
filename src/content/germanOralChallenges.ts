import germanPictures from "./soundPlay/de.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

// German Bornholmslek source challenges. The explicit /z/ onset of Sonne/Socke/
// Seife/Salat and /ʃ/ in Sch- refer to standard German spoken phonemes.
// Actual de-DE TTS, independent native review, child image interpretation,
// normal browser play and iPad acceptance are NOT yet approved.
export const germanChallengePictureOverrides:Record<string,string> = {
  "Boot": "🛥️",
  "Tasche": "👜",
  "Lampe": "💡",
  "Tür": "🚪",
  "Schuh": "👞",
  "Kanne": "🫖",
  "Jacke": "🧥",
  "Zahn": "🦷",
  "Flocke": "❄️",
  "Melone": "🍈"
};
const pictures:Record<string,string>=germanPictures as Record<string,string>;
export const germanChallengePicture=(word:string):string|undefined=>germanChallengePictureOverrides[word]??pictures[word];
const firstPhoneme:Record<string,string>={
  "Schaf": "ʃ",
  "Schiff": "ʃ",
  "Katze": "k",
  "Schere": "ʃ",
  "Schule": "ʃ",
  "Hund": "h",
  "Schlange": "ʃ",
  "Maus": "m",
  "Schwein": "ʃ",
  "Sonne": "z",
  "Kuh": "k",
  "Kind": "k",
  "Kuchen": "k",
  "Kamel": "k",
  "Kalender": "k",
  "Fisch": "f",
  "Käse": "k",
  "Ball": "b",
  "Hase": "h",
  "Haus": "h",
  "Hand": "h",
  "Mond": "m",
  "Mütze": "m",
  "Mango": "m",
  "Fuchs": "f",
  "Feder": "f",
  "Feuer": "f",
  "Bär": "b",
  "Baum": "b",
  "Brot": "b",
  "Löwe": "l",
  "Lupe": "l",
  "Leiter": "l",
  "Lama": "l",
  "Ente": "ɛ",
  "Socke": "z",
  "Seife": "z",
  "Salat": "z",
  "Tiger": "t",
  "Tulpe": "t",
  "Taube": "t",
  "Tomate": "t",
  "Panda": "p",
  "Paket": "p",
  "Papagei": "p",
  "Pinguin": "p"
};
const onsetRows = [
  [
    "Schaf",
    "Schiff",
    "Katze",
    "ʃ",
    "k"
  ],
  [
    "Schere",
    "Schule",
    "Hund",
    "ʃ",
    "h"
  ],
  [
    "Schlange",
    "Schaf",
    "Maus",
    "ʃ",
    "m"
  ],
  [
    "Schwein",
    "Schiff",
    "Sonne",
    "ʃ",
    "z"
  ],
  [
    "Katze",
    "Kuh",
    "Hund",
    "k",
    "h"
  ],
  [
    "Kind",
    "Kuchen",
    "Maus",
    "k",
    "m"
  ],
  [
    "Kamel",
    "Kalender",
    "Fisch",
    "k",
    "f"
  ],
  [
    "Käse",
    "Katze",
    "Ball",
    "k",
    "b"
  ],
  [
    "Hund",
    "Hase",
    "Katze",
    "h",
    "k"
  ],
  [
    "Haus",
    "Hand",
    "Sonne",
    "h",
    "z"
  ],
  [
    "Maus",
    "Mond",
    "Fisch",
    "m",
    "f"
  ],
  [
    "Mütze",
    "Mango",
    "Katze",
    "m",
    "k"
  ],
  [
    "Fisch",
    "Fuchs",
    "Hase",
    "f",
    "h"
  ],
  [
    "Feder",
    "Feuer",
    "Maus",
    "f",
    "m"
  ],
  [
    "Ball",
    "Bär",
    "Fisch",
    "b",
    "f"
  ],
  [
    "Baum",
    "Brot",
    "Sonne",
    "b",
    "z"
  ],
  [
    "Löwe",
    "Lupe",
    "Katze",
    "l",
    "k"
  ],
  [
    "Leiter",
    "Lama",
    "Ente",
    "l",
    "ɛ"
  ],
  [
    "Sonne",
    "Socke",
    "Schaf",
    "z",
    "ʃ"
  ],
  [
    "Seife",
    "Salat",
    "Katze",
    "z",
    "k"
  ],
  [
    "Tiger",
    "Tulpe",
    "Hund",
    "t",
    "h"
  ],
  [
    "Taube",
    "Tomate",
    "Schere",
    "t",
    "ʃ"
  ],
  [
    "Panda",
    "Paket",
    "Maus",
    "p",
    "m"
  ],
  [
    "Papagei",
    "Pinguin",
    "Ball",
    "p",
    "b"
  ]
] as const;
const removalRows = [
  [
    "Baumhaus",
    "Baum",
    "Haus",
    "Katze",
    "Sonne"
  ],
  [
    "Vogelhaus",
    "Vogel",
    "Haus",
    "Kuh",
    "Ball"
  ],
  [
    "Schneemann",
    "Schnee",
    "Mann",
    "Maus",
    "Panda"
  ],
  [
    "Fußball",
    "Fuß",
    "Ball",
    "Hund",
    "Bär"
  ],
  [
    "Schneeball",
    "Schnee",
    "Ball",
    "Kuchen",
    "Haus"
  ],
  [
    "Eisbär",
    "Eis",
    "Bär",
    "Kuh",
    "Hund"
  ],
  [
    "Hausboot",
    "Haus",
    "Boot",
    "Katze",
    "Baum"
  ],
  [
    "Handtasche",
    "Hand",
    "Tasche",
    "Ball",
    "Vogel"
  ],
  [
    "Tischlampe",
    "Tisch",
    "Lampe",
    "Kuh",
    "Ball"
  ],
  [
    "Haustür",
    "Haus",
    "Tür",
    "Baum",
    "Maus"
  ],
  [
    "Handschuh",
    "Hand",
    "Schuh",
    "Katze",
    "Fisch"
  ],
  [
    "Apfelkuchen",
    "Apfel",
    "Kuchen",
    "Panda",
    "Haus"
  ],
  [
    "Käsebrot",
    "Käse",
    "Brot",
    "Bär",
    "Hund"
  ],
  [
    "Hauskatze",
    "Haus",
    "Katze",
    "Baum",
    "Mond"
  ],
  [
    "Teekanne",
    "Tee",
    "Kanne",
    "Schiff",
    "Ball"
  ],
  [
    "Regenjacke",
    "Regen",
    "Jacke",
    "Maus",
    "Kuh"
  ],
  [
    "Milchzahn",
    "Milch",
    "Zahn",
    "Hund",
    "Brot"
  ],
  [
    "Schneeflocke",
    "Schnee",
    "Flocke",
    "Kuchen",
    "Haus"
  ],
  [
    "Wassermelone",
    "Wasser",
    "Melone",
    "Kamel",
    "Baum"
  ]
] as const;
export const germanOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([first,second,different,sameSound,otherSound],index):SoundPlayRound=>[
 "Welches Wort beginnt mit einem anderen Laut?",different,[first,second,different],
 {stage:"oddOnset",oralTaskId:"de-odd-onset-"+String(index+1).padStart(3,"0"),
 answerExplanation:first+" und "+second+" beginnen mit dem Laut /"+sameSound+"/. "+different+" beginnt mit /"+otherSound+"/."}
]);
export const germanRemovePartRounds:SoundPlayRound[]=removalRows.map(([whole,removed,remaining,wrong1,wrong2],index):SoundPlayRound=>[
 "Nimm einen Wortteil weg",remaining,[remaining,wrong1,wrong2],
 {stage:"removePart",oralTaskId:"de-remove-part-"+String(index+1).padStart(3,"0"),
 compoundWord:whole,removedPart:removed,
 answerExplanation:"Von „"+whole+"“ nehmen wir „"+removed+"“ weg. Übrig bleibt „"+remaining+"“."}
]);
export function germanChallengeSpokenPrompt(round:SoundPlayRound):string|undefined{
 if(round[3]?.stage==="oddOnset")return "Hör zu: "+round[2].join(" … ")+". Welches Wort beginnt mit einem anderen Laut?";
 if(round[3]?.stage==="removePart")return "Hör das zusammengesetzte Wort „"+round[3].compoundWord+"“. Nimm „"+round[3].removedPart+"“ weg. Welches Wort bleibt übrig?";
 return undefined;
}
export function germanChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const round of [...germanOddOnsetRounds,...germanRemovePartRounds]){
  const [,answer,options,meta]=round;
  if(options.length!==3||new Set(options).size!==3||!options.includes(answer)||
     !options.every(w=>Boolean(germanChallengePicture(w)))||
     new Set(options.map(germanChallengePicture)).size!==3||
     !meta?.oralTaskId||ids.has(meta.oralTaskId)||
     !meta.answerExplanation||!germanChallengeSpokenPrompt(round))throw Error("Invalid German oral source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&meta.compoundWord!==meta.removedPart+answer[0].toLocaleLowerCase("de-DE")+answer.slice(1))throw Error("Invalid German part removal");
 }
 for(const [a,b,c,s,d] of onsetRows)if(firstPhoneme[a]!==s||firstPhoneme[b]!==s||firstPhoneme[c]!==d||s===d)throw Error("Invalid German first phonemes");
 return {odd:germanOddOnsetRounds.length,removal:germanRemovePartRounds.length};
}
