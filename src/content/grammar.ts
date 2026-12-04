import type { ContentLanguage } from './validation';
const languages: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
/** Explicit lexical/unit labels. Never infer a word class from the subject category. */
const labels: Record<string, string[]> = {
"pronoun": ["Pronomen", "Pronoun", "Заменица", "Pronomen", "Pronombre", "代词", "代名詞", "대명사", "Pronom"],
"conjunction": ["Konjunktion", "Conjunction", "Везник", "Konjunktion", "Conjunción", "连词", "接続詞", "접속 표현", "Conjonction"],
"subjunction": ["Subjunktion", "Subordinating conjunction", "Подређени везник", "Subjunktion", "Conjunción subordinante", "从属连词", "従属接続表現", "종속 연결 표현", "Conjonction de subordination"],
"adnominal": ["Adnominal", "Adnominal", "Адноминална реч", "Adnominal", "Adnominal", "连体词", "連体詞", "관형사", "Mot adnominal"],
"na-adjective": ["Na-adjektiv (japanska)", "Na-adjective (Japanese)", "Јапански на-придев", "Na-Adjektiv (Japanisch)", "Adjetivo na (japonés)", "日语ナ形容词", "ナ形容詞（形容動詞）", "일본어 な형용사", "Adjectif en na (japonais)"],
"adverbial-expression": ["Adverbialt uttryck", "Adverbial expression", "Прилошки израз", "Adverbialer Ausdruck", "Expresión adverbial", "状语表达", "副詞的な表現", "부사어 표현", "Expression adverbiale"],
"adjectival-expression": ["Beskrivande uttryck", "Adjectival expression", "Придевски израз", "Adjektivischer Ausdruck", "Expresión adjetival", "描写性短语", "様子を表す表現", "상태를 나타내는 표현", "Expression adjectivale"],
"verbal-expression": ["Verbuttryck", "Verbal expression", "Глаголски израз", "Verbaler Ausdruck", "Expresión verbal", "动词性表达", "動詞を含む表現", "동사를 포함한 표현", "Expression verbale"],

 numeral: ['Räkneord','Numeral','Број','Zahlwort','Numeral','数词','数詞','수사','Numéral'],
 noun: ['Substantiv','Noun','Именица','Substantiv','Sustantivo','名词','名詞','명사', 'Nom'],
 'proper-noun': ['Egennamn','Proper noun','Властита именица','Eigenname','Nombre propio','专有名词','固有名詞','고유명사', 'Nom propre'],
 adjective: ['Adjektiv','Adjective','Придев','Adjektiv','Adjetivo','形容词','形容詞','형용사', 'Adjectif'],
 verb: ['Verb','Verb','Глагол','Verb','Verbo','动词','動詞','동사', 'Verbe'],
 adverb: ['Adverb','Adverb','Прилог','Adverb','Adverbio','副词','副詞','부사', 'Adverbe'],
 preposition: ['Preposition','Preposition','Предлог','Präposition','Preposición','介词','前置詞','전치사', 'Préposition'],
 interjection: ['Interjektion','Interjection','Узвик','Interjektion','Interjección','叹词','感動詞','감탄사', 'Interjection'],
 particle: ['Partikel','Particle','Речца','Partikel','Partícula','助词','助詞','조사', 'Particule'],
 determiner: ['Bestämningsord','Determiner','Детерминатив','Determinativ','Determinante','限定词','限定詞','한정사', 'Déterminant'],
 classifier: ['Måttord','Classifier','Класификатор','Zählwort','Clasificador','量词','助数詞','분류사', 'Classificateur'],
 suffix: ['Suffix','Suffix','Суфикс','Suffix','Sufijo','后缀','接尾辞','접미사', 'Suffixe'],
 letter: ['Bokstav','Letter','Слово','Buchstabe','Letra','字母','文字','글자', 'Lettre'],
};
const finnishLabels: Record<string, string> = {
  "pronoun": "Pronomini",
  "conjunction": "Konjunktio",
  "subjunction": "Alistuskonjunktio",
  "adnominal": "Adnominaali",
  "na-adjective": "Na-adjektiivi (japani)",
  "adverbial-expression": "Adverbiaalinen ilmaus",
  "adjectival-expression": "Adjektiivinen ilmaus",
  "verbal-expression": "Verbi-ilmaus",
  "numeral": "Lukusana",
  "noun": "Substantiivi",
  "proper-noun": "Erisnimi",
  "adjective": "Adjektiivi",
  "verb": "Verbi",
  "adverb": "Adverbi",
  "preposition": "Prepositio",
  "interjection": "Interjektio",
  "particle": "Partikkeli",
  "determiner": "Määrite",
  "classifier": "Luokitin",
  "suffix": "Suffiksi",
  "letter": "Kirjain"
};
const norwegianLabels: Record<string, string> = {
  pronoun: 'Pronomen', conjunction: 'Konjunksjon', subjunction: 'Subjunksjon',
  adnominal: 'Adnominal', 'na-adjective': 'Na-adjektiv (japansk)',
  'adverbial-expression': 'Adverbialt uttrykk', 'adjectival-expression': 'Beskrivende uttrykk',
  'verbal-expression': 'Verbaluttrykk', numeral: 'Tallord', noun: 'Substantiv',
  'proper-noun': 'Egennavn', adjective: 'Adjektiv', verb: 'Verb', adverb: 'Adverb',
  preposition: 'Preposisjon', interjection: 'Interjeksjon', particle: 'Partikkel',
  determiner: 'Determinativ', classifier: 'Måleord', suffix: 'Suffiks', letter: 'Bokstav',
};
const danishLabels:Record<string,string>={"noun": "Navneord", "proper-noun": "Egennavn", "pronoun": "Stedord", "numeral": "Talord", "adjective": "Tillægsord", "verb": "Udsagnsord", "adverb": "Biord", "preposition": "Forholdsord", "conjunction": "Bindeord", "subjunction": "Underordnende bindeord", "interjection": "Udråbsord", "determiner": "Bestemmerord", "particle": "Partikel", "classifier": "Måleord", "suffix": "Endelse", "letter": "Bogstav", "adnominal": "Adnominal", "na-adjective": "Na-tillægsord (japansk)", "adverbial-expression": "Biordsforbindelse", "adjectival-expression": "Beskrivende udtryk", "verbal-expression": "Udsagnsordsforbindelse"};
export function partOfSpeechLabel(part: string | undefined, language: ContentLanguage): string | undefined {
 if (language === 'da') return part ? danishLabels[part] : undefined;
 if (language === 'fi') return part ? finnishLabels[part] : undefined;
 if (language === 'nb') return part ? norwegianLabels[part] : undefined;
 return part ? labels[part]?.[languages.indexOf(language)] : undefined;
}
export const learningGoalOptions = [
 {id:'tense',label:'Tempus och aspekt'},
 {id:'compound',label:'Sammansättningar'},
 {id:'open-compound',label:'Öppen sammansättning'},
 {id:'hyphenated-compound',label:'Sammansättning med bindestreck'},
 {id:'closed-compound',label:'Sluten sammansättning'},
];

