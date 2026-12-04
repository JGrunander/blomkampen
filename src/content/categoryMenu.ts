import { examCategory } from './examCategories';
import type { ContentLanguage } from './validation';
import { isLegacyLanguage } from './gameLocale';
import { publishedCatalog, publishedWords } from './runtime';
import { getWordClassLabel, type WordClass, type WordFilter } from '@/utils/wordClassHelper';
import { wordMatchesFilter } from '@/utils/wordSelection';
import {grammarProfiles} from './grammarProfiles';

export type MenuGroup = 'classes' | 'grammar' | 'themes' | 'stories' | 'music' | 'world' | 'early' | 'signs' | 'gymnasium';
export type MenuOption = { id: string; label: string; example?: string; section?: 'film' | 'tv' | 'music'; filter: Exclude<WordFilter, {type:'multi'}> };
const languages: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr','fi'];
const rows = {
 title: ['Vad vill du träna?','What would you like to practise?','Шта желиш да вежбаш?','Was möchtest du üben?','¿Qué quieres practicar?','你想练习什么？','何を練習する？','무엇을 연습할까요?','Que veux-tu travailler ?',"Valitse harjoitus"],
 subtitle: ['Välj en ordklass, övning eller ett tema','Choose a word class, exercise or theme','Изабери врсту речи, вежбу или тему','Wähle eine Wortart, Übung oder ein Thema','Elige una clase de palabras, ejercicio o tema','选择词类、练习或主题','品詞・練習・テーマを選ぼう','품사, 연습 또는 주제를 골라요','Choisis une classe de mots, un exercice ou un thème',"Valitse sanat tai teemat"],
 allNotice: ['Träna på en blandning av vanliga ord.','Practise a mix of everyday words.','Вежбај уобичајене речи.','Übe eine Mischung aus Alltagswörtern.','Practica una mezcla de palabras comunes.','练习常用词。','いろいろな日常語を練習しよう。','다양한 일상 단어를 연습해요.','Travaille un mélange de mots courants.',"Harjoittele tavallisia sanoja"],
 themeMode: ['Slumpa alla teman','Shuffle all themes','Измешај све теме','Alle Themen mischen','Mezclar todos los temas','随机混合所有主题','すべてのテーマをシャッフル','모든 주제 섞기','Mélanger tous les thèmes',"Harjoittele teemoja"],
 themeNotice: ['Bland Länder & städer, Namn på karaktärer, Kända byggnader och Musik.','Across Countries & cities, Character names, Famous buildings and Music.','Земље и градови, имена ликова, познате грађевине и музика.','Länder und Städte, Figurennamen, berühmte Bauwerke und Musik.','Países y ciudades, nombres de personajes, edificios famosos y música.','涵盖国家与城市、角色名字、著名建筑和音乐。','国と都市、キャラクター名、有名な建築物、音楽から出題。','나라와 도시, 캐릭터 이름, 유명 건축물, 음악에서 출제해요.','Pays et villes, noms de personnages, bâtiments célèbres et musique.',"Valitse yksi tai useampi teema"],
 separateHeading: ['Välj separat','Choose separately','Изабери засебно','Einzeln auswählen','Elige por separado','单独选择','個別に選択','별도로 선택','Choisir séparément',"Valitse erikseen"],
 includeThemes: ['Inkludera alla teman i Alla ord','Include all themes','Укључи све теме','Alle Themen einbeziehen','Incluir todos los temas','包含所有主题','すべてのテーマを含める','모든 주제 포함','Inclure tous les thèmes',"Sisällytä myös kaikki teemat"],
 names: ['Namn på karaktärer','Character names','Имена ликова','Figurennamen','Nombres de personajes','角色名字','キャラクター名','캐릭터 이름','Noms de personnages',"Nimet"],
 all: ['Alla ord','All words','Све речи','Alle Wörter','Todas las palabras','全部词语','すべての言葉','모든 단어','Tous les mots',"Kaikki sanat"],
 classes: ['Ordklasser','Word classes','Врсте речи','Wortarten','Clases de palabras','词类','品詞','품사','Classes grammaticales',"Sanaluokat"],
 grammar: ['Grammatik & stavning','Grammar & spelling','Граматика и правопис','Grammatik & Rechtschreibung','Gramática y ortografía','语法与书写','文法・表記','문법과 맞춤법','Grammaire et orthographe',"Kielioppi"],
 gymnasium: ['Gymnasiet','Upper secondary school','Средња школа','Oberstufe','Bachillerato','高中','高校','고등학교','Lycée',"Lukio"],
 themes: ['Teman','Themes','Теме','Themen','Temas','主题','テーマ','주제','Thèmes',"Teemat"],
 stories: ['Populärkultur','Popular culture','Популарна култура','Popkultur','Cultura popular','流行文化','ポップカルチャー','대중문화','Culture populaire',"Populaarikulttuuri"],
 world: ['Länder & världen','Countries & the world','Земље и свет','Länder & Welt','Países y el mundo','国家与世界','国と世界','나라와 세계','Pays et monde',"Maat ja kaupungit"],
 early: ['Barn 0–3 år','Children under 3','Деца млађа од 3 године','Kinder unter 3 Jahren','Niños menores de 3 años','3岁以下儿童','3歳未満の子ども','3세 미만 어린이','Enfants de moins de 3 ans',"Pienimmille"],
 signs: ['Teckenspråk','Sign language','Знаковни језик','Gebärdensprache','Lengua de signos','手语','手話','수어','Langue des signes',"Viittomakieli"],
 film: ['Film','Films','Филмови','Filme','Películas','电影','映画','영화','Films',"Elokuvat"],
 tv: ['TV-serier','TV series','ТВ серије','TV-Serien','Series de televisión','电视剧','テレビシリーズ','TV 시리즈','Séries TV',"Televisio"],
 music: ['Musik','Music','Музика','Musik','Música','音乐','音楽','음악','Musique',"Musiikki"],
 soon: ['Inga övningar ännu','No exercises yet','Још нема вежби','Noch keine Übungen','Aún no hay ejercicios','暂无练习','練習はまだありません','아직 연습이 없어요','Pas encore d’exercices',"Tulossa"],
 start: ['Starta Babblarna','Start Babblarna','Покрени Бабларна','Babblarna starten','Iniciar Babblarna','开始 Babblarna','Babblarna を始める','Babblarna 시작','Démarrer Babblarna',"Aloita"],
 multiple: ['Välj en eller flera kategorier','Choose one or more categories','Изабери једну или више категорија','Wähle eine oder mehrere Kategorien','Elige una o varias categorías','选择一个或多个类别','カテゴリーを1つ以上選ぼう','하나 이상의 카테고리를 선택해요','Choisis une ou plusieurs catégories',"Valitse yksi tai useampi luokka"],
 selected: ['Du tränar på','You will practise','Вежбаш','Du übst','Vas a practicar','练习内容','練習する内容','연습할 내용','Tu vas travailler',"Valitut"],
 apply: ['Träna på valda kategorier','Practise selected categories','Вежбај изабране категорије','Ausgewählte Kategorien üben','Practicar las categorías elegidas','练习所选类别','選んだカテゴリーで練習','선택한 카테고리 연습하기','Travailler les catégories choisies',"Harjoittele valittuja luokkia"],
 trainingNotice: ['Du tränar på ord från alla kategorier du väljer.','You practise words from every category you select.','Вежбаш речи из свих категорија које изабереш.','Du übst Wörter aus allen gewählten Kategorien.','Practicas palabras de todas las categorías que elijas.','你将练习所有所选类别中的词语。','選んだすべてのカテゴリーの言葉を練習します。','선택한 모든 카테고리의 단어를 연습해요.','Tu travailles les mots de toutes les catégories choisies.',"Valitse harjoiteltavat sanat"],
 train: ['Träna på','Practise','Вежбај','Üben:','Practicar','练习','練習：','연습하기:','Travailler',"Harjoittele"],
 remove: ['Ta bort','Remove','Уклони','Entfernen','Quitar','移除','削除','제거','Retirer',"Poista"],
 close: ['Stäng','Close','Затвори','Schließen','Cerrar','关闭','閉じる','닫기','Fermer',"Sulje"],
};
const norwegianRows: Record<keyof typeof rows, string> = {
 title:'Hva vil du øve på?', subtitle:'Velg en ordklasse, øvelse eller et tema',
 allNotice:'Øv på en blanding av vanlige ord.', themeMode:'Bland alle temaer',
 themeNotice:'Fra land og byer, figurnavn, kjente bygninger og musikk.',
 separateHeading:'Velg separat', includeThemes:'Ta med alle temaer', names:'Figurnavn',
 all:'Alle ord', classes:'Ordklasser', grammar:'Grammatikk og rettskriving',
 gymnasium:'Videregående skole', themes:'Temaer', stories:'Populærkultur',
 world:'Land og verden', early:'Barn 0–3 år', signs:'Tegnspråk', film:'Film',
 tv:'TV-serier', music:'Musikk', soon:'Ingen øvelser ennå', start:'Start Babblarna',
 multiple:'Velg én eller flere kategorier', selected:'Du øver på',
 apply:'Øv på valgte kategorier', trainingNotice:'Du øver på ord fra alle kategoriene du velger.',
 train:'Øv på', remove:'Fjern', close:'Lukk',
};
export const categoryMenuText = (language: ContentLanguage) => language === 'da' ? {"all": "Alle ord", "classes": "Ordklasser", "grammar": "Grammatik og stavning", "gymnasium": "Gymnasium", "themes": "Temaer", "stories": "Populærkultur", "world": "Lande og verden", "early": "Børn 0–3 år", "signs": "Tegnsprog", "film": "Film", "tv": "Tv-serier", "music": "Musik", "soon": "Ingen øvelser endnu", "start": "Start Babblarna", "multiple": "Vælg én eller flere kategorier", "selected": "Du øver", "apply": "Øv de valgte kategorier", "trainingNotice": "Du øver ord fra alle de kategorier, du vælger.", "train": "Øv", "remove": "Fjern", "close": "Luk", "title": "Hvad vil du øve?", "subtitle": "Vælg en ordklasse, øvelse eller et tema", "allNotice": "Øv en blanding af almindelige ord.", "themeMode": "Bland alle temaer", "themeNotice": "På tværs af lande, byer, figurnavne, kendte bygninger og musik.", "separateHeading": "Vælg særskilt", "includeThemes": "Medtag alle temaer", "names": "Figurnavne"} : language === 'nb'
 ? norwegianRows
 : Object.fromEntries(Object.entries(rows).map(([key, values]) => [key, values[languages.indexOf(language)]])) as Record<keyof typeof rows,string>;
