import jobs19 from '../../content/source/danish-19.json';
import {buildingMedia} from '@/content/media';
import {existsSync,readFileSync} from 'node:fs';
import expression37 from '../../content/source/danish-37.json';
import animal08 from '../../content/source/danish-08.json';
import animal09 from '../../content/source/danish-09.json';
import {localize,translations} from '@/content/gameLocale';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import Keyboard from '@/components/Keyboard';
import LanguageFlagSelector from '@/components/LanguageFlagSelector';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {languageOption} from '@/content/languages';
import {alphabetFor,guessLetters} from '@/utils/gameLanguageRules';
import {wordLevelLabels,gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {getLangTag,getBestVoice} from '@/utils/speechHelper';
import {isWordSolved} from '@/utils/letterInput';
import {wordMatchesFilter,isSeparateLevelWord,eligibleGameplayWords} from '@/utils/wordSelection';
import {categoryMenuText} from '@/content/categoryMenu';
import {partOfSpeechLabel} from '@/content/grammar';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
vi.mock('@/components/WordDisplay',()=>({default:(p:{word:string;guessedLetters:Set<string>})=><output data-testid="round-state">{p.word}:{[...p.guessedLetters].join('')}</output>}));
beforeEach(()=>{sessionStorage.setItem('blomkampen.startChoice.v1','word');});
afterEach(()=>{cleanup();localStorage.clear();sessionStorage.clear();});
it('registers the Danish locale and local Denmark flag without changing Bokmål',()=>{
 expect(languageOption('da')).toMatchObject({countryCode:'DK',name:'Dansk'});expect(languageOption('nb').countryCode).toBe('NO');expect(getLangTag('da')).toBe('da-DK');expect(getLangTag('nb')).toBe('nb-NO');
 render(<LanguageFlagSelector language="da" label="Ord på:" onChange={vi.fn()}/>);const flag=screen.getByRole('img',{name:'Dansk'});expect(flag).toHaveAttribute('data-word-flag','pole');expect(flag.querySelector('image')?.getAttribute('href')).toBe('/flags/dk.svg');
});
it('publishes only the reviewed animal subset with assessed levels and Danish labels',()=>{
 const allWords=publishedWords('da');expect(allWords.length).toBeGreaterThanOrEqual(1170);const words=allWords.filter(w=>w.entryId?.startsWith('danish.vocabulary.')&&w.categoryIds?.includes('animals'));expect(words).toHaveLength(10);expect(words.filter(w=>gameplayWordLevel(w,'da')==='easy')).toHaveLength(9);expect(words.find(w=>w.word==='ELEFANT')&&gameplayWordLevel(words.find(w=>w.word==='ELEFANT')!,'da')).toBe('medium');expect(words.every(w=>w.category==='Dyr'&&w.categoryIds?.includes('animals'))).toBe(true);expect(words.map(w=>w.word)).toContain('KAT');expect(words.map(w=>w.word)).not.toContain('KATT');expect(allWords.map(w=>w.word)).toContain('KUGLEPEN');
 expect(partOfSpeechLabel('noun','da')).toBe('Navneord');expect(categoryMenuText('da').all).toBe('Alle ord');expect(wordLevelLabels.da).toEqual({easy:'Let',medium:'Middel',hard:'Svær',all:'Alle niveauer'});
});
it('resolves both Danish clue choices independently in every word language for this subset',()=>{
 for(const w of publishedWords('da').filter(word=>word.entryId?.startsWith('danish.vocabulary.')&&word.categoryIds?.includes('animals')))for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[]){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).toBeTruthy();expect(p.vagueHint).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);}
 const cat=publishedWords('da').find(w=>w.word==='KAT')!;expect(getHintInLanguage(cat,'da','en').hint).toContain('meows');expect(getHintInLanguage(cat,'da','nb').hint).toContain('mjauer');expect(cat.word).toBe('KAT');
 const englishCat=publishedWords('en').find(w=>w.entryId==='legacy.en.0000')!;expect(getHintInLanguage(englishCat,'en','da').hint).toContain('miaver');expect(englishCat.word).toBe('CAT');
});
it('distinguishes available ordinal support from honestly unavailable local-exam clues',()=>{
 const ordinal=publishedWords('en').find(w=>w.entryId==='math.ordinal.100.en')!;const pair=getHintInLanguage(ordinal,'en','da');expect(pair.translationAvailable).toBe(true);expect(pair.hint).toContain('Skriv ordningstallet');expect(pair.vagueHint).toContain('99');expect(equivalentEntry(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===ordinal.entryId)!,'da')?.entryId).toBe('danish.ordinal.100');
 const uncovered=publishedWords('sv').find(w=>w.entryId==='hp.sv.2010-b.01')!;expect(uncovered).toBeTruthy();expect(getHintInLanguage(uncovered,'sv','da').translationAvailable).toBe(false);expect(getHintInLanguage(uncovered,'sv','da').hint).toContain('endnu ikke');
});
it('renders all 32 Danish keys in both layouts and preserves accent distinctions',()=>{
 render(<Keyboard language="da" guessedLetters={new Set()} correctLetters={new Set()} onGuess={vi.fn()} disabled={false} letterSize={1} rowCount={3} onRowCountChange={vi.fn()} userSetRowCount/>);
 const expected = [...alphabetFor('da')].sort();
 for(const layout of ['first', 'second']){
  const keys = screen.getAllByTestId('letter-row').flatMap(row => within(row).getAllByRole('button'));
  const labels = keys.map(key => key.getAttribute('aria-label'));
  expect(labels.sort()).toEqual(expected);
  for(const key of keys) expect(key).toHaveAccessibleName(key.getAttribute('aria-label')!);
  if(layout === 'first') fireEvent.click(screen.getByRole('button',{name:/ABCD/}));
 }
 expect(guessLetters('Æ','da')).toEqual(['Æ']);
 expect(guessLetters('E','sv')).toEqual(['E','É']);
});

it('starts a real built-in Danish round and accepts physical and on-screen guesses',()=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');
 const {container} = render(<MemoryRouter><HangmanGame forcedLanguage="da"/></MemoryRouter>);
 const round = screen.getByTestId('round-state');
 const before = round.textContent!.split(':')[0];
 expect(publishedWords('da').some(word => word.word === before)).toBe(true);
 const keyboard = container.querySelector<HTMLElement>('[data-game-keyboard]')!;
 fireEvent.keyDown(window,{key:'k'});
 fireEvent.click(within(keyboard).getByRole('button',{name:'Æ',exact:true}));
 expect(round.textContent!.split(':')[1]).toBe('KÆ');
},30000);


it('selects an actual available Danish voice instead of a higher-quality foreign voice',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(window,'speechSynthesis');
 const danish={lang:'da-DK',name:'Danish local',localService:true},norwegian={lang:'nb-NO',name:'Norwegian premium natural',localService:true};
 try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[norwegian,danish]}});expect(getBestVoice('da')).toBe(danish);expect(getBestVoice('nb')).toBe(norwegian);}
 finally{if(descriptor)Object.defineProperty(window,'speechSynthesis',descriptor);else delete (window as any).speechSynthesis;}
});
it('does not promise Danish pronunciation when only a Norwegian voice is available',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(window,'speechSynthesis');
 try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'nb-NO',name:'Norwegian',localService:true}]}});expect(getBestVoice('da')).toBeNull();}
 finally{if(descriptor)Object.defineProperty(window,'speechSynthesis',descriptor);else delete (window as any).speechSynthesis;}
});

it('keeps food meanings specific and preserves independent Danish answers',()=>{
 const words=publishedWords('da').filter(w=>w.categoryIds?.includes('food'));expect(words).toHaveLength(92);expect(words.filter(w=>gameplayWordLevel(w,'da')==='easy')).toHaveLength(33);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(45);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(14);
 const entry=(answer:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===answer)!;
 expect(entry('RIS').grammaticalNumber).toBe('plural');expect(entry('BOLLE').hint).toContain('sødt');expect(entry('BLÅBÆR').hint).toContain('skovbær');expect(entry('KØDBOLLE').acceptedAnswers).not.toContain('FRIKADELLE');
 expect(exerciseHint(publishedCatalog,entry('SLIK'),'ja').hint).toContain('グミ');expect(exerciseHint(publishedCatalog,entry('SLIK'),'ko').hint).toContain('젤리');
 for(const answer of ['ÆBLE','BRØD','ÆG','SYLTETØJ','GULEROD','KARTOFFEL']){const w=words.find(w=>w.word===answer)!;expect(w).toBeTruthy();expect(getHintInLanguage(w,'da','en').translationAvailable).toBe(true);expect(w.word).toBe(answer);}
});

it('covers every shared UI message in Danish while retaining all three word levels',()=>{
 for(const key of Object.keys(translations)){const text=localize('da',key);expect(text.trim()).toBeTruthy();if(key!=='Normal')expect(text).not.toBe(key);}
 expect(localize('da','Categories')).toBe('Kategorier');expect(localize('da','Show map')).toBe('Vis kort');expect(localize('da','wrong guesses allowed')).toBe('forkerte gæt tilladt');expect(Object.keys(wordLevelLabels.da)).toEqual(['easy','medium','hard','all']);
 expect(localize('en','Show map')).toBe('Show map');expect(localize('nb','Show map')).toBe('Vis kart');
});

it('keeps Danish nature meanings separate in both clue directions',()=>{
 const words=publishedWords('da').filter(w=>w.categoryIds?.includes('nature')&&!w.entryId?.startsWith('danish.nature.'));expect(words).toHaveLength(50);expect(words.filter(w=>gameplayWordLevel(w,'da')==='easy')).toHaveLength(34);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(15);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(1);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('SKY').conceptId).not.toBe(entry('HIMMEL').conceptId);expect(entry('FLOD').conceptId).not.toBe(entry('BÆK').conceptId);expect(entry('IS').hint).toContain('frosset');expect(entry('Ø').acceptedAnswers).toEqual(['Ø']);expect(entry('JORD').hint).not.toContain('jorden');
 expect(exerciseHint(publishedCatalog,entry('TRÆ'),'nb').hint).not.toContain('engelsk');expect(exerciseHint(publishedCatalog,entry('BLAD'),'nb').hint).toContain('del av en plante');expect(exerciseHint(publishedCatalog,entry('TORDEN'),'fi').hint).toContain('ääni');expect(exerciseHint(publishedCatalog,entry('KLIPPE'),'fi').hint).toContain('kallioseinämä');
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(exerciseHint(publishedCatalog,peer('legacy.sv.0152.nb'),'da').hint).toContain('samlet');expect(exerciseHint(publishedCatalog,peer('legacy.sv.0166.fi'),'da').hint).toContain('uvejr');expect(exerciseHint(publishedCatalog,peer('legacy.sv.0176.fi'),'da').hint).toContain('overfladen');
 expect(peer('legacy.sv.0152.nb').acceptedAnswers).toEqual(['LØV']);expect(peer('legacy.sv.0166.fi').acceptedAnswers).toEqual(['UKKONEN']);expect(peer('legacy.sv.0176.fi').acceptedAnswers).toEqual(['KALLIO']);
});

