export const buildingMedia: Readonly<Record<string, string>> = {
  "building.eiffel": "/buildings/eiffel.svg",
  "building.big-ben": "/buildings/big-ben.svg",
  "building.taj-mahal": "/buildings/taj-mahal.svg",
  "building.sydney-opera": "/buildings/sydney-opera.svg",
  "building.colosseum": "/buildings/colosseum.svg",
  "building.pisa": "/buildings/pisa.svg",
  "building.stockholm-hall": "/buildings/stockholm-hall.svg",
  "building.turning-torso": "/buildings/turning-torso.svg",
  "building.sagrada": "/buildings/sagrada.svg",
  "building.burj-khalifa": "/buildings/burj-khalifa.svg",
  "building.empire-state": "/buildings/empire-state.svg",
  "building.chrysler": "/buildings/chrysler.svg",
  "building.flatiron": "/buildings/flatiron.svg",
  "building.one-world": "/buildings/one-world.svg",
  "building.petronas": "/buildings/petronas.svg",
  "building.ryugyong": "/buildings/ryugyong.svg",
  "building.shanghai": "/buildings/shanghai.svg",
  "building.canton": "/buildings/canton.svg",
  "building.tokyo-tower": "/buildings/tokyo-tower.svg",
  "building.skytree": "/buildings/skytree.svg",
  "building.brandenburg": "/buildings/brandenburg.svg",
  "building.arc": "/buildings/arc.svg",
  "building.louvre": "/buildings/louvre.svg",
  "building.notre-dame": "/buildings/notre-dame.svg",
  "building.cologne": "/buildings/cologne.svg",
  "building.st-basil": "/buildings/st-basil.svg",
  "building.st-peter": "/buildings/st-peter.svg",
  "building.pantheon": "/buildings/pantheon.svg",
  "building.duomo": "/buildings/duomo.svg",
  "building.milano": "/buildings/milano.svg",
  "building.westminster-abbey": "/buildings/westminster-abbey.svg",
  "building.tower-london": "/buildings/tower-london.svg",
  "building.westminster": "/buildings/westminster.svg",
  "building.white-house": "/buildings/white-house.svg",
  "building.capitol": "/buildings/capitol.svg",
  "building.pentagon": "/buildings/pentagon.svg",
  "building.guggenheim": "/buildings/guggenheim.svg",
  "building.space-needle": "/buildings/space-needle.svg",
  "building.cn-tower": "/buildings/cn-tower.svg",
  "building.himeji": "/buildings/himeji.svg",
  "building.angkor": "/buildings/angkor.svg",
  "building.potala": "/buildings/potala.svg",
  "building.forbidden": "/buildings/forbidden.svg",
  "building.temple-heaven": "/buildings/temple-heaven.svg",
  "building.lotus": "/buildings/lotus.svg",
  "building.burj-al-arab": "/buildings/burj-al-arab.svg",
  "building.marina-bay": "/buildings/marina-bay.svg",
  "building.giza": "/buildings/giza.svg",
  "building.chichen": "/buildings/chichen.svg",
  "building.sacre-coeur": "/buildings/sacre-coeur.svg",
  "building.lalibela": "/buildings/lalibela.svg",
  "building.brasilia-cathedral": "/buildings/brasilia-cathedral.svg",
  "building.buenos-aires-obelisk": "/buildings/buenos-aires-obelisk.svg",
  "building.auckland-sky-tower": "/buildings/auckland-sky-tower.svg",
  "building.great-wall": "/buildings/great-wall.svg"
};
export const mapCountryCodes=['SE','NO','DK','FI','IS','FR','ES','IT','DE','GB','GB-ENG','CN','JP','IN','TH','TR','EG','KE','ZA','MA','US','CA','MX','CU','BR','AR','CL','PE','AU','NZ'];
export const commonSignThemes = ['Vardag', 'Hav', 'Djur', 'Antal', 'Färger'] as const;
export type CommonSignTheme = typeof commonSignThemes[number];

