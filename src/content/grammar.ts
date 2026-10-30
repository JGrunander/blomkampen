import type { ContentLanguage } from './validation';
const languages: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
/** Explicit lexical/unit labels. Never infer a word class from the subject category. */
const labels: Record<string, string[]> = {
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
export function partOfSpeechLabel(part: string | undefined, language: ContentLanguage): string | undefined {
 return part ? labels[part]?.[languages.indexOf(language)] : undefined;
}
export const learningGoalOptions = [
 {id:'tense',label:'Tempus och aspekt'},
 {id:'compound',label:'Sammansättningar'},
 {id:'open-compound',label:'Öppen sammansättning'},
 {id:'hyphenated-compound',label:'Sammansättning med bindestreck'},
 {id:'closed-compound',label:'Sluten sammansättning'},
];