it('uses the existing school category with explicit levels, native gender and plural',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.vocabulary.')&&w.categoryIds?.includes('legacy-536b6f6c61'));expect(words).toHaveLength(20);expect(words.every(w=>w.category==='Skole')).toBe(true);expect(words.filter(w=>gameplayWordLevel(w,'da')==='easy')).toHaveLength(5);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(13);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(2);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;expect(entry('NOTESBOG').grammaticalGender).toBe('common');expect(entry('LEKTIER').grammaticalNumber).toBe('plural');expect(entry('PRØVE').categoryIds).toEqual(['legacy-536b6f6c61']);expect(entry('FRIKVARTER').exerciseType).toBe('vocabulary');
 expect(exerciseHint(publishedCatalog,entry('VEN'),'nb').hint).not.toMatch(/venn/i);expect(exerciseHint(publishedCatalog,entry('TEGNING'),'fr').vagueHint).toContain('cette image');expect(publishedWords('da').map(w=>w.word)).toContain('KUGLEPEN');
});

it('separates ballpoint from broad pen meanings and keeps objects playable',()=>{
 const words=publishedWords('da').filter(w=>w.categoryIds?.includes('legacy-53616b6572')&&w.entryId?.startsWith('danish.vocabulary.'));expect(words).toHaveLength(42);expect(words.every(w=>w.category==='Ting')).toBe(true);for(const[level,count]of [['easy',19],['medium',19],['hard',4]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 const pen=publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord==='KUGLEPEN')!,english=publishedCatalog.entries.find(e=>e.entryId==='legacy.en.0202')!,spanish=publishedCatalog.entries.find(e=>e.entryId==='shared.next.0202.es')!;
 expect(pen.conceptId).not.toBe(english.conceptId);expect(pen.translationEntryIds?.en).toBeUndefined();expect(equivalentEntry(publishedCatalog,english,'da')).toMatchObject({entryId:'danish.semantic.91.01',displayWord:'PEN'});expect(equivalentEntry(publishedCatalog,pen,'en')).toBeNull();expect(equivalentEntry(publishedCatalog,spanish,'da')?.entryId).toBe(pen.entryId);expect(equivalentEntry(publishedCatalog,pen,'es')?.entryId).toBe(spanish.entryId);
 expect(exerciseHint(publishedCatalog,pen,'en').hint).toContain('tiny ball');expect(exerciseHint(publishedCatalog,english,'da').hint).toBe('Et skriveredskab, som bruger blæk.');expect(exerciseHint(publishedCatalog,spanish,'da').hint).toContain('lille kugle');
 expect(english.acceptedAnswers).toEqual(['PEN']);expect(spanish.acceptedAnswers).toEqual(['BOLÍGRAFO']);expect(words.find(w=>w.word==='SPEJL')?.hint).not.toContain('spejlbillede');expect(words.find(w=>w.word==='BAMSE')?.hint).toContain('bjørn');expect(words.find(w=>w.word==='KIKKERT')?.hint).toContain('to rør');
});

it('adds individually assessed animal forms without changing prior meanings',()=>{
 const words=publishedWords('da').filter(w=>animal08.entries.some(e=>e.entryId===w.entryId));expect(words).toHaveLength(55);for(const[level,count]of [['easy',27],['medium',22],['hard',6]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 expect(publishedWords('da').filter(w=>w.categoryIds?.includes('animals'))).toHaveLength(92);const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('SORT PANTER').acceptedAnswers).toEqual(['SORT PANTER']);expect(entry('PAPEGØJE')).toBeTruthy();expect(entry('GIRAF').acceptedAnswers).toEqual(['GIRAF']);expect(entry('KÆNGURU').acceptedAnswers).toEqual(['KÆNGURU']);expect(entry('SKILDPADDE').hint).toContain('skjold');expect(exerciseHint(publishedCatalog,entry('SKILDPADDE'),'en').vagueHint).toContain('many species');expect(exerciseHint(publishedCatalog,entry('HVAL'),'nb').hint).not.toContain('et hull');
 expect(entry('HØNE').conceptId).not.toBe(entry('KYLLING').conceptId);expect(entry('REGNORM').conceptId).not.toBe(entry('SLANGE').conceptId);expect(entry('LAM').grammaticalGender).toBe('neuter');expect(entry('LAMB')).toBeUndefined();
 const duck=publishedWords('en').find(w=>w.entryId==='legacy.en.0004')!;expect(getHintInLanguage(duck,'en','da').translationAvailable).toBe(true);expect(duck.word).toBe('DUCK');expect(getHintInLanguage(duck,'en','da').hint).toContain('fladt næb');
});

it('keeps the remaining Bokmål-reference animal meanings distinct and playable in Danish',()=>{
 const words=publishedWords('da').filter(w=>animal09.entries.some(e=>e.entryId===w.entryId));expect(words).toHaveLength(15);expect(words.filter(w=>gameplayWordLevel(w,'da')==='easy')).toHaveLength(13);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(2);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 for(const word of ['HOV','MÅGE','SNUDE','NÆB','FØL','REDE','SKADE'])expect(entry(word).acceptedAnswers).toEqual([word]);
 expect(entry('ORM').conceptId).not.toBe(entry('REGNORM').conceptId);expect(entry('ORM').conceptId).not.toBe(entry('SLANGE').conceptId);expect(entry('ORM').hint).toContain('uden ben');expect(entry('REGNORM').hint).toContain('mulden');expect(entry('FØL').grammaticalGender).toBe('neuter');expect(entry('SKADE').hint).toContain('fugl');
 const peer=publishedCatalog.entries.find(e=>e.entryId===entry('NÆB').translationEntryIds?.nb)!;expect(peer.acceptedAnswers).toEqual(['NEBB']);expect(exerciseHint(publishedCatalog,peer,'da').hint).toBe(entry('NÆB').hint);expect(peer.acceptedAnswers).toEqual(['NEBB']);
});

it('uses Danish color forms and native word classes with independently assessed levels',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.color.'));expect(words).toHaveLength(27);for(const[level,count]of [['easy',12],['medium',5],['hard',10]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 expect(words.every(w=>w.category==='Farver')).toBe(true);const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('GYLDEN').partOfSpeech).toBe('adjective');expect(entry('SØLVFARVET').partOfSpeech).toBe('adjective');expect(entry('OKKER')).toMatchObject({partOfSpeech:'noun',grammaticalGender:'common'});expect(entry('LYS').partOfSpeech).toBe('adjective');expect(entry('RUSTBRUN').partOfSpeech).toBe('adjective');
 expect(entry('LILLA').conceptId).not.toBe(entry('VIOLET').conceptId);expect(entry('LILLA').hint).toContain('farvefamilie');expect(entry('VIOLET').hint).toContain('blålilla');expect(exerciseHint(publishedCatalog,entry('VIOLET'),'en').hint).toContain('blue-leaning');expect(entry('BORDEAUX').categoryIds).toEqual(['legacy-46c3a472676572']);expect(entry('HIMMELBLÅ').acceptedAnswers).toEqual(['HIMMELBLÅ']);
 const english=publishedWords('en').find(w=>w.entryId==='legacy.en.0060')!;expect(english.word).toBe('RED');expect(getHintInLanguage(english,'en','da').hint).toBe(entry('RØD').hint);
});


it('keeps Danish body meanings, gender, image identity and source categories intact',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.body.'));expect(words).toHaveLength(37);
 for(const[level,count]of [['easy',16],['medium',15],['hard',6]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('LÅR').conceptId).not.toBe(entry('BEN').conceptId);expect(entry('BEN').hint).toContain('står og går');expect(entry('MAVE').hint).toContain('Forsiden');expect(entry('HÅR').grammaticalNumber).toBeUndefined();expect(entry('ØJENBRYN').grammaticalGender).toBe('neuter');expect(entry('ØJENVIPPE').grammaticalGender).toBe('common');
 expect(entry('ØJENBRYN').conceptId).not.toBe(entry('ØJENVIPPE').conceptId);expect(entry('HJERNE').conceptId).not.toBe(entry('HJERTE').conceptId);
 expect(entry('RØNTGENBILLEDE').categoryIds).toEqual(['legacy-4b726f7070656e','french-expressions']);expect(entry('RØNTGENBILLEDE').acceptedAnswers).toEqual(['RØNTGENBILLEDE']);expect(entry('RØNTGENBILLEDE').hint).toContain('Et billede');
 const image=words.find(w=>w.word==='RØNTGENBILLEDE')!,source=publishedWords('en').find(w=>w.entryId==='shared.expression.x-ray.en')!;for(const filter of [{type:'all'},{type:'all',includeThemes:true},{type:'category',categoryKey:'id:legacy-4b726f7070656e'},{type:'category',categoryKey:'id:french-expressions'}]as const)expect(wordMatchesFilter(image,filter)).toBe(wordMatchesFilter(source,filter));
 const hand=publishedWords('en').find(w=>w.entryId==='legacy.en.0227')!;expect(getHintInLanguage(hand,'en','da').translationAvailable).toBe(true);expect(getHintInLanguage(hand,'en','da').hint).toBe(entry('HÅND').hint);expect(hand.word).toBe('HAND');
 expect(exerciseHint(publishedCatalog,entry('HÅR'),'de').hint).toContain('Feine Fäden');expect(exerciseHint(publishedCatalog,entry('ØJENBRYN'),'fi').hint).toContain('juova');
});


it('uses native Danish clothing forms and preserves unresolved broad meanings honestly',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.clothing.'));expect(words).toHaveLength(26);
 for(const[level,count]of [['easy',6],['medium',10],['hard',10]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('PYJAMAS').grammaticalNumber).toBe('singular');for(const word of ['BUKSER','SKO','STRØMPER','MANCHETTER'])expect(entry(word).grammaticalNumber).toBe('plural');expect(entry('BADETØJ').grammaticalNumber).toBeUndefined();
 expect(entry('HUE').conceptId).not.toBe(entry('HAT').conceptId);expect(entry('KASKET').conceptId).not.toBe(entry('HAT').conceptId);expect(entry('HELDRAGT').hint).toContain('ét stykke');
 expect(entry('T-SHIRT').categoryIds).toEqual(['legacy-4b6cc3a4646572','french-expressions']);for(const word of words)expect(isWordSolved(word.word,new Set(alphabetFor('da')))).toBe(true);expect(alphabetFor('da')).not.toContain('-');
 const gloves=publishedWords('en').find(w=>w.entryId==='legacy.en.0495')!;expect(equivalentEntry(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===gloves.entryId)!,'da')?.displayWord).toBe('HANDSKER');expect(getHintInLanguage(gloves,'en','da').translationAvailable).toBe(true);expect(gloves.word).toBe('GLOVES');
});


it('keeps home meanings and native genders independent from source language forms',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.home.'));expect(words).toHaveLength(39);
 for(const[level,count]of [['easy',12],['medium',15],['hard',12]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('SKÅL').grammaticalGender).toBe('common');expect(entry('LÅG').grammaticalGender).toBe('neuter');expect(entry('GANG').partOfSpeech).toBe('noun');expect(entry('LOFT').hint).toContain('Rummet øverst');
 expect(entry('STENTERRASSE').conceptId).not.toBe(entry('TRÆTERRASSE').conceptId);expect(entry('STENTERRASSE').hint).toContain('sten eller fliser');expect(entry('TRÆTERRASSE').hint).toContain('brædder');expect(entry('GULVTÆPPE').hint).toContain('indenfor');
 for(const word of words){expect(wordMatchesFilter(word,{type:'category',categoryKey:'id:legacy-48656d6d61'})).toBe(true);expect(isWordSolved(word.word,new Set(alphabetFor('da')))).toBe(true);}

});


