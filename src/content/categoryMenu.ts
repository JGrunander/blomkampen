import type { ContentLanguage } from './validation';
import { isLegacyLanguage } from './gameLocale';
import { publishedCatalog, publishedWords } from './runtime';
import { getWordClassLabel, type WordClass, type WordFilter } from '@/utils/wordClassHelper';
import { wordMatchesFilter } from '@/utils/wordSelection';

export type MenuGroup = 'classes' | 'grammar' | 'themes' | 'stories' | 'world' | 'early' | 'signs';
export type MenuOption = { id: string; label: string; example?: string; filter: Exclude<WordFilter, {type:'multi'}> };
const languages: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
const rows = {
 title: ['Vad vill du träna?','What would you like to practise?','Шта желиш да вежбаш?','Was möchtest du üben?','¿Qué quieres practicar?','你想练习什么？','何を練習する？','무엇을 연습할까요?','Que veux-tu travailler ?'],
 subtitle: ['Välj en ordklass, övning eller ett tema','Choose a word class, exercise or theme','Изабери врсту речи, вежбу или тему','Wähle eine Wortart, Übung oder ein Thema','Elige una clase de palabras, ejercicio o tema','选择词类、练习或主题','品詞・練習・テーマを選ぼう','품사, 연습 또는 주제를 골라요','Choisis une classe de mots, un exercice ou un thème'],
 all: ['Alla ord','All words','Све речи','Alle Wörter','Todas las palabras','全部词语','すべての言葉','모든 단어','Tous les mots'],
 classes: ['Ordklasser','Word classes','Врсте речи','Wortarten','Clases de palabras','词类','品詞','품사','Classes grammaticales'],
 grammar: ['Grammatik & stavning','Grammar & spelling','Граматика и правопис','Grammatik & Rechtschreibung','Gramática y ortografía','语法与书写','文法・表記','문법과 맞춤법','Grammaire et orthographe'],
 themes: ['Teman','Themes','Теме','Themen','Temas','主题','テーマ','주제','Thèmes'],
 stories: ['Sagor & sånger','Stories & songs','Приче и песме','Geschichten & Lieder','Cuentos y canciones','故事与歌曲','物語・歌','이야기와 노래','Histoires et chansons'],
 world: ['Länder & världen','Countries & the world','Земље и свет','Länder & Welt','Países y el mundo','国家与世界','国と世界','나라와 세계','Pays et monde'],
 early: ['Babblarna · 1–3 år','Babblarna · ages 1–3','Бабларна · 1–3 године','Babblarna · 1–3 Jahre','Babblarna · 1–3 años','Babblarna · 1–3岁','Babblarna · 1〜3歳','Babblarna · 1–3세','Babblarna · 1–3 ans'],
 signs: ['Svenskt teckenspråk','Swedish Sign Language','Шведски знаковни језик','Schwedische Gebärdensprache','Lengua de signos sueca','瑞典手语','スウェーデン手話','스웨덴 수어','Langue des signes suédoise'],
 multiple: ['Välj flera','Select multiple','Изабери више','Mehrere auswählen','Elegir varios','多选','複数選択','여러 개 선택','Choisir plusieurs'],
 selected: ['Valt','Selected','Изабрано','Ausgewählt','Selección','已选','選択中','선택','Sélection'],
 apply: ['Välj','Choose','Изабери','Auswählen','Elegir','选择','決定','선택하기','Choisir'],
 close: ['Stäng','Close','Затвори','Schließen','Cerrar','关闭','閉じる','닫기','Fermer'],
};
export const categoryMenuText = (language: ContentLanguage) => Object.fromEntries(Object.entries(rows).map(([key, values]) => [key, values[languages.indexOf(language)]])) as Record<keyof typeof rows,string>;
export const menuGroupOrder: MenuGroup[] = ['classes','grammar','themes','stories','world','early','signs'];
const grammarKeys = new Set(['Tempus','Presens','Preteritum','Särskrivningar','OpenCompounds','HyphenatedCompounds','ClosedCompounds']);
const worldKeys = new Set(['Skandinavien','Norden','Europa','Asien','Afrika','Nordamerika','Sydamerika','Oceanien']);
const storyKeys = new Set(['HarryPotter','Frost','Barnvisor']);
export function categoryGroup(key: string): MenuGroup {
 if(key.startsWith('practice-') || grammarKeys.has(key)) return 'grammar';
 if(worldKeys.has(key)) return 'world';
 if(storyKeys.has(key)) return 'stories';
 if(key==='Babblarna') return 'early';
 if(key.startsWith('Teckenspråk')) return 'signs';
 return 'themes';
}
export function buildCategoryMenu(language: ContentLanguage) {
 const words=publishedWords(language);
 const groups: Record<MenuGroup,MenuOption[]>={classes:[],grammar:[],themes:[],stories:[],world:[],early:[],signs:[]};
 const examples=(filter:WordFilter)=>[...new Set(words.filter(w=>wordMatchesFilter(w,filter)).map(w=>w.word.toLocaleLowerCase(publishedCatalog.languageVariants[language].locale)))].slice(0,2).join(' · ');
 const classes:WordClass[]=['substantiv','verb','adjektiv','adverb','preposition','interjection','particle','determiner','classifier'];
 for(const wordClass of classes){
  const filter:WordFilter={type:'wordclass',wordClass};
  if(words.some(w=>wordMatchesFilter(w,filter))) groups.classes.push({id:'class:'+wordClass,label:getWordClassLabel(wordClass,language),example:examples(filter),filter});
 }
 for(const category of publishedCatalog.categories){
  if(!words.some(w=>w.categoryIds?.includes(category.id)))continue;
  const key=category.filterKey??category.id;
  const group=categoryGroup(key);
  // Keep legacy keys for game modes that depend on them (signs, toddler and geography).
  const filter:WordFilter={type:'category',categoryKey:category.filterKey&&(key==='Babblarna'||isLegacyLanguage(language)&&!key.startsWith('practice-')&&key!=='french-expressions')?category.filterKey:'id:'+category.id};
  let label=category.labels[language];
  if(language==='fr'&&key==='practice-particles')label='Négation';
  if(key==='Särskrivningar'&&language==='sv')label='Sammansatta ord';
  if(language==='en')label=({HarryPotter:'⚡ Harry Potter',Frost:'❄️ Frozen',Barnvisor:'🎵 Swedish nursery rhymes',OpenCompounds:'Open compounds',HyphenatedCompounds:'Hyphenated compounds',ClosedCompounds:'Closed compounds','Teckenspråk Vanliga':'🤟 Common signs','Teckenspråk Alfabet':'🔤 Alphabet'} as Record<string,string>)[key]??label;
  if(language==='sv')label=({HarryPotter:'⚡ Harry Potter','Teckenspråk Vanliga':'🤟 Vanliga tecken','Teckenspråk Alfabet':'🔤 Alfabet'} as Record<string,string>)[key]??label;
  if(language==='sr')label=({HarryPotter:'⚡ Хари Потер',Frost:'❄️ Залеђено краљевство',Barnvisor:'🎵 Шведске дечје песме','Teckenspråk Vanliga':'🤟 Уобичајени знакови','Teckenspråk Alfabet':'🔤 Алфабет'} as Record<string,string>)[key]??label;
  groups[group].push({id:category.id,label,example:group==='grammar'?examples(filter):undefined,filter});
 }
 return groups;
}
export const sameMenuFilter = (a: WordFilter,b:WordFilter) => a.type===b.type && (a.type==='all'||a.type==='wordclass'&&b.type==='wordclass'&&a.wordClass===b.wordClass||a.type==='category'&&b.type==='category'&&a.categoryKey===b.categoryKey);
