import type { ContentLanguage } from './validation';
const languages: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko'];
/** Explicit lexical/unit labels. Never infer a word class from the subject category. */
const labels: Record<string, string[]> = {
 noun: ['Substantiv','Noun','Именица','Substantiv','Sustantivo','名词','名詞','명사'],
 'proper-noun': ['Egennamn','Proper noun','Властита именица','Eigenname','Nombre propio','专有名词','固有名詞','고유명사'],
 adjective: ['Adjektiv','Adjective','Придев','Adjektiv','Adjetivo','形容词','形容詞','형용사'],
 verb: ['Verb','Verb','Глагол','Verb','Verbo','动词','動詞','동사'],
 adverb: ['Adverb','Adverb','Прилог','Adverb','Adverbio','副词','副詞','부사'],
 preposition: ['Preposition','Preposition','Предлог','Präposition','Preposición','介词','前置詞','전치사'],
 interjection: ['Interjektion','Interjection','Узвик','Interjektion','Interjección','叹词','感動詞','감탄사'],
 particle: ['Partikel','Particle','Речца','Partikel','Partícula','助词','助詞','조사'],
 determiner: ['Bestämningsord','Determiner','Детерминатив','Determinativ','Determinante','限定词','限定詞','한정사'],
 classifier: ['Måttord','Classifier','Класификатор','Zählwort','Clasificador','量词','助数詞','분류사'],
 suffix: ['Suffix','Suffix','Суфикс','Suffix','Sufijo','后缀','接尾辞','접미사'],
 letter: ['Bokstav','Letter','Слово','Buchstabe','Letra','字母','文字','글자'],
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