it('resolves mixed glove, tie, box and dish peers without false exact equivalents',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(equivalentEntry(publishedCatalog,peer('legacy.en.0495'),'da')?.displayWord).toBe('HANDSKER');expect(equivalentEntry(publishedCatalog,peer('legacy.sv.0495.nb'),'da')?.displayWord).toBe('VANTER');expect(equivalentEntry(publishedCatalog,peer('legacy.sv.0495'),'da')).toBeNull();expect(exerciseHint(publishedCatalog,peer('legacy.sv.0495'),'da')?.hint).not.toContain('særskilt rum');
 expect(equivalentEntry(publishedCatalog,peer('legacy.en.0507'),'da')?.displayWord).toBe('SLIPS');expect(equivalentEntry(publishedCatalog,peer('legacy.sv.0507.nb'),'da')?.displayWord).toBe('KRAVAT');
 expect(equivalentEntry(publishedCatalog,peer('beginner.sv.20261104.noun.12'),'da')?.displayWord).toBe('KASSE');expect(equivalentEntry(publishedCatalog,peer('beginner.sv.20261104.noun.12.nb'),'da')?.displayWord).toBe('ÆSKE');expect(equivalentEntry(publishedCatalog,peer('sync.nb.54.003'),'da')?.entryId).toBe(entry('KASSE').entryId);
 expect(equivalentEntry(publishedCatalog,peer('beginner.sv.20261104.noun.15.fi'),'da')?.displayWord).toBe('UNDERKOP');expect(equivalentEntry(publishedCatalog,peer('beginner.sv.20261104.noun.15.nb'),'da')?.displayWord).toBe('FAD');expect(equivalentEntry(publishedCatalog,peer('beginner.sv.20261104.noun.15'),'da')).toBeNull();expect(entry('UNDERKOP').grammaticalGender).toBe('common');
 for(const word of ['HANDSKER','VANTER','SLIPS','KRAVAT','KASSE','ÆSKE','UNDERKOP','FAD'])expect(isWordSolved(word,new Set(alphabetFor('da')))).toBe(true);
 expect(equivalentEntry(publishedCatalog,peer('subject.clothing.necktie.ja'),'da')?.entryId).toBe(entry('SLIPS').entryId);expect(equivalentEntry(publishedCatalog,entry('SLIPS'),'ja')).toBeNull();expect(exerciseHint(publishedCatalog,entry('SLIPS'),'ja')?.hint).toContain('シャツ');
});


it('preserves general and maternal Danish family relations with separate exact levels',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.family.'));expect(words).toHaveLength(26);for(const[level,count]of [['easy',4],['medium',12],['hard',10]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 for(const[a,b]of [['BEDSTEMOR','MORMOR'],['BEDSTEFAR','MORFAR'],['ONKEL','MORBROR'],['TANTE','MOSTER'],['NEVØ','BRORSØN'],['NIECE','BRORDATTER'],['OLDEMOR','MORMORS MOR']])expect(entry(a).conceptId).not.toBe(entry(b).conceptId);
 expect(entry('TVILLINGER').grammaticalNumber).toBe('plural');expect(entry('FORÆLDER').grammaticalNumber).toBe('singular');expect(entry('STEDSØN').hint).toContain('partners søn');expect(entry('STEDFAR').hint).toContain('ikke er din egen far');
 expect(exerciseHint(publishedCatalog,entry('NEVØ'),'fi')?.vagueHint).toContain('sisaruksesi');for(const w of words)expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);
});


it('keeps cousin gender and both maternal great-grandfather branches explicit',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(entry('FÆTTER').conceptId).not.toBe(entry('KUSINE').conceptId);expect(entry('FÆTTER').hint).toContain('dreng');expect(entry('KUSINE').hint).toContain('pige');
 expect(getHintInLanguage(publishedWords('en').find(w=>w.entryId==='legacy.en.0306')!,'en','da').translationAvailable).toBe(true);expect(equivalentEntry(publishedCatalog,peer('legacy.en.0306'),'da')).toMatchObject({entryId:'danish.semantic.91.02',displayWord:'SØSKENDEBARN'});
 expect(equivalentEntry(publishedCatalog,peer('shared.next.0312.en'),'da')?.displayWord).toBe('MORFARS FAR');expect(equivalentEntry(publishedCatalog,peer('legacy.sv.0312.nb'),'da')?.displayWord).toBe('MORMORS FAR');expect(peer('legacy.sv.0312.nb').acceptedAnswers).toEqual(['MORS MORFAR']);
 for(const word of ['FÆTTER','KUSINE','MORFARS FAR','MORMORS FAR'])expect(isWordSolved(word,new Set(alphabetFor('da')))).toBe(true);
});

it('reuses reviewed food answers and distinguishes dessert, berries and the whole dish',()=>{
 const entriesByWord = new Map(publishedCatalog.entries.filter(e => e.language === 'da').reverse().map(e => [e.displayWord,e]));
 const entriesById = new Map(publishedCatalog.entries.map(e => [e.entryId,e]));
 const entry = (word:string) => entriesByWord.get(word)!;
 const peer = (id:string) => entriesById.get(id)!;
 const words = publishedWords('da');
 const english = new Map(publishedWords('en').map(w => [w.entryId,w]));
 const norwegian = new Map(publishedWords('nb').map(w => [w.entryId,w]));
 for(const[id,word]of [['legacy.en.0588','PANDEKAGE'],['legacy.en.0589','JORDBÆR'],['legacy.en.0592','KØDBOLLE'],['sync.nb.54.002','KØDBOLLE'],['legacy.en.0593','VANDMELON']])expect(equivalentEntry(publishedCatalog,peer(id),'da')?.entryId).toBe(entry(word).entryId);
 for(const word of ['PANDEKAGE','JORDBÆR','KØDBOLLE','VANDMELON'])expect(words.filter(w=>w.word===word)).toHaveLength(1);
 expect(entry('SPISEIS').conceptId).not.toBe(entry('IS').conceptId);expect(entry('SPISEIS').hint).toContain('dessert');expect(entry('IS').categoryIds).toContain('nature');expect(entry('AMERIKANSK BLÅBÆR').conceptId).not.toBe(entry('BLÅBÆR').conceptId);expect(entry('AMERIKANSK BLÅBÆR').hint).toContain('lyst frugtkød');
 expect(entry('SALAT').hint).toContain('blade');expect(entry('FRUGTSALAT').hint).toContain('frugt');expect(entry('PEBERFRUGT').hint).toContain('mild');expect(entry('CHAMPIGNON').hint).toContain('dyrket');expect(entry('BØNNE').vagueHint).toContain('nyreformede');expect(entry('LØG').grammaticalGender).toBe('neuter');
 for(const word of ['MAD','GRØD','MAJS','JORDNØDDESMØR'])expect(entry(word).grammaticalNumber).toBeUndefined();expect(entry('MAD').grammaticalGender).toBe('common');
 for(const w of words.filter(w=>w.entryId?.startsWith('danish.food.'))){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);const source=english.get(entry(w.word).translationEntryIds?.en)??norwegian.get(entry(w.word).translationEntryIds?.nb)!;for(const f of [{type:'all'},{type:'all',includeThemes:true},{type:'category',categoryKey:'id:food'},{type:'category',categoryKey:'id:french-expressions'}]as const)expect(wordMatchesFilter(w,f)).toBe(wordMatchesFilter(source,f));}
});

it('keeps open Danish bread and closed sandwiches separate from broader legacy prompts',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(equivalentEntry(publishedCatalog,peer('legacy.sv.0125.nb'),'da')?.displayWord).toBe('SMØRREBRØD');expect(equivalentEntry(publishedCatalog,peer('sync.nb.54.001'),'da')?.displayWord).toBe('SANDWICH');expect(equivalentEntry(publishedCatalog,peer('legacy.en.0125'),'da')).toMatchObject({entryId:'danish.selected.closed-sandwich',displayWord:'SANDWICH'});expect(exerciseHint(publishedCatalog,peer('legacy.en.0125'),'da')?.hint).toContain('mellem to eller flere');
 expect(exerciseHint(publishedCatalog,entry('SMØRREBRØD'),'en')?.vagueHint).toContain('no upper slice');expect(exerciseHint(publishedCatalog,entry('SANDWICH'),'fi')?.hint).toContain('välissä');expect(equivalentEntry(publishedCatalog,peer('shared.food.legacy.sv.0125.ja'),'da')?.displayWord).toBe('SANDWICH');expect(equivalentEntry(publishedCatalog,entry('SANDWICH'),'ja')).toBeNull();expect(peer('shared.food.legacy.sv.0125.ja').acceptedAnswers).toEqual(['サンドイッチ']);
 for(const word of ['SMØRREBRØD','SANDWICH']){expect(isWordSolved(word,new Set(alphabetFor('da')))).toBe(true);expect(gameplayWordLevel(publishedWords('da').find(w=>w.word===word)!,'da')).toBe('hard');}
});

it('uses the original25 occupation-block words with reviewed gender and category filters',()=>{
 const originalIds=new Set(jobs19.entries.map(e=>e.entryId));const words=publishedWords('da').filter(w=>originalIds.has(w.entryId??''));expect(words).toHaveLength(25);expect(words.every(w=>w.category==='💼 Erhverv')).toBe(true);for(const[level,count]of [['easy',4],['medium',9],['hard',12]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('POSTBUD').grammaticalGender).toBe('neuter');expect(entry('SYGEPLEJERSKE').grammaticalGender).toBe('common');expect(entry('BRANDMAND').grammaticalGender).toBe('common');expect(entry('FARMACEUT').hint).toContain('uddannelse i lægemidler');expect(entry('APOTEKER')).toBeUndefined();expect(entry('MALER').hint).toContain('bygningsflader');expect(entry('LANDMAND').hint).toContain('eller holder husdyr');expect(exerciseHint(publishedCatalog,entry('LANDMAND'),'en')?.hint).toContain('or keeping farm animals');
 expect(entry('GARTNER').categoryIds).toEqual(['legacy-59726b656e','french-expressions']);
 for(const word of words){expect(isWordSolved(word.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(word,{type:'category',categoryKey:'id:legacy-59726b656e'})).toBe(true);const source=publishedWords('en').find(w=>w.entryId===entry(word.word).translationEntryIds?.en)!;for(const f of [{type:'all'},{type:'all',includeThemes:true},{type:'category',categoryKey:'id:french-expressions'}]as const)expect(wordMatchesFilter(word,f)).toBe(wordMatchesFilter(source,f));}
 const doctor=publishedWords('en').find(w=>w.entryId==='legacy.en.0516')!;expect(getHintInLanguage(doctor,'en','da').translationAvailable).toBe(true);expect(getHintInLanguage(doctor,'en','da').hint).toBe(entry('LÆGE').hint);expect(doctor.word).toBe('DOCTOR');
});

it('separates furniture joinery and larger building woodwork without narrowing broad prompts',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(entry('SNEDKER').conceptId).not.toBe(entry('TØMRER').conceptId);expect(entry('SNEDKER').hint).toContain('møbler, døre');expect(entry('TØMRER').hint).toContain('tagkonstruktioner');expect(exerciseHint(publishedCatalog,entry('TØMRER'),'en')?.hint).toContain('larger wooden parts');expect(exerciseHint(publishedCatalog,entry('SNEDKER'),'fr')?.vagueHint).toContain('tiroir');
 for(const id of ['subject.job.carpenter.de','subject.job.carpenter.fr','subject.job.carpenter.fi','legacy.sr.0528'])expect(equivalentEntry(publishedCatalog,peer(id),'da')?.displayWord).toBe('SNEDKER');expect(equivalentEntry(publishedCatalog,peer('legacy.en.0528'),'da')).toBeNull();expect(equivalentEntry(publishedCatalog,peer('subject.job.carpenter.ja'),'da')).toBeNull();expect(exerciseHint(publishedCatalog,peer('subject.job.carpenter.ja'),'da')?.hint).toContain('ting af træ');expect(peer('subject.job.carpenter.ja').acceptedAnswers).toEqual(['だいく']);
 for(const word of ['SNEDKER','TØMRER']){expect(isWordSolved(word,new Set(alphabetFor('da')))).toBe(true);expect(gameplayWordLevel(publishedWords('da').find(w=>w.word===word)!,'da')).toBe('medium');}
});

it('keeps Danish state adjectives, activity nouns and duplicate football meanings distinct',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('MISUNDELIG').hint).toContain('en anden har');expect(entry('ENSOM').vagueHint).toContain('mange mennesker');expect(entry('SELVVÆRD').hint).toContain('menneske');expect(entry('SELVVÆRD').partOfSpeech).toBe('noun');expect(entry('GLAD').partOfSpeech).toBe('adjective');expect(entry('KRAM').grammaticalGender).toBe('neuter');expect(entry('RONING').hint).toContain('beslag');expect(entry('KAJAKRONING').hint).toContain('hver ende');expect(entry('ISHOCKEY').hint).toContain('puck');expect(entry('LANDHOCKEY').vagueHint).toContain('hverken skøjter eller puck');
 const football=publishedCatalog.entries.find(e=>e.entryId==='legacy.en.0614')!;expect(equivalentEntry(publishedCatalog,football,'da')?.displayWord).toBe('FODBOLD');expect(publishedWords('da').filter(w=>w.word==='FODBOLD')).toHaveLength(1);
 for(const w of publishedWords('da').filter(w=>w.entryId?.startsWith('danish.feelings.')||w.entryId?.startsWith('danish.sports.'))){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);for(const l of ['en','nb','fr','fi']as const)expect(getHintInLanguage(w,'da',l).translationAvailable).toBe(true);}
});

