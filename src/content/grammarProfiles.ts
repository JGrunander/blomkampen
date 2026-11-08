import type {ContentLanguage} from './validation';
import type {WordClass} from '@/utils/wordClassHelper';

// Pedagogical groups, not a claim that every language has the same taxonomy.
// A supported class is shown only when the normal game filter has playable content.
export const grammarProfiles:Record<ContentLanguage,{classes:WordClass[];adjectiveLabel?:string;answerConvention:string}>= {
 fi:{classes:['substantiv','numeral','verb','adjektiv','adverb','pronoun','conjunction'],answerConvention:'Täydennä lauseeseen sopiva sijamuoto. Huomioi vokaalisointu ja astevaihtelu.'},
 da:{classes:['substantiv','pronoun','numeral','conjunction','subjunction','verb','adjektiv','adverb','preposition','interjection','particle','determiner'],answerConvention:'Danske grundformer i ordopgaver. Fælleskøn og intetkøn, bestemthed, tal, adjektivkongruens og udsagnsordsformer vurderes i den konkrete danske sammenhæng; ingen mekanisk norsk bøjning.'},
 nb:{classes:['substantiv','pronoun','numeral','conjunction','subjunction','verb','adjektiv','adverb','preposition','interjection','particle','determiner'],answerConvention:'Grunnform i ordoppgaver; bøyd form bare når setningen krever det. Kjønn, tall, bestemthet og verbform vurderes i sammenhengen.'},
 sv:{classes:['substantiv','pronoun','numeral','conjunction','subjunction','verb','adjektiv','adverb','preposition','interjection'],answerConvention:'Grundform i ordfrågor; böjd form endast när meningen kräver den. Kongruens och verbpartiklar bedöms i sitt sammanhang.'},
 en:{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','preposition','interjection','particle','determiner'],answerConvention:'Base forms in vocabulary; inflected forms in explicit sentence tasks. Articles follow sound, not the first written letter.'},
 sr:{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','preposition','interjection','particle'],answerConvention:'Ћирилица. Падеж, род, број и глаголски вид проверавају се у контексту. Нема чланова као у енглеском.'},
 de:{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','preposition','interjection','particle','determiner'],answerConvention:'Artikel und Endungen richten sich nach Kasus, Genus und Numerus. Getrennte Verbteile nur in ausdrücklich passenden Aufgaben.'},
 es:{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','preposition','interjection','determiner'],answerConvention:'La forma depende del género, número, persona y tiempo del contexto. Se conservan las tildes.'},
 'zh-Hans':{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','preposition','interjection','particle','classifier'],answerConvention:'简体字。量词按名词和语境选择；不套用欧洲语言的冠词或动词时态变位。拼音按具体词义检查。'},
 ja:{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','interjection','particle','adnominal','classifier'],adjectiveLabel:'イ形容詞・ナ形容詞',answerConvention:'かな入力。イ形容詞とナ形容詞を区別する。助詞は文の役割で選び、活用形は文脈に合わせる。'},
 ko:{classes:['substantiv','pronoun','numeral','verb','adjektiv','adverb','interjection','particle','adnominal'],answerConvention:'한글 입력. 동사와 형용사를 구별하고 조사는 받침과 문장 역할에 맞춘다. 기본형과 활용형을 섞지 않는다.'},
 fr:{classes:['substantiv','pronoun','numeral','conjunction','verb','adjektiv','adverb','preposition','interjection','determiner'],answerConvention:'Accord en genre et en nombre, conjugaison, élision et accents selon la phrase. Les déterminants ne sont pas de simples traductions des articles suédois.'},
};
export const supportsWordClass=(language:ContentLanguage,wordClass:WordClass)=>grammarProfiles[language].classes.includes(wordClass);

