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
    "image": "hav.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "BLÄCKFISK",
    "image": "blackfisk.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "SJÖSTJÄRNA",
    "image": "sjostjarna.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "DELFIN",
    "image": "delfin.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "SJÖHÄST",
    "image": "sjohast.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "HAJ",
    "image": "haj.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "VAL",
    "image": "val.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "FISK",
    "image": "fisk.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "BADA",
    "image": "bada.webp",
    "partOfSpeech": "verb",
    "theme": "Hav"
  },
  {
    "word": "BÅT",
    "image": "bat.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "FISKA",
    "image": "fiska.webp",
    "partOfSpeech": "verb",
    "theme": "Hav"
  },
  {
    "word": "BRYGGA",
    "image": "brygga.webp",
    "partOfSpeech": "noun",
    "theme": "Hav"
  },
  {
    "word": "ELEFANT",
    "image": "elefant.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "ZEBRA",
    "image": "zebra.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "KÄNGURU",
    "image": "kanguru.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "GIRAFF",
    "image": "giraff.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "MÅNGA",
    "image": "manga.webp",
    "partOfSpeech": "determiner",
    "theme": "Antal"
  },
  {
    "word": "SEX",
    "image": "sex.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "FEM",
    "image": "fem.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "TRE",
    "image": "tre.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "FYRA",
    "image": "fyra.webp",
    "partOfSpeech": "numeral",
    "theme": "Antal"
  },
  {
    "word": "FÄRGER",
    "image": "farger.webp",
    "partOfSpeech": "noun",
    "theme": "Färger"
  },
  {
    "word": "GRÅ",
    "image": "gra.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "GRÖN",
    "image": "gron.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "VIT",
    "image": "vit.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "ORANGE",
    "image": "orange.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "BLÅ",
    "image": "bla.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "BRUN",
    "image": "brun.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "LILA",
    "image": "lila.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "RÖD",
    "image": "rod.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "GUL",
    "image": "gul.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "ROSA",
    "image": "rosa.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "SVART",
    "image": "svart.webp",
    "partOfSpeech": "adjective",
    "theme": "Färger"
  },
  {
    "word": "MAMMA",
    "image": "mamma.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "PAPPA",
    "image": "pappa.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "BARN",
    "image": "barn.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "KOMPIS",
    "image": "kompis.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "HUND",
    "image": "hund.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "KATT",
    "image": "katt.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "HÄST",
    "image": "hast.webp",
    "partOfSpeech": "noun",
    "theme": "Djur"
  },
  {
    "word": "SKOLA",
    "image": "skola.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "LÄRARE",
    "image": "larare.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "BOK",
    "image": "bok.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "HUS",
    "image": "hus.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "VATTEN",
    "image": "vatten.webp",
    "partOfSpeech": "noun",
    "theme": "Vardag"
  },
  {
    "word": "ÄTA",
    "image": "ata.webp",
    "partOfSpeech": "verb",
    "theme": "Vardag"
  },
  {
    "word": "DRICKA",
    "image": "dricka.webp",
    "partOfSpeech": "verb",
    "theme": "Vardag"
  },
  {
    "word": "SOVA",
    "image": "sova.webp",
    "partOfSpeech": "verb",
    "theme": "Vardag"
  },
  {
    "word": "LEKA",
    "image": "leka.webp",
    "partOfSpeech": "verb",
    "theme": "Vardag"
  },
  {
    "word": "GLAD",
    "image": "glad.webp",
    "partOfSpeech": "adjective",
    "theme": "Vardag"
  },
  {
    "word": "LEDSEN",
    "image": "ledsen.webp",
    "partOfSpeech": "adjective",
    "theme": "Vardag"
  },
  {
    "word": "NEJ",
    "image": "nej.webp",
    "partOfSpeech": "interjection",
    "theme": "Vardag"
  }
] as const;
const signThemesByWord = new Map<string, CommonSignTheme>(commonSignCards.map(card => [card.word, card.theme]));

export function commonSignTheme(word: string): CommonSignTheme {
  return signThemesByWord.get(word.toUpperCase()) ?? 'Vardag';
}

export const availableMediaIds=[...Object.keys(buildingMedia),...['HEJ','HEJDÅ','TACK','SNÄLL','FÖRLÅT','JA', ...commonSignCards.map(card => card.word)].map(word=>'sv-word-sign.'+word),...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'].map(letter=>'sv-handalphabet.'+letter),...mapCountryCodes.map(c=>'map.country.'+c),...['SE','NO','DK','FI','IS'].map(c=>'map.capital.'+c),...['spongebob','peppa','moomin','masha','sonicprime','aang','asterixfight','beatles','ed','legomasters','maskedsinger','wildkids','fortet','bastitest','helasverige','vaiana','insideout','paddington','mario','totoro','spirited','shrek','nemo','encanto','coco','simba','mufasa','timon','pumbaa','nala','scar','woody','buzz','jessie','rex','hamm','bopeep','chase','skye','marshall','rubble','zuma','rocky'].map(id=>'pop.character.'+id)];