it('keeps romantic grief apart from broader loss-of-love prompts',()=>{
 const grief=publishedCatalog.entries.find(e=>e.entryId==='danish.selected.romantic-grief')!,spanish=publishedCatalog.entries.find(e=>e.entryId==='shared.next.heartbreak.es')!;
 expect(grief.acceptedAnswers).toEqual(['KÆRESTESORGER']);expect(grief.grammaticalNumber).toBe('plural');expect(equivalentEntry(publishedCatalog,spanish,'da')).toBeNull();expect(exerciseHint(publishedCatalog,spanish,'da')?.hint).toContain('Fravær eller tab');expect(exerciseHint(publishedCatalog,grief,'es')?.hint).toContain('Tristeza profunda');expect(isWordSolved(grief.displayWord,new Set(alphabetFor('da')))).toBe(true);
});

it('uses native Danish infinitives and verbal expressions without duplicating nouns or foreign tense exercises',()=>{
 const entry=(w:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===w)!;
 expect(entry('LØBE').partOfSpeech).toBe('verb');expect(entry('LØB').partOfSpeech).toBe('noun');expect(entry('LAVE MAD').partOfSpeech).toBe('verbal-expression');expect(entry('GØRE RENT').partOfSpeech).toBe('verbal-expression');expect(partOfSpeechLabel(entry('LÆRE FRA SIG').partOfSpeech,'da')).toBe('Udsagnsordsforbindelse');expect(entry('FLØJTE').partOfSpeech).toBe('noun');expect(entry('FLØJTE MED MUNDEN').partOfSpeech).toBe('verbal-expression');expect(entry('REDE').partOfSpeech).toBe('noun');expect(entry('REDE HÅR').partOfSpeech).toBe('verbal-expression');expect(entry('SIDDE').hint).toContain('hvile');expect(entry('SÆTTE SIG').hint).toContain('fra stående');expect(entry('LEDE').hint).toContain('prøve at finde');expect(entry('FINDE').hint).toContain('opdage');
 for(const w of publishedWords('da').filter(w=>w.entryId?.startsWith('danish.action.'))){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(w.category).toBe('🏃 Handlinger');expect(entry(w.word).grammaticalGender).toBeUndefined();expect(entry(w.word).learningGoals).not.toContain('tense');expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-48616e646c696e676172'})).toBe(true);}
 for(const w of ['GÅ','SMILE','DELE','GIVE','TAGE','BÆRE','TRÆKKE','LÅSE','FOLDE','VOKSE'])expect(publishedWords('da').filter(p=>p.word===w)).toHaveLength(1);
 const ran=publishedCatalog.entries.find(e=>e.entryId==='legacy.en.0366')!;expect(ran.displayWord).toBe('RAN');expect(ran.learningGoals).toContain('tense');expect(entry('LØBE').learningGoals).not.toContain('tense');
});

it('handles four mixed action scopes without narrowing broad source questions or duplicating answers',()=>{
 const entry=(w:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===w)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(entry('KLIPPE').partOfSpeech).toBe('noun');expect(entry('KLIPPE MED SAKS').partOfSpeech).toBe('verbal-expression');expect(entry('SKÆRE').hint).toContain('æggen på en kniv');expect(entry('KNÆKKE').hint).toContain('briste i to');expect(entry('ØDELÆGGE').hint).toContain('ikke længere kan bruges');
 for(const id of ['beginner.en.20261104.verb.cut','beginner.en.verb.cut.fi','sync.nb.54.006','vocabulary.fi.20261105.verb.break']){expect(equivalentEntry(publishedCatalog,peer(id),'da')).toBeNull();expect(exerciseHint(publishedCatalog,peer(id),'da')?.hint).toBeTruthy();}
 expect(equivalentEntry(publishedCatalog,peer('sync.nb.49.056'),'da')?.displayWord).toBe('ØDELÆGGE');expect(equivalentEntry(publishedCatalog,peer('sync.nb.49.079'),'da')?.displayWord).toBe('KRYBE');expect(equivalentEntry(publishedCatalog,peer('beginner.fr.20261104.basic.verb.crawl'),'da')?.displayWord).toBe('KRYBE');expect(entry('KRAVLE').hint).toContain('på alle fire');expect(entry('KRYBE').hint).toContain('maven');
 expect(equivalentEntry(publishedCatalog,peer('sync.nb.49.080'),'da')?.displayWord).toBe('GRIBE FAT');expect(entry('GRIBE FAT').hint).toContain('holde om');expect(entry('GRIBE').hint).toContain('noget i bevægelse');expect(entry('TAGE').conceptId).not.toBe(entry('GRIBE FAT').conceptId);
 expect(publishedWords('da').filter(e=>e.word==='KLIPPE').map(e=>e.partOfSpeech).sort()).toEqual(['noun','verb']);
 for(const w of ['GRIBE','GRIBE FAT','TAGE','KRAVLE','KRYBE','KLIPPE MED SAKS','SKÆRE','KNÆKKE','ØDELÆGGE'])expect(publishedWords('da').filter(e=>e.word===w),w).toHaveLength(1);
 for(const w of publishedWords('da').filter(e=>e.entryId?.startsWith('danish.selected.action.'))){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(w.category).toBe('🏃 Handlinger');expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-48616e646c696e676172'})).toBe(true);for(const l of ['en','nb','fr','fi','ko']as const)expect(getHintInLanguage(w,'da',l).translationAvailable).toBe(true);}
});

it('spells Danish quantities with reviewed tens and reuses hundred and thousand across categories',()=>{
 const words=publishedWords('da').filter(e=>e.entryId?.startsWith('danish.number.'));expect(words).toHaveLength(30);
 const entriesById = new Map(publishedCatalog.entries.map(item => [item.entryId, item]));
 const entry = (id: string) => entriesById.get(id)!;
 const bokmalByConcept = new Map<string, (typeof words)[number]>();
 for (const candidate of publishedWords('nb')) {
   const { conceptId } = entry(candidate.entryId!);
   if (!bokmalByConcept.has(conceptId)) bokmalByConcept.set(conceptId, candidate);
 }
 const word=(value:number)=>words.find(w=>w.entryId==='danish.number.'+value)!;
 expect(partOfSpeechLabel('numeral','da')).toBe('Talord');
 for(const [value,answer]of [[1,'EN'],[3,'TRE'],[7,'SYV'],[8,'OTTE'],[14,'FJORTEN'],[20,'TYVE'],[30,'TREDIVE'],[40,'FYRRE'],[50,'HALVTREDS'],[60,'TRES'],[70,'HALVFJERDS'],[80,'FIRS'],[90,'HALVFEMS'],[100,'HUNDREDE'],[1000,'TUSIND'],[1000000,'EN MILLION']]as const)expect(word(value).word).toBe(answer);
 expect(entry('danish.number.1').acceptedAnswers).toEqual(['EN','ET']);expect(entry('danish.number.100').acceptedAnswers).toContain('HUNDRED');expect(entry('danish.number.1000').acceptedAnswers).toContain('TUSINDE');expect(word(1000).word).toBe('TUSIND');
 for(const [level,count]of [['easy',10],['medium',14],['hard',6]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const value of [100,1000]){const w=word(value);expect(words.filter(e=>e.word===w.word)).toHaveLength(1);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:math-cardinals'})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:math-large'})).toBe(true);expect(equivalentEntry(publishedCatalog,entry('math.large.'+value+'.en'),'da')?.entryId).toBe(w.entryId);}
 const letters = new Set(alphabetFor('da'));
 for (const w of words) {
   const danishEntry = entry(w.entryId!);
   expect(w.partOfSpeech).toBe('numeral');
   expect(isWordSolved(w.word, letters)).toBe(true);
   expect(danishEntry.grammaticalGender).toBeUndefined();
   expect(getHintInLanguage(w, 'da', 'zh-Hans').hint).toContain('丹麦语');
   expect(getHintInLanguage(w, 'da', 'ja').hint).toContain('デンマーク語');
   expect(getHintInLanguage(w, 'da', 'ko').hint).toContain('덴마크어');
   const source = bokmalByConcept.get(danishEntry.conceptId)!;
   for (const filter of [{ type: 'all' }, { type: 'all', includeThemes: true }] as const) {
     expect(wordMatchesFilter(w, filter)).toBe(wordMatchesFilter(source, filter));
   }
 }
 expect(word(3).word).not.toBe('TRÆ');expect(words.some(w=>w.categoryIds?.includes('math-ordinals'))).toBe(false);expect(getHintInLanguage(word(1000000),'da','en').vagueHint).toContain('thousand times a thousand');
});