export const menuGroupOrder: MenuGroup[] = ['classes','grammar','themes','stories','music','world','gymnasium','early','signs'];
const grammarKeys = new Set(['Tempus','Presens','Preteritum','Särskrivningar','OpenCompounds','HyphenatedCompounds','ClosedCompounds']);
const worldKeys = new Set(['Skandinavien','Norden','Europa','Asien','Afrika','Nordamerika','Sydamerika','Oceanien']);
const storyKeys = new Set(['pop-tv-series','pop-music','pop-tv-programs','pop-film','HarryPotter','Frost','DisneyLionKing','PixarToyStory','PawPatrol']);
export function categoryGroup(key: string): MenuGroup {
 if(examCategory(key)) return 'gymnasium';
 if(key.startsWith('practice-') || grammarKeys.has(key)) return 'grammar';
 if(worldKeys.has(key)) return 'world';
 if(key==='Barnvisor') return 'music';
 if(storyKeys.has(key)) return 'stories';
 if(key==='Babblarna') return 'early';
 if(key.startsWith('Teckenspråk')) return 'signs';
 return 'themes';
}
const sharedHiddenGroups = new Set<MenuGroup>(['world', 'stories', 'music', 'gymnasium', 'early']);
const sharedHiddenCategoryIds = new Set(publishedCatalog.categories
 .filter(category => {
  const key = category.filterKey ?? category.id;
  return key === 'famous-buildings' || sharedHiddenGroups.has(categoryGroup(key)) || !!examCategory(category.id);
 })
 .map(category => category.id));