export const commonSignCards = [
  {
    "word": "HAV",
    "clue": "Stort område med saltvatten.",
    "image": "hav.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "BLÄCKFISK",
    "clue": "Havsdjur med flera armar.",
    "image": "blackfisk.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "SJÖSTJÄRNA",
    "clue": "Havsdjur som liknar en stjärna.",
    "image": "sjostjarna.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "DELFIN",
    "clue": "Havsdjur som ofta hoppar ovanför vattnet.",
    "image": "delfin.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "SJÖHÄST",
    "clue": "Liten fisk vars huvud liknar en hästs.",
    "image": "sjohast.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "HAJ",
    "clue": "Fisk med vassa tänder och en ryggfena.",
    "image": "haj.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "VAL",
    "clue": "Stort däggdjur som lever i havet.",
    "image": "val.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "FISK",
    "clue": "Djur som simmar och andas med gälar.",
    "image": "fisk.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "BADA",
    "clue": "Gå i vattnet för att svalka sig eller simma.",
    "image": "bada.webp",
    "partOfSpeech": "verb",
    "theme": "Hav"
  },
  {
    "word": "BÅT",
    "clue": "Farkost som färdas på vatten.",
    "image": "bat.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "FISKA",
    "clue": "Försöka fånga något med spö och krok.",
    "image": "fiska.webp",
    "partOfSpeech": "verb",
    "theme": "Hav"
  },
  {
    "word": "BRYGGA",
    "clue": "Här kan en båt lägga till vid stranden.",
    "image": "brygga.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "ELEFANT",
    "clue": "Stort djur med snabel.",
    "image": "elefant.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "ZEBRA",
    "clue": "Djur som liknar en häst och har svarta och vita ränder.",
    "image": "zebra.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "KÄNGURU",
    "clue": "Djur som hoppar och bär sin unge i en pung.",
    "image": "kanguru.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "GIRAFF",
    "clue": "Djur med mycket lång hals.",
    "image": "giraff.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "MÅNGA",
    "clue": "Fler än några få.",
    "image": "manga.webp",
    "partOfSpeech": "determiner",
    "theme": "Antal"
  },
  {
    "word": "SEX",
    "clue": "Talet efter fem.",
    "image": "sex.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "FEM",
    "clue": "Så många fingrar har du på en hand.",
    "image": "fem.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "TRE",
    "clue": "Talet efter två.",
    "image": "tre.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "FYRA",
    "clue": "Så många ben har ett vanligt bord.",
    "image": "fyra.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "FÄRGER",
    "clue": "Det finns många olika, till exempel röd och blå.",
    "image": "farger.webp",
    "partOfSpeech": "noun",
    "theme": "Färger"
  },
  {
    "word": "GRÅ",
    "clue": "Färgen på ett regnmoln.",
    "image": "gra.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "GRÖN",
    "clue": "Färgen på gräs och många blad.",
    "image": "gron.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "VIT",
    "clue": "Färgen på nyfallen snö.",
    "image": "vit.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "ORANGE",
    "clue": "Färgen på en mogen apelsin.",
    "image": "orange.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "BLÅ",
    "clue": "Färgen på himlen en klar dag.",
    "image": "bla.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "BRUN",
    "clue": "Färgen på mjölkchoklad.",
    "image": "brun.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "LILA",
    "clue": "Färgen på blommorna hos många syrener.",
    "image": "lila.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "RÖD",
    "clue": "Färgen på en mogen jordgubbe.",
    "image": "rod.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "GUL",
    "clue": "Färgen på ett moget bananskal.",
    "image": "gul.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "ROSA",
    "clue": "Färgen på en blandning av rött och vitt.",
    "image": "rosa.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "SVART",
    "clue": "Färgen på en mörk skugga.",
    "image": "svart.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  }
] as const;
const signThemesByWord = new Map<string, CommonSignTheme>(commonSignCards.map(card => [card.word, card.theme]));

export function commonSignTheme(word: string): CommonSignTheme {
  return signThemesByWord.get(word.toUpperCase()) ?? 'Vardag';
}

export const availableMediaIds=[...Object.keys(buildingMedia),...['HEJ','HEJDÅ','TACK','SNÄLL','FÖRLÅT','JA', ...commonSignCards.map(card => card.word)].map(word=>'sv-word-sign.'+word),...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'].map(letter=>'sv-handalphabet.'+letter),...mapCountryCodes.map(c=>'map.country.'+c),...['SE','NO','DK','FI','IS'].map(c=>'map.capital.'+c),...['spongebob','peppa','moomin','masha','sonicprime','aang','asterixfight','beatles','ed','legomasters','maskedsinger','wildkids','fortet','bastitest','helasverige','vaiana','insideout','paddington','mario','totoro','spirited','shrek','nemo','encanto','coco','simba','mufasa','timon','pumbaa','nala','scar','woody','buzz','jessie','rex','hamm','bopeep','chase','skye','marshall','rubble','zuma','rocky'].map(id=>'pop.character.'+id)];