it('reuses watercourse answers and keeps plant seeds, animal frogs and precise spruce meanings distinct',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 for(const[id,word]of [['legacy.en.0163','BÆK'],['legacy.en.0599','VANDFALD'],['shared.next.0163.en','FLOD']]){expect(equivalentEntry(publishedCatalog,peer(id),'da')?.entryId).toBe(entry(word).entryId);expect(exerciseHint(publishedCatalog,peer(id),'da')?.hint).toBe(entry(word).hint);expect(publishedWords('da').filter(e=>e.word===word)).toHaveLength(1);}
 expect(entry('PLANTEFRØ').grammaticalGender).toBe('neuter');expect(entry('PLANTEFRØ').categoryIds).toEqual(['nature']);expect(entry('FRØ').grammaticalGender).toBe('common');expect(entry('FRØ').categoryIds).toEqual(['animals']);expect(entry('NÅL').hint).toContain('blad');expect(entry('RØDGRAN').hint).toContain('rødbrun bark');expect(entry('GRAN')).toBeUndefined();expect(equivalentEntry(publishedCatalog,peer('beginner.sv.20261104.noun.37'),'da')?.displayWord).toBe('RØDGRAN');expect(exerciseHint(publishedCatalog,entry('RØDGRAN'),'en')?.hint).toContain('European conifer');
 expect(entry('SOLSKIN').hint).toContain('Lys');expect(entry('SOL').hint).toContain('Stjernen');expect(entry('TORDENVEJR').hint).toContain('Uvejr');expect(entry('TORDEN').hint).toContain('lyd');
 for(const word of ['SOLSKIN','TORDENVEJR','GRUS','LER','RØG','SOD'])expect(entry(word).grammaticalNumber).toBeUndefined();
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.nature.'));expect(words).toHaveLength(19);for(const[level,count]of [['easy',4],['medium',8],['hard',7]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:nature'})).toBe(true);for(const l of ['en','nb','fi','fr','ko']as const)expect(getHintInLanguage(w,'da',l).translationAvailable).toBe(true);const e=entry(w.word),source=Object.values(e.translationEntryIds??{}).map(id=>publishedCatalog.entries.find(p=>p.entryId===id)).find(Boolean)!;const sourceWord=publishedWords(source.language).find(w=>w.entryId===source.entryId)!;for(const f of [{type:'all'},{type:'all',includeThemes:true}]as const)expect(wordMatchesFilter(w,f)).toBe(wordMatchesFilter(sourceWord,f));}
});

it('uses native Danish thing forms and reuses shelves, bags and vehicles without duplicate answers',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(entry('SYNÅL').hint).toContain('tråden');expect(entry('NÅL').hint).toContain('blad');expect(entry('LEGEHULE').hint).toContain('børn');expect(entry('HULE').hint).toContain('naturligt');expect(entry('KLODS').hint).toContain('stable');expect(entry('KUBUS').hint).toContain('seks lige store');expect(entry('SAKS').grammaticalNumber).toBe('singular');expect(entry('BRILLER').grammaticalNumber).toBe('plural');expect(entry('SØM').grammaticalGender).toBe('neuter');expect(entry('LEGO').partOfSpeech).toBe('proper-noun');expect(entry('LEGO').grammaticalNumber).toBeUndefined();expect(entry('RAKET').displayWord).not.toBe('RAKETT');
 expect(entry('FINGERAFTRYK').hint).toContain('på en overflade');expect(exerciseHint(publishedCatalog,entry('FINGERAFTRYK'),'en')?.hint).toContain('left on a surface');expect(entry('TANDBØRSTE').vagueHint).toContain('den');expect(entry('KAFFEKOP').vagueHint).toContain('den');expect(entry('SØM').vagueHint).toContain('det går');
 for(const[id,word]of [['legacy.en.0604','FLY'],['legacy.en.0605','RYGSÆK'],['legacy.en.0608','SKATEBOARD'],['legacy.en.0610','BOGREOL']]){expect(equivalentEntry(publishedCatalog,peer(id),'da')?.entryId).toBe(entry(word).entryId);expect(publishedWords('da').filter(e=>e.word===word)).toHaveLength(1);}
 expect(entry('BOGREOL').categoryIds).toEqual(['legacy-48656d6d61','legacy-53616b6572']);const bookcase=publishedWords('da').find(w=>w.word==='BOGREOL')!;expect(bookcase.category).toBe('🏠 Hjemme');expect(gameplayWordLevel(bookcase,'da')).toBe('medium');for(const cat of ['legacy-48656d6d61','legacy-53616b6572'])expect(wordMatchesFilter(bookcase,{type:'category',categoryKey:'id:'+cat})).toBe(true);
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.things.'));expect(words).toHaveLength(37);for(const[level,count]of [['easy',7],['medium',21],['hard',9]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-53616b6572'})).toBe(true);expect(w.category).toBe('Ting');for(const l of ['en','nb','fi','fr','ko']as const)expect(getHintInLanguage(w,'da',l).translationAvailable).toBe(true);}
});

it('distinguishes lying infant carriages and folding seated pushchairs without narrowing old broad questions',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('BARNEVOGN').hint).toContain('liggedel');expect(entry('KLAPVOGN').hint).toContain('sæde');expect(entry('KLAPVOGN').hint).toContain('sammenklappelig');
 const broad=publishedCatalog.entries.find(e=>e.entryId==='legacy.en.0602')!;expect(equivalentEntry(publishedCatalog,broad,'da')).toBeNull();expect(exerciseHint(publishedCatalog,broad,'da')?.hint).toContain('ligger eller sidder');
 for(const word of ['BARNEVOGN','KLAPVOGN']){const e=entry(word),w=publishedWords('da').find(w=>w.word===word)!;expect(e.grammaticalNumber).toBe('singular');expect(e.grammaticalGender).toBe('common');expect(e.translationEntryIds).toBeUndefined();expect(gameplayWordLevel(w,'da')).toBe('hard');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-53616b6572'})).toBe(true);}
});

it('keeps school quantities, digits, drawing tools, coloured wax and pencil cores distinct with native levels',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 expect(entry('ANTAL').hint).toContain('hvor mange');expect(entry('CIFFER').hint).toContain('0 til 9');expect(entry('VOKSFARVER').hint).toContain('voks');expect(entry('FARVEBLYANTER').hint).toContain('træ');expect(entry('GRADSKIVE').hint).toContain('måle vinkler');expect(entry('PASSER').hint).toContain('tegne cirkler');expect(entry('MATEMATIK').hint).toContain('skolefag');expect(entry('REGNESTYKKE').hint).toContain('opgave');expect(entry('LEKTION').hint).toContain('tidsrum');expect(entry('LEKTIER').hint).not.toBe(entry('LEKTION').hint);
 expect(entry('IDRÆT').grammaticalNumber).toBeUndefined();expect(entry('MATEMATIK').grammaticalNumber).toBeUndefined();for(const word of ['VOKSFARVER','FARVEBLYANTER','GLOSER'])expect(entry(word).grammaticalNumber).toBe('plural');expect(entry('CIFFER').grammaticalGender).toBe('neuter');expect(entry('BØRNEBOG').grammaticalGender).toBe('common');
 expect(exerciseHint(publishedCatalog,entry('KARAKTER'),'sr')?.vagueHint).not.toContain('пет');expect(exerciseHint(publishedCatalog,entry('MELLEMMÅLTID'),'es')?.hint).toContain('entre las comidas principales');expect(exerciseHint(publishedCatalog,entry('SKOLEFRITIDSORDNING'),'nb')?.hint).toContain('danske navnet');expect(entry('SKOLEFRITIDSORDNING').hint).toContain('ikke forkortelsen');expect(entry('SKOLETASKE').hint).toContain('taske');
 const oldNotebook=publishedCatalog.entries.find(e=>e.entryId==='shared.expression.notebook.en')!;expect(equivalentEntry(publishedCatalog,oldNotebook,'da')?.entryId).toBe(entry('NOTESBOG').entryId);expect(publishedWords('da').filter(w=>w.word==='NOTESBOG')).toHaveLength(1);
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.school.')&&!w.entryId.startsWith('danish.school.scope.'));expect(words).toHaveLength(24);for(const[level,count]of [['easy',0],['medium',10],['hard',14]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);for(const id of ['danish.school.118.01','danish.school.118.02','danish.school.118.03','danish.school.118.04'])expect(words.some(w=>w.entryId===id)).toBe(true);for(const w of words){expect(w.category).toBe('Skole');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-536b6f6c61'})).toBe(true);const src=publishedWords('en').find(e=>e.entryId===entry(w.word).translationEntryIds?.en);if(src)for(const filter of [{type:'all'},{type:'all',includeThemes:true},{type:'category',categoryKey:'id:french-expressions'}]as const)expect(wordMatchesFilter(w,filter)).toBe(wordMatchesFilter(src,filter));}
});

it('scopes writing boards and school records individually and preserves country-specific secondary meanings',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;const peer=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
 expect(entry('TAVLE').hint).toContain('skriveflade');expect(entry('KRIDTTAVLE').hint).toContain('kridt');expect(equivalentEntry(publishedCatalog,peer('legacy.en.0265'),'da')?.displayWord).toBe('TAVLE');for(const l of ['zh-Hans','ja','ko'])expect(equivalentEntry(publishedCatalog,peer('subject.school.classroom-board.'+l),'da')?.displayWord).toBe('KRIDTTAVLE');
 expect(entry('KLASSEPROTOKOL').hint).toContain('fremmøde');expect(entry('KARAKTERPROTOKOL').hint).toContain('karakterer');expect(equivalentEntry(publishedCatalog,peer('legacy.sv.0284'),'da')?.displayWord).toBe('KLASSEPROTOKOL');expect(equivalentEntry(publishedCatalog,peer('legacy.en.0284'),'da')?.displayWord).toBe('KARAKTERPROTOKOL');
 const gym=entry('GYMNASIUM');expect(gym.grammaticalGender).toBe('neuter');expect(gym.acceptedAnswers).toEqual(['GYMNASIUM','GYMNASIE']);expect(Object.keys(gym.translationEntryIds??{})).toHaveLength(0);expect(publishedWords('da').some(w=>w.word==='HØJSKOLE')).toBe(false);for(const l of ['en','nb','fi','fr']as const)expect(exerciseHint(publishedCatalog,gym,l)?.hint).toMatch(/Danish|dansk|Tanskalainen|danois/);
 const norway=peer('shared.expression.high-school.sv.nb');expect(equivalentEntry(publishedCatalog,norway,'da')).toBeNull();expect(exerciseHint(publishedCatalog,norway,'da')?.hint).toContain('to ord');expect(exerciseHint(publishedCatalog,norway,'da')?.hint).toContain('norsk');expect(exerciseHint(publishedCatalog,peer('vocabulary.fi.20261105.school.high-school'),'da')?.hint).toContain('finsk almendannende');
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.school.scope.'));expect(words).toHaveLength(5);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(1);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(4);for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-536b6f6c61'})).toBe(true);}expect(publishedWords('da').find(w=>w.entryId===gym.entryId)?.word).toBe('GYMNASIUM');
});

it('uses native holiday spelling, period and mass nouns and reuses ham across Food and Holidays',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;const word=(answer:string)=>publishedWords('da').find(w=>w.word===answer)!;
 expect(entry('STEARINLYS').partOfSpeech).toBe('noun');expect(entry('LYS').partOfSpeech).toBe('adjective');expect(entry('FESTKAGE').hint).toContain('fejring');expect(entry('KAGE').hint).not.toContain('fejring');expect(entry('STEG').partOfSpeech).toBe('noun');expect(entry('STEG').displayWord).not.toBe('STEGE');expect(entry('FYRVÆRKERI').displayWord).not.toBe('FYRVERKERI');expect(entry('NYTÅR').displayWord).not.toBe('NYTTÅR');for(const answer of ['JUL','PÅSKE','ADVENT','NYTÅR','GLÆDE','FYRVÆRKERI'])expect(entry(answer).grammaticalNumber).toBeUndefined();expect(entry('KARNEVAL').grammaticalGender).toBe('neuter');expect(entry('KOSTUME').grammaticalGender).toBe('neuter');
 const ham=entry('SKINKE');expect(ham.categoryIds).toEqual(['food','legacy-48c3b6677469646572']);expect(publishedWords('da').filter(w=>w.word==='SKINKE')).toHaveLength(1);expect(equivalentEntry(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId==='legacy.en.0333')!,'da')?.entryId).toBe(ham.entryId);expect(word('SKINKE').category).toBe('Mad');for(const id of ['food','legacy-48c3b6677469646572'])expect(wordMatchesFilter(word('SKINKE'),{type:'category',categoryKey:'id:'+id})).toBe(true);
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.holiday.')&&!w.entryId.startsWith('danish.holiday.scope.'));expect(words).toHaveLength(21);for(const[level,count]of [['easy',4],['medium',5],['hard',12]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);for(const w of words){expect(w.category).toBe('🎉 Højtider');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-48c3b6677469646572'})).toBe(true);}
});