const characterNames = {type:'category',categoryKey:'person-names'} satisfies MenuOption['filter'];

export function sharedEditionWords(language: ContentLanguage) {
 return publishedWords(language).filter(word => !word.geoEntityId && word.exerciseType !== 'nursery-lyric'
  && !wordMatchesFilter(word,characterNames)
  && !word.categoryIds?.some(id => sharedHiddenCategoryIds.has(id)));
}

export function buildCategoryMenu(language: ContentLanguage, reduced = false) {
 const words = reduced ? sharedEditionWords(language) : publishedWords(language);
 const availableCategoryIds = new Set(words.flatMap(word => word.categoryIds ?? []));
 const groups: Record<MenuGroup,MenuOption[]>={classes:[],grammar:[],themes:[],stories:[],music:[],world:[],gymnasium:[],early:[],signs:[]};
 const examples=(filter:WordFilter)=>[...new Set(words.filter(w=>wordMatchesFilter(w,filter)).map(w=>w.word.toLocaleLowerCase(publishedCatalog.languageVariants[language].locale)))].slice(0,2).join(' · ');
 if(!reduced && words.some(word=>wordMatchesFilter(word,characterNames))) groups.themes.push({id:'person-names',label:categoryMenuText(language).names,filter:characterNames});
 const classes=grammarProfiles[language].classes;
 for(const wordClass of classes){
  const filter:WordFilter={type:'wordclass',wordClass};
  if(words.some(w=>wordMatchesFilter(w,filter))) groups.classes.push({id:'class:'+wordClass,label:wordClass==='adjektiv'?(grammarProfiles[language].adjectiveLabel??getWordClassLabel(wordClass,language)):getWordClassLabel(wordClass,language),example:examples(filter),filter});
 }
 if(language==='sv'){
  const filter:WordFilter={type:'category',categoryKey:'swedish-sj-sound'};
  if(words.some(w=>wordMatchesFilter(w,filter)))groups.grammar.push({id:'swedish-sj-sound',label:'Sj-ljudet',example:examples(filter),filter});
 }
 for(const category of publishedCatalog.categories){
  if(!availableCategoryIds.has(category.id))continue;
  const key=category.filterKey??category.id;
  const exam=examCategory(category.id)??examCategory(key);
  if(exam&&exam.language!==language)continue;
  const group=categoryGroup(key);
  if (reduced && sharedHiddenCategoryIds.has(category.id)) continue;
  // Keep legacy keys for game modes that depend on them (signs, toddler and geography).
  const filter:WordFilter={type:'category',categoryKey:category.filterKey&&!exam&&(key==='Babblarna'||isLegacyLanguage(language)&&!key.startsWith('practice-')&&key!=='french-expressions'&&key!=='math-cardinals'&&key!=='math-tens'&&key!=='pop-tv-programs'&&key!=='pop-tv-series'&&key!=='pop-music'&&key!=='pop-film'&&key!=='math-large'&&key!=='math-ordinals'&&key!=='famous-buildings'&&!['DisneyLionKing','PixarToyStory','PawPatrol','hogskoleprovet-sv'].includes(key))?category.filterKey:'id:'+category.id};
  let label=exam?.label??category.labels[language];
  if(language==='fr'&&key==='practice-particles')label='Négation';
  if(key==='Särskrivningar'&&language==='sv')label='Sammansatta ord';
  if(language==='en')label=({HarryPotter:'⚡ Harry Potter',Frost:'❄️ Frozen',OpenCompounds:'Open compounds',HyphenatedCompounds:'Hyphenated compounds',ClosedCompounds:'Closed compounds','Teckenspråk Vanliga':'🤟 Common signs','Teckenspråk Alfabet':'🔤 Alphabet'} as Record<string,string>)[key]??label;
  if(language==='sv')label=({HarryPotter:'⚡ Harry Potter','Teckenspråk Vanliga':'🤟 Vanliga tecken','Teckenspråk Alfabet':'🔤 Alfabet'} as Record<string,string>)[key]??label;
  if(language==='sr')label=({HarryPotter:'⚡ Хари Потер',Frost:'❄️ Залеђено краљевство','Teckenspråk Vanliga':'🤟 Уобичајени знакови','Teckenspråk Alfabet':'🔤 Алфабет'} as Record<string,string>)[key]??label;
  groups[group].push({id:category.id,label,section:group==='stories'?(key==='pop-music'?'music':(key==='PawPatrol'||key==='pop-tv-programs'||key==='pop-tv-series')?'tv':'film'):undefined,example:exam?.description??(group==='grammar'?examples(filter):undefined),filter});
 }
 return groups;
}
export const sameMenuFilter = (a: WordFilter,b:WordFilter) => a.type===b.type && (a.type==='all'||a.type==='wordclass'&&b.type==='wordclass'&&a.wordClass===b.wordClass||a.type==='category'&&b.type==='category'&&a.categoryKey===b.categoryKey);