it('keeps Danish holiday material, Swedish celebrations and Serbian New-Year meanings separate',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;expect(entry('LAMETTA').grammaticalGender).toBe('common');expect(entry('LAMETTA').grammaticalNumber).toBeUndefined();expect(entry('IVANJDAN').partOfSpeech).toBe('proper-noun');expect(entry('IVANJDAN').grammaticalNumber).toBeUndefined();expect(entry('SVENSK MIDSOMMERFEST').hint).toContain('svensk');expect(entry('SVENSK JULEBUFFET').hint).toContain('svensk');expect(entry('SVENSK JULESKINKE').hint).toContain('Sverige');
 const s=publishedCatalog.entries.find(e=>e.entryId==='legacy.sr.0339')!;expect(equivalentEntry(publishedCatalog,s,'da')).toMatchObject({entryId:'danish.context.96.deda-mraz',displayWord:'DEDA MRAZ'});expect(exerciseHint(publishedCatalog,s,'da')?.hint).toContain('nytårsgaver');expect(exerciseHint(publishedCatalog,entry('JULEMAND'),'sr')?.hint).toContain('Божић');
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.holiday.scope.'));expect(words).toHaveLength(9);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(1);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(8);for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-48c3b6677469646572'})).toBe(true);}
});

it('uses independently assessed native Danish property lemmas rather than foreign agreement forms',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.property.')&&!w.entryId.startsWith('danish.property.more.'));expect(words).toHaveLength(20);expect(words.filter(w=>gameplayWordLevel(w,'da')==='easy')).toHaveLength(14);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(6);const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;expect(entry('LET').displayWord).not.toBe('LETT');expect(entry('TØR').displayWord).not.toBe('TØRR');expect(entry('HED').hint).toContain('brænde');expect(entry('VARM').hint).toContain('temperatur over det kølige');expect(entry('VARM').hint).not.toContain('behagelig');expect(exerciseHint(publishedCatalog,entry('STOR'),'zh-Hans')?.vagueHint).toContain('丹麦语');expect(exerciseHint(publishedCatalog,entry('STOR'),'zh-Hans')?.vagueHint).not.toContain('挪威语');for(const w of words){const e=entry(w.word);expect(e.partOfSpeech).toBe('adjective');expect(e.grammaticalGender).toBeUndefined();expect(e.grammaticalNumber).toBeUndefined();expect(w.category).toBe('Egenskaber');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:properties'})).toBe(true);}
});

it('covers the remaining Danish property lemmas and resolves lukewarm independently from warm',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.property.more.'));expect(words).toHaveLength(36);for(const[level,count]of [['easy',14],['medium',19],['hard',3]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const id of ['beginner.fr.20261104.basic.adjective.warm','sync.fi.beginner.fr.adjective.warm','sync.nb.49.078']){const p=publishedCatalog.entries.find(e=>e.entryId===id)!;expect(equivalentEntry(publishedCatalog,p,'da')?.displayWord).toBe('LUNKEN');expect(exerciseHint(publishedCatalog,p,'da')?.hint).toContain('svagt varm');}expect(entry('LUNKEN').entryId).not.toBe(entry('VARM').entryId);expect(exerciseHint(publishedCatalog,entry('LUNKEN'),'en')?.hint).toContain('neither hot nor cold');expect(exerciseHint(publishedCatalog,entry('LUNKEN'),'fr')?.hint).not.toContain('contraire');expect(entry('KØLIG').hint).toContain('lidt kold');expect(entry('NEM').entryId).not.toBe(entry('LET').entryId);expect(entry('NEM').hint).toContain('vanskelig');expect(entry('LET').hint).toContain('vejer');expect(entry('GLAT').displayWord).not.toBe('GLATT');expect(entry('ÅBEN').displayWord).not.toBe('ÅPEN');expect(entry('FRISK').hint).toContain('spise');expect(entry('DYR').partOfSpeech).toBe('adjective');expect(entry('SALT').partOfSpeech).toBe('adjective');
 for(const w of words){const e=entry(w.word);expect(e.partOfSpeech).toBe('adjective');expect(e.grammaticalGender).toBeUndefined();expect(e.grammaticalNumber).toBeUndefined();expect(w.category).toBe('Egenskaber');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:properties'})).toBe(true);}
});

it('plays native Danish expressions and people without importing Norwegian grammar prompts',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.expression.'));expect(words).toHaveLength(17);for(const[level,count]of [['easy',1],['medium',7],['hard',9]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:'+w.categoryIds![0]})).toBe(true);if(w.categoryIds?.includes('people'))expect(w.category).toBe('Personer');}
 expect(entry('SIXPACK').grammaticalGender).toBe('common');expect(entry('SIXPACK').hint).toContain('drikkevarer');expect(expression37.entries.find(e=>e.word==='HOVEDKVARTER')?.gender).toBe('et');expect(entry('HOVEDKVARTER').grammaticalGender).toBe('neuter');expect(entry('SOLBESKYTTELSE').hint).toContain('skygge');expect(entry('SOLBESKYTTELSE').entryId).not.toBe(entry('SOLCREME').entryId);expect(entry('FAST EJENDOM').partOfSpeech).toBe('noun');expect(entry('FAST EJENDOM').grammaticalNumber).toBeUndefined();expect(entry('ISKOLD').partOfSpeech).toBe('adjective');expect(entry('ISKOLD').grammaticalNumber).toBeUndefined();for(const word of ['I MELLEMTIDEN','DESUDEN','OVERALT I'])for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[])expect(exerciseHint(publishedCatalog,entry(word),l)?.vagueHint).not.toContain('___');expect(exerciseHint(publishedCatalog,entry('DAME'),'nb')?.vagueHint).not.toContain('flertall');
 for(const[id,word]of [['beginner.sr.20261104.noun.36','PIRAT'],['beginner.de.20261104.noun.37','KONGE']]){const e=publishedCatalog.entries.find(e=>e.entryId===id)!;expect(equivalentEntry(publishedCatalog,e,'da')?.displayWord).toBe(word);expect(exerciseHint(publishedCatalog,e,'da')?.hint).toBe(entry(word).hint);}
});

it('keeps Danish music and PAW Patrol names in themes with playable spelling and reviewed media',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.pop.'));expect(words).toHaveLength(16);expect(words.filter(w=>w.categoryIds?.includes('pop-music'))).toHaveLength(10);expect(words.filter(w=>w.categoryIds?.includes('pop-paw-patrol'))).toHaveLength(6);for(const[level,count]of [['easy',1],['medium',2],['hard',13]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);for(const w of words){expect(w.partOfSpeech).toBe('proper-noun');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:'+w.categoryIds![0]})).toBe(true);const entry=publishedCatalog.entries.find(e=>e.entryId===w.entryId)!,source=publishedCatalog.entries.find(e=>e.language==='nb'&&e.conceptId===entry.conceptId)!;expect(w.exerciseType).toBe(source.exerciseType);expect(w.requiredMediaId).toBe(source.requiredMediaId);expect(entry.grammaticalNumber).toBeUndefined();if(w.categoryIds?.includes('pop-paw-patrol')){expect(w.category).toBe('🐾 PAW Patrol');expect(w.requiredMediaId).toMatch(/^pop\.character\./);for(const l of ['en','fi','zh-Hans','ja','ko']as const){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toMatch(/Norwegian|norjankielisellä|挪威语|ノルウェー語|노르웨이어/);expect(p.vagueHint).not.toContain('Mikä hahmo näkyy kuvassa');}}else expect(w.category).toBe('Musik – artister');}
 const avicii=words.find(w=>w.word==='AVICII')!;expect(getHintInLanguage(avicii,'da','en').hint).toContain('producer');expect(getHintInLanguage(avicii,'da','zh-Hans').hint).toContain('制作人');expect(getHintInLanguage(avicii,'da','ja').hint).not.toContain('歌った');expect(getHintInLanguage(avicii,'da','ko').hint).not.toContain('부른');expect(gameplayWordLevel(words.find(w=>w.word==='ABBA')!,'da')).toBe('easy');expect(gameplayWordLevel(words.find(w=>w.word==='BTS')!,'da')).toBe('medium');expect(gameplayWordLevel(words.find(w=>w.word==='SKYE')!,'da')).toBe('hard');
});

it('uses Danish Pumba and first-name Buzz with two complete six-character themes and shared media',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.disney.'));expect(words).toHaveLength(12);for(const id of ['pop-disney-lionking','pop-pixar-toystory'])expect(words.filter(w=>w.categoryIds?.includes(id))).toHaveLength(6);for(const[level,count]of [['easy',2],['medium',6],['hard',4]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);for(const w of words){expect(w.partOfSpeech).toBe('proper-noun');expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:'+w.categoryIds![0]})).toBe(true);expect(w.requiredMediaId).toMatch(/^pop\.character\./);const e=publishedCatalog.entries.find(e=>e.entryId===w.entryId)!,source=publishedCatalog.entries.find(p=>p.language==='nb'&&p.conceptId===e.conceptId)!;expect(w.exerciseType).toBe(source.exerciseType);expect(w.requiredMediaId).toBe(source.requiredMediaId);for(const l of ['en','fi','zh-Hans','ja','ko']as const){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toMatch(/Norwegian|norjankielisellä|挪威语|ノルウェー語|노르웨이어/);expect(p.vagueHint).not.toContain('Mikä hahmo näkyy kuvassa');}}
 expect(words.map(w=>w.word)).toContain('PUMBA');expect(words.map(w=>w.word)).not.toContain('PUMBAA');expect(publishedWords('nb').map(w=>w.word)).toContain('PUMBAA');const buzz=words.find(w=>w.word==='BUZZ')!;expect(getHintInLanguage(buzz,'da','en').hint).toContain('first name');expect(buzz.hint).toContain('fornavnet');const timon=words.find(w=>w.word==='TIMON')!;expect(getHintInLanguage(timon,'da','fi').hint).toContain('surikaatti');expect(getHintInLanguage(timon,'da','sr').hint).toContain('Суриката');expect(getHintInLanguage(timon,'da','es').vagueHint).toContain('facóquero');for(const[id,target,clue]of [['pop.image.simba.en','danish.disney.0','Løveungen, der er Mufasas søn.'],['pop.image.timon.fi','danish.disney.4','Surikaten, der er ven med Pumba.'],['pop.image.buzz.ja','danish.disney.3','Rumhelten, der bliver ven med Woody i Toy Story.']]as const){const e=publishedCatalog.entries.find(e=>e.entryId===id)!,p=equivalentEntry(publishedCatalog,e,'da')!;expect(p.entryId).toBe(target);expect(exerciseHint(publishedCatalog,e,'da')?.hint).toBe(clue);}expect(words.find(w=>w.entryId==='danish.disney.0')?.hint).toContain('hovedperson');expect(words.find(w=>w.entryId==='danish.disney.4')?.hint).toContain('Simba');expect(words.find(w=>w.entryId==='danish.disney.3')?.hint).toContain('fornavnet');
});

it('uses Danish film titles consistently in word, clue language and theme selection',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.film.'));expect(words).toHaveLength(10);for(const[level,count]of [['easy',0],['medium',3],['hard',7]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);expect(words.map(w=>w.word)).toContain('FIND NEMO');expect(words.map(w=>w.word)).toContain('INDERST INDE');expect(words.map(w=>w.word)).not.toContain('OPPDRAG NEMO');expect(words.map(w=>w.word)).not.toContain('INNSIDEN UT');for(const w of words){expect(w.category).toBe('Film – titler');expect(w.partOfSpeech).toBe('proper-noun');expect(w.exerciseType).toBe('character-image');expect(w.requiredMediaId).toMatch(/^pop\.character\./);expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:pop-film'})).toBe(true);for(const l of ['en','nb','fi','zh-Hans','ja','ko']as const){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toMatch(/Norwegian|norske tittelen|norjankielisellä|挪威语|ノルウェー語|노르웨이어/);expect(p.hint).not.toBe(p.vagueHint);}}
 const nemo=words.find(w=>w.word==='FIND NEMO')!;expect(getHintInLanguage(nemo,'da','en').hint).toContain('Danish title');const nb=publishedCatalog.entries.find(e=>e.entryId==='pop.image.nemo.nb')!;expect(nb.displayWord).toBe('OPPDRAG NEMO');expect(equivalentEntry(publishedCatalog,nb,'da')?.displayWord).toBe('FIND NEMO');expect(words.find(w=>w.word==='SUPER MARIO BROS FILMEN')?.hint).toContain('danske titel');
});

it('keeps national TV programme scopes separate and supplies older answer-specific Danish clues',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.tv.'));expect(words).toHaveLength(24);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(8);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(16);for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(w.category).toBe('TV-programmer');}const wild=words.find(w=>w.word==='WILD KIDS')!,bake=words.find(w=>w.word==='HELA SVERIGE BAKAR')!;expect(wild.hint).toContain('svenske');expect(bake.hint).toContain('svenske');for(const id of ['pop.image.wildkids.en','pop.image.helasverige.en']){const e=publishedCatalog.entries.find(e=>e.entryId===id)!;expect(equivalentEntry(publishedCatalog,e,'da')).toBeNull();const p=exerciseHint(publishedCatalog,e,'da')!;expect(p.hint).not.toContain('svenske');expect(p.hint).not.toContain('børneprogram');}expect(words.find(w=>w.word==='MASKORAMA')!.hint).toContain('norske');expect(words.find(w=>w.word==='KONGEN BEFALER')!.hint).toContain('norske');expect(getHintInLanguage(words.find(w=>w.word==='TALANG')!,'da','fr').hint).toContain('suédoise');expect(getHintInLanguage(words.find(w=>w.word==='IDOL')!,'da','en').hint).not.toContain('Kelly');
});

it('plays Danish regional TV-series titles and keeps the separate accented key guessable in both layouts',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.series.'));expect(words).toHaveLength(10);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(1);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(9);for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(w.category).toBe('TV-serier');}expect(words.map(w=>w.word)).toContain('GURLI GRIS');expect(words.map(w=>w.word)).toContain('SVAMPEBOB FIRKANT');const pokemon=words.find(w=>w.word==='POKÉMON')!;expect(isWordSolved(pokemon.word,new Set(Array.from(pokemon.word).filter(c=>c!=='É')))).toBe(false);expect(guessLetters('E','da')).toEqual(['E']);expect(guessLetters('É','da')).toEqual(['É']);expect(publishedCatalog.languageVariants.da.alphabet).toBe(alphabetFor('da'));const onGuess=vi.fn();render(<Keyboard language="da" guessedLetters={new Set()} correctLetters={new Set()} onGuess={onGuess} disabled={false} letterSize={1} rowCount={3} onRowCountChange={vi.fn()} userSetRowCount/>);for(let i=0;i<2;i++){fireEvent.click(screen.getByRole('button',{name:'É'}));if(i===0)fireEvent.click(screen.getByRole('button',{name:/ABCD/}));}expect(onGuess).toHaveBeenCalledWith('É');expect(onGuess).toHaveBeenCalledTimes(2);expect(getHintInLanguage(words.find(w=>w.word==='MIRACULOUS')!,'da','en').hint).toContain('one-word');
});

it('keeps Danish Frost names and singular nouns distinct from Norwegian spelling and original English names',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.frost.'));expect(words).toHaveLength(10);
 for(const[level,count]of [['easy',3],['medium',3],['hard',4]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-46726f7374'})).toBe(true);expect(w.category).toBe('Frost');for(const l of ['en','nb','fi','zh-Hans','ja','ko','fr']as const){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).not.toMatch(/Norwegian|norske filmen|norjankielisessä|挪威语|ノルウェー語|노르웨이어|norvégien/);}}
 expect(words.map(w=>w.word)).toContain('SVEN');expect(words.map(w=>w.word)).toContain('ARENDAL');expect(words.map(w=>w.word)).not.toContain('SVEIN');expect(words.map(w=>w.word)).not.toContain('ARENDELL');
 for(const word of ['SNEMAND','STENTROLD']){const e=publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;expect(e.partOfSpeech).toBe('noun');expect(e.grammaticalNumber).toBe('singular');expect(e.grammaticalGender).toBe('common');}
 for(const word of ['ELSA','ANNA','OLAF','SVEN','KRISTOFFER','HANS','ARENDAL','MARSHMALLOW']){const e=publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;expect(e.partOfSpeech).toBe('proper-noun');expect(e.grammaticalNumber).toBeUndefined();expect(e.grammaticalGender).toBeUndefined();}
 const arendal=words.find(w=>w.word==='ARENDAL')!;expect(arendal.geoEntityId).toBeUndefined();expect(arendal.hint).toContain('fiktive');const marshmallow=words.find(w=>w.word==='MARSHMALLOW')!;expect(marshmallow.hint).toContain('engelske navn');expect(getHintInLanguage(marshmallow,'da','fr').hint).toContain('anglais original');
 const nb=publishedCatalog.entries.find(e=>e.entryId==='legacy.sv.0439.nb')!;expect(nb.displayWord).toBe('SVEIN');expect(equivalentEntry(publishedCatalog,nb,'da')?.displayWord).toBe('SVEN');expect(publishedCatalog.entries.find(e=>e.entryId==='legacy.sv.0442.nb')?.displayWord).toBe('ARENDELL');
});

it('plays Danish Potter names with explicit first-name and surname scopes in all clue languages',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.potter.'));expect(words).toHaveLength(10);for(const[level,count]of [['easy',1],['medium',4],['hard',5]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-4861727279506f74746572'})).toBe(true);expect(w.category).toBe('Harry Potter');for(const l of ['en','nb','fi','zh-Hans','ja','ko','fr']as const){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).not.toMatch(/Norwegian|norske bøkene|norjankielisissä|挪威语|ノルウェー語|노르웨이어|norvégien/);}}
 const word=(answer:string)=>words.find(w=>w.word===answer)!;
 for(const name of ['HARRY','HERMIONE','RON']){expect(word(name).hint).toContain('fornavnet');expect(getHintInLanguage(word(name),'da','en').hint).toContain('only the first name');expect(getHintInLanguage(word(name),'da','fr').vagueHint).toContain('seulement le prénom');}
 for(const name of ['HAGRID','DUMBLEDORE','SNAPE']){expect(word(name).hint).toContain('efternavnet');expect(getHintInLanguage(word(name),'da','en').vagueHint).toContain('only the surname');expect(getHintInLanguage(word(name),'da','fi').hint).toContain('pelkällä sukunimellä');}
 for(const[nb,da]of [['GYGRID','HAGRID'],['NOLDUS','DOBBY'],['HUMLESNURR','DUMBLEDORE'],['HERMINE','HERMIONE'],['RONNY','RON'],['SLUR','SNAPE'],['RUMPELDUNK','QUIDDITCH'],['GALTVORT','HOGWARTS']]){const e=publishedCatalog.entries.find(e=>e.language==='nb'&&e.displayWord===nb)!;expect(e).toBeTruthy();expect(equivalentEntry(publishedCatalog,e,'da')?.displayWord).toBe(da);expect(words.some(w=>w.word===nb)).toBe(false);}
 expect(word('HEDVIG')).toBeTruthy();expect(words.some(w=>w.word==='HEDWIG')).toBe(false);const sport=publishedCatalog.entries.find(e=>e.entryId===word('QUIDDITCH').entryId)!;expect(sport.partOfSpeech).toBe('noun');expect(sport.grammaticalNumber).toBeUndefined();expect(word('HOGWARTS').geoEntityId).toBeUndefined();expect(getHintInLanguage(word('HERMIONE'),'da','nb').hint).toContain('Granger');expect(getHintInLanguage(word('RON'),'da','nb').hint).toContain('Weasley');
});

it('uses individually assessed Danish country/capital names and stable map identities across five themes',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.geography.'));expect(words).toHaveLength(39);for(const[level,count]of [['easy',4],['medium',14],['hard',21]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(w.geoEntityId).toMatch(/^(country|capital):[A-Z]{2}$/);expect(w.partOfSpeech).toBe('proper-noun');expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:'+w.categoryIds![0]})).toBe(true);expect(w.category).toMatch(/^🌍 /);for(const l of ['sv','en','nb','fi','zh-Hans','ja','ko','fr']as const){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).not.toMatch(/Norwegian|norjankielisellä|挪威语|ノルウェー語|노르웨이어|norvégien/);}}
 const word=(s:string)=>words.find(w=>w.word===s)!;for(const s of ['INDIEN','TYRKIET','BRASILIEN','AUSTRALIEN','HELSINKI','BRASILIA','HAVANA','MEXICO CITY'])expect(word(s)).toBeTruthy();for(const s of ['INDIA','TYRKIA','BRASIL','AUSTRALIA','HELSINGFORS','BRASÍLIA','HAVANNA','MEXICO BY'])expect(words.some(w=>w.word===s)).toBe(false);
 expect(word('HELSINKI').geoEntityId).toBe('capital:FI');expect(word('BRASILIA').geoEntityId).toBe('capital:BR');expect(word('MEXICO CITY').geoEntityId).toBe('capital:MX');expect(word('WASHINGTON DC').hint).toContain('DC');expect(getHintInLanguage(word('MEXICO CITY'),'da','en').hint).toContain('City');expect(getHintInLanguage(word('ISLAND'),'da','en').vagueHint.toLowerCase()).not.toContain('island');expect(getHintInLanguage(word('INDIEN'),'da','ko').vagueHint).toContain('영묘가');
 for(const[nb,da]of [['HELSINGFORS','HELSINKI'],['BRASÍLIA','BRASILIA'],['HAVANNA','HAVANA'],['MEXICO BY','MEXICO CITY']]){const e=publishedCatalog.entries.find(e=>e.language==='nb'&&e.displayWord===nb)!;expect(equivalentEntry(publishedCatalog,e,'da')?.displayWord).toBe(da);}
});

it('uses native Danish ordinal forms with common-gender second and distinct cardinal/ordinal100 contexts',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.ordinal.'));expect(words).toHaveLength(15);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(5);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(10);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(w.partOfSpeech).toBe('numeral');expect(w.category).toBe('Ordenstal');expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:math-ordinals'})).toBe(true);const e=publishedCatalog.entries.find(e=>e.entryId===w.entryId)!,nb=publishedCatalog.entries.find(e=>e.language==='nb'&&e.conceptId===publishedCatalog.entries.find(x=>x.entryId===w.entryId)!.conceptId)!;expect(wordMatchesFilter(w,{type:'all'})).toBe(wordMatchesFilter(publishedWords('nb').find(x=>x.entryId===nb.entryId)!,{type:'all'}));expect(e.grammaticalGender).toBeUndefined();expect(e.grammaticalNumber).toBeUndefined();for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[]){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toBe(p.vagueHint);if(w.word==='ANDEN'){expect(p.hint).toContain('den ___ plads');expect(p.vagueHint).toContain('den ___ plads');}}}
 const word=(s:string)=>words.find(w=>w.word===s)!;for(const s of ['ANDEN','SYVENDE','OTTENDE','TYVENDE','TUSINDE'])expect(word(s)).toBeTruthy();for(const s of ['ANDRE','SJUENDE','ÅTTENDE','TJUENDE','TUSENDE'])expect(words.some(w=>w.word===s)).toBe(false);expect(word('ANDEN').hint).toContain('placeringen er 2');expect(getHintInLanguage(word('ANDEN'),'da','en').vagueHint).toContain('Danish form');expect(word('TUSINDE').hint).toContain('ordenstallet');expect(publishedWords('da').find(w=>w.entryId==='danish.number.1000')?.word).toBe('TUSIND');expect(publishedWords('da').filter(w=>w.word==='HUNDREDE')).toHaveLength(2);expect(publishedCatalog.entries.some(e=>e.language==='da'&&e.conceptId==='math.ordinal.100')).toBe(true);
});

it('adds Danish clues for existing Babblarna names while retaining separate category and level exceptions',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.babblarna.'));expect(words.map(w=>w.word)).toEqual(['BABBA','BIBBI','BOBBO','DADDA','DIDDI','DODDO']);const filter={type:'category',categoryKey:'id:legacy-426162626c61726e61'}as const;
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(isSeparateLevelWord(w)).toBe(true);expect(wordLevelDecisions.da[w.entryId!]).toBeUndefined();expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);expect(wordMatchesFilter(w,filter)).toBe(true);expect(w.category).toBe('Babblarna');for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[]){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toBe(p.vagueHint);}const e=publishedCatalog.entries.find(e=>e.entryId===w.entryId)!,nb=publishedCatalog.entries.find(e=>e.language==='nb'&&e.conceptId===publishedCatalog.entries.find(x=>x.entryId===w.entryId)!.conceptId)!;expect(e.acceptedAnswers).toEqual(nb.acceptedAnswers);expect(e.exerciseType).toBe(nb.exerciseType);expect(e.requiredMediaId).toBe(nb.requiredMediaId);}
 for(const level of ['easy','medium','hard']as const)expect(eligibleGameplayWords(words,[level],'da',filter)).toHaveLength(6);expect(words.find(w=>w.word==='DIDDI')?.hint).toContain('lyserøde');expect(words.find(w=>w.word==='BIBBI')?.vagueHint).toContain('rektangler');
});

it('keeps forty Danish African places playable and preserves distinct South African city roles',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.africa.'));expect(words).toHaveLength(40);for(const[level,count]of [['easy',2],['medium',12],['hard',26]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(w.geoEntityId).toMatch(/^(country|capital|city):/);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-416672696b61'})).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[]){const p=getHintInLanguage(w,'da',l);expect(p.translationAvailable).toBe(true);expect(p.hint).not.toBe(p.vagueHint);}}
 const word=(s:string)=>words.find(w=>w.word===s)!;expect(word('EGYPTEN')).toBeTruthy();expect(word('SYDAFRIKA').geoEntityId).toBe('country:ZA');expect(word('KAP VERDE')).toBeTruthy();expect(word('CAIRO')).toBeTruthy();expect(word('LOMÉ')).toBeTruthy();expect(word('PRETORIA').geoEntityId).toBe('capital:ZA');expect(word('KAPSTADEN').geoEntityId).toBe('city:ZA:capetown');expect(word('BLOEMFONTEIN').geoEntityId).toBe('city:ZA:bloemfontein');expect(word('BLOEMFONTEIN').hint).toContain('Supreme Court of Appeal');expect(word('PORTO-NOVO').hint).toContain('officielle');expect(word('YAMOUSSOUKRO').hint).toContain('politiske');expect(words.filter(w=>w.geoEntityId?.startsWith('country:'))).toHaveLength(19);expect(words.filter(w=>w.geoEntityId?.startsWith('capital:'))).toHaveLength(19);
});

it('keeps European Danish country forms playable and England distinct from the full UK',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.europe.country.'));expect(words).toHaveLength(41);for(const[level,count]of [['easy',1],['medium',17],['hard',23]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-4575726f7061'})).toBe(true);expect(w.category).toBe('🌍 Europa');expect(w.geoEntityId).toMatch(/^country:/);}
 const word=(s:string)=>words.find(w=>w.word===s)!;for(const s of ['FRANKRIG','SPANIEN','ITALIEN','NEDERLANDENE','ØSTRIG','TJEKKIET','LETLAND','RUMÆNIEN','NORDMAKEDONIEN','CYPERN'])expect(word(s)).toBeTruthy();expect(word('ENGLAND').geoEntityId).toBe('country:GB-ENG');expect(word('STORBRITANNIEN').geoEntityId).toBe('country:GB');expect(word('STORBRITANNIEN').hint).toContain('Nordirland');expect(word('SCHWEIZ').hint).toContain('forbundsby');
 const entry=publishedCatalog.entries.find(e=>e.entryId===word('RUSLAND').entryId)!;expect(entry.acceptedAnswers).toEqual(['RUSLAND']);expect(words.some(w=>w.word==='HOLLAND')).toBe(false);expect(publishedCatalog.entries.find(e=>e.language==='nb'&&e.displayWord==='RUSSLAND')?.acceptedAnswers).toEqual(['RUSSLAND']);
});

it('uses Danish capital spellings and keeps federal-city and city-versus-country questions specific',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.europe.capital.'));expect(words).toHaveLength(39);for(const[level,count]of [['easy',2],['medium',10],['hard',27]]as const)expect(words.filter(w=>gameplayWordLevel(w,'da')===level)).toHaveLength(count);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(w.geoEntityId).toMatch(/^capital:/);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-4575726f7061'})).toBe(true);}
 const word=(s:string)=>words.find(w=>w.word===s)!;for(const s of ['BRUXELLES','PRAG','LISSABON','BUKAREST','ATHEN','ROM','CHISINAU','NICOSIA'])expect(word(s)).toBeTruthy();expect(word('BERN').hint).toContain('forbundsby');expect(word('AMSTERDAM').geoEntityId).toBe('capital:NL');expect(word('LONDON').geoEntityId).toBe('capital:GB');expect(word('LUXEMBOURG BY').hint).toContain('»by«');expect(word('SAN MARINO BY').hint).toContain('»by«');for(const s of ['LUXEMBOURG','SAN MARINO'])expect(publishedWords('da').filter(w=>w.word===s)).toHaveLength(1);expect(word('LUXEMBOURG BY').geoEntityId).toBe('capital:LU');expect(word('SAN MARINO BY').geoEntityId).toBe('capital:SM');expect(getHintInLanguage(word('SAN MARINO BY'),'da','ja').hint).toContain('「by」');expect(publishedWords('nb').find(w=>w.geoEntityId==='capital:CZ')?.word).toBe('PRAHA');
});

it('plays all Danish building clues with original media and distinct proper-name keys',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('danish.building.'));expect(words).toHaveLength(55);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(2);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(53);
 for(const w of words){expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:famous-buildings'})).toBe(true);const e=publishedCatalog.entries.find(e=>e.entryId===w.entryId)!,peer=publishedCatalog.entries.find(p=>p.language==='nb'&&p.conceptId===e.conceptId)!;expect(e.exerciseType).toBe('building-image');expect(e.requiredMediaId).toBe(peer.requiredMediaId);expect(equivalentEntry(publishedCatalog,peer,'da')?.entryId).toBe(e.entryId);}
 const word=(s:string)=>words.find(w=>w.word===s)!;expect(word('STOCKHOLMS STADSHUS').hint).toContain('svenske navn');expect(word('CAPITOL')).toBeTruthy();expect(word('HIMLENS TEMPEL')).toBeTruthy();expect(word('LOTUSTEMPLET')).toBeTruthy();expect(word('BIG BEN').hint).toContain('klokke');expect(getHintInLanguage(word('BIG BEN'),'da','en').hint).toContain('bell');expect(getHintInLanguage(word('EMPIRE STATE BUILDING'),'da','fr').vagueHint).toContain('King Kong');expect(getHintInLanguage(word('CHRYSLER BUILDING'),'da','ja').hint).toContain('金属');expect(getHintInLanguage(word('ONE WORLD TRADE CENTER'),'da','ko').vagueHint).toContain('2001');expect(getHintInLanguage(word('HIMLENS TEMPEL'),'da','de').hint).toContain('drei blauen');expect(getHintInLanguage(word('DEN FORBUDTE BY'),'da','es').vagueHint).toContain('muros rojos');
 const onGuess=vi.fn();render(<Keyboard language="da" guessedLetters={new Set()} correctLetters={new Set()} onGuess={onGuess} disabled={false} letterSize={1} rowCount={3} onRowCountChange={vi.fn()} userSetRowCount/>);for(let i=0;i<2;i++){for(const c of ['Ö','Œ'])fireEvent.click(screen.getByRole('button',{name:c}));if(i===0)fireEvent.click(screen.getByRole('button',{name:/ABCD/}));}expect(onGuess).toHaveBeenCalledTimes(4);expect(onGuess).toHaveBeenCalledWith('Ö');expect(onGuess).toHaveBeenCalledWith('Œ');expect(guessLetters('O','da')).toEqual(['O']);expect(guessLetters('Ø','da')).toEqual(['Ø']);expect(guessLetters('Ö','da')).toEqual(['Ö']);expect(guessLetters('Œ','da')).toEqual(['Œ']);expect(isWordSolved(word('SACRÉ-CŒUR').word,new Set(Array.from(word('SACRÉ-CŒUR').word).filter(c=>c!=='Œ')))).toBe(false);expect(isWordSolved(word('KÖLNS DOMKIRKE').word,new Set(Array.from(word('KÖLNS DOMKIRKE').word).filter(c=>c!=='Ö')))).toBe(false);
});

// Each case mounts the full game with the published catalogue and a real image round.
it.each([['danish.building.0','/buildings/eiffel.svg','Å'],['danish.building.24','/buildings/cologne.svg','Ö'],['danish.building.49','/buildings/sacre-coeur.svg','Œ']])('renders registered Danish building picture %s and accepts its physical letters',(id,src,key)=>{
 const before=window.location.href;try{localStorage.setItem('blomkampen.audioIntroSeen','1');window.history.replaceState({},'','/?entry='+id);render(<MemoryRouter><HangmanGame forcedLanguage="da"/></MemoryRouter>);expect(screen.getByRole('img',{name:'Billede af bygningen, du skal gætte'}).getAttribute('src')).toBe(src);fireEvent.keyDown(window,{key:key.toLocaleLowerCase('da-DK')});expect(screen.getByTestId('round-state').textContent!.split(':')[1]).toContain(key);}finally{window.history.replaceState({},'',before);}
},20_000);

