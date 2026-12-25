import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {chooseCategory,expectWon,openDifficulty,shownClue,startChosenTraining} from './helpers/game';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const languages=[
 {lang:'sv',name:'Svenska',title:'BLOMKAMPEN',entry:'legacy.sv.0000',answer:'KATT',next:'Nytt ord',word:'Ord på:',hint:'Ledtråd på:'},
 {lang:'en',name:'English',title:'BLOOMBATTLE',entry:'legacy.en.0000',answer:'CAT',next:'New word',word:'Word in:',hint:'Hint in:'},
 {lang:'sr',name:'Српски',title:'БЛОМКАМПЕН',entry:'legacy.sr.0000',answer:'МАЧКА',next:'Нова реч',word:'Реч на:',hint:'Наговештај на:'},
 {lang:'de',name:'Deutsch',title:'BLUMENDUELL',entry:'core.cat.de',answer:'KATZE',next:'Neues Wort',word:'Wort auf:',hint:'Hinweis auf:'},
 {lang:'es',name:'Español',title:'RETO FLORAL',entry:'core.cat.es',answer:'GATO',next:'Nueva palabra',word:'Palabra en:',hint:'Pista en:'},
 {lang:'zh-Hans',name:'简体中文 · Mandarin',title:'花朵挑战',entry:'core.cat.zh-Hans',answer:'猫',next:'下一个词',word:'答案语言：',hint:'提示语言：'},
 {lang:'ja',name:'日本語',title:'お花チャレンジ',entry:'core.cat.ja',answer:'ねこ',next:'次の言葉',word:'答えの言語：',hint:'ヒントの言語：'},
 {lang:'ko',name:'한국어',title:'꽃 도전',entry:'core.cat.ko',answer:'고양이',next:'새 단어',word:'단어 언어:',hint:'힌트 언어:'},
];
test.beforeEach(async({page})=>{await page.addInitScript(()=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');
 // These checks exercise the existing word game, not the independent first-visit chooser.
 // Keep that modal deterministic so repeated language navigations cannot obscure the UI.
 sessionStorage.setItem('blomkampen.startChoice.v1','word');
});});
async function guess(page:Page,c:string){
 const keyboard=page.getByTestId('character-input');
 if(await keyboard.count()){
  const nav=keyboard.getByTestId('character-pages');
  if(await nav.count()){
   const prev=nav.getByRole('button').first(),next=nav.getByRole('button').last();
   while(await prev.isEnabled())await prev.click();
   while(!await keyboard.getByRole('button',{name:c,exact:true}).count()&&await next.isEnabled())await next.click();
  }
 }
 await page.getByRole('button',{name:c,exact:true}).click();
}
async function allKeys(page:Page){
 const keyboard=page.getByTestId('character-input'),nav=keyboard.getByTestId('character-pages');
 const result:string[]=[];let steps=0;
 if(await nav.count())while(await nav.getByRole('button').first().isEnabled())await nav.getByRole('button').first().click();
 do{
  if(++steps>60)throw new Error('Page navigation did not terminate: '+await nav.innerText());
  result.push(...await keyboard.getByTestId('character-rows').getByRole('button').allTextContents());
  if(!await nav.count()||!await nav.getByRole('button').last().isEnabled())break;
  const shown=await nav.getByTestId('character-page').innerText();
  await nav.getByRole('button').last().click();
  await expect(nav.getByTestId('character-page')).not.toHaveText(shown);
 }while(true);
 return result;
}
async function flag(page:Page,label:string,name:string){await page.getByRole('button',{name:new RegExp('^'+label)}).click();await page.getByRole('dialog').getByRole('button',{name,exact:true}).click();}
for(const l of languages)test('same game starts and wins in '+l.lang,async({page})=>{
 await page.goto('/?lang='+l.lang+'&entry='+l.entry);
 await expect(page.getByRole('heading',{name:l.title,exact:true})).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('lang',l.lang);
 await expect(page.getByRole('button',{name:l.next,exact:true})).toBeVisible();
 await expect(page.getByText('Motsvarande granskade övning saknas.',{exact:false})).toHaveCount(0);
 for(const c of new Set(l.answer))await guess(page,c);
 await expectWon(page,l.answer);
});
test('language flags change the existing game directly, including legacy links with missing concepts',async({page})=>{
 await page.goto('/?mode=words&lang=en&concept=nonexistent');
 for(const l of languages){const current=await page.locator('html').getAttribute('lang');const old=languages.find(x=>x.lang===current)!;await flag(page,old.word,l.name);await expect(page.getByRole('heading',{name:l.title,exact:true})).toBeVisible();await expect(page.getByRole('button',{name:l.next,exact:true})).toBeVisible();await expect(page.getByText('Motsvarande granskade övning saknas.',{exact:false})).toHaveCount(0);await expect(page.getByRole('button',{name:'Hela ord',exact:true})).toHaveCount(0);}
});
test('clue switch preserves guesses, answer and word language; speech follows clue language',async({page})=>{
 await page.addInitScript(()=>{
  const spoken:{text:string;lang:string}[]=[];(window as any).spoken=spoken;
  class Utterance{lang='';onstart?:()=>void;onend?:()=>void;constructor(public text:string){}}
  const voice={lang:'sv-SE',name:'Test Swedish',localService:true,default:false,voiceURI:'test-sv'};
  const synth=Object.assign(new EventTarget(),{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{spoken.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:synth});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:Utterance});
 });
 await page.goto('/?lang=de&entry=core.cat.de');await page.getByRole('button',{name:'K',exact:true}).click();
 await flag(page,'Hinweis auf:','Svenska');await expect(page.getByText(shownClue(bank.entries.find((e:any)=>e.entryId==='legacy.sv.0000').hint),{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'K',exact:true})).toBeDisabled();await expect(page.locator('html')).toHaveAttribute('lang','de');
 const unmute=page.getByRole('button',{name:'Ton einschalten',exact:true});if(await unmute.count())await unmute.click();
 await page.getByRole('button',{name:'Hinweis anhören',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).spoken.length)).toBeGreaterThan(0);
 const spoken=await page.evaluate(()=>(window as any).spoken.at(-1));expect(spoken.lang).toBe('sv-SE');expect(spoken.text).toContain('husdjur som jamar');expect(spoken.text).not.toContain('KATZE');
});
for(const lang of ['ja','ko','zh-Hans'])test('both script layouts use game buttons without text fields in '+lang,async({page})=>{
 await page.goto('/?lang='+lang);const keyboard=page.getByTestId('character-input'),toggle=keyboard.getByRole('button',{name:/↔/});
 await expect(keyboard.getByRole('textbox')).toHaveCount(0);
 const nav=keyboard.getByTestId('character-pages'),before=await allKeys(page);
 expect(before.length).toBeGreaterThan(20);expect(new Set(before).size).toBe(before.length);
 // The other layout is the script's own keyboard, still without a text field.
 await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','true');
 await expect(keyboard.getByTestId('character-rows')).toHaveCount(0);await expect(keyboard.getByRole('textbox')).toHaveCount(0);
 expect(await keyboard.getByRole('button').count()).toBeGreaterThan(10);
 await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','false');expect(await allKeys(page)).toEqual(before);
 // A guess survives a trip through the other layout.
 const chosen=before[0];while(await nav.count()&&await nav.getByRole('button').first().isEnabled())await nav.getByRole('button').first().click();
 const key=keyboard.getByRole('button',{name:chosen,exact:true});await key.click();await expect(key).toBeDisabled();
 await toggle.click();await toggle.click();await expect(key).toBeDisabled();
});
test('German layout includes umlauts and sharp S, Spanish includes ñ and accents',async({page})=>{
 await page.goto('/?lang=de');for(const c of ['Ä','Ö','Ü','ẞ'])await expect(page.getByRole('button',{name:c,exact:true})).toBeVisible();await flag(page,'Wort auf:','Español');for(const c of ['Ñ','Á','É','Í','Ó','Ú','Ü'])await expect(page.getByRole('button',{name:c,exact:true})).toBeVisible();
});
test('hard words and indirect hints work through the existing difficulty controls',async({page})=>{
 await page.goto('/?lang=de&entry=core.cat.de');const settings=await openDifficulty(page);await settings.getByRole('button',{name:'Indirekt',exact:true}).click();
 await expect(page.locator('.hint-clue-text')).toHaveText(shownClue(bank.entries.find((e:any)=>e.entryId==='core.cat.de').vagueHint));
 const hard=settings.getByRole('group').getByRole('button').last();await expect(hard).toHaveAttribute('aria-pressed','false');await hard.click();await expect(hard).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');await expect(page.getByText('Keine Wörter für diese Auswahl.',{exact:false})).toHaveCount(0);await expect(page.getByRole('button',{name:'Neues Wort',exact:true})).toBeVisible();
});
for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1024,height:768}])test('all language layouts fit '+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);
 for(const l of languages.slice(3)){await page.goto('/?lang='+l.lang);await expect(page.getByRole('heading',{name:l.title,exact:true})).toBeVisible();await page.waitForTimeout(600);expect(await page.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1),l.lang+' overflow').toBe(true);await page.screenshot({path:'test-results/shared-'+l.lang+'-'+viewport.width+'.png',fullPage:true});}
});

for(const [lang,entry] of [['de','shared.action.laugh.de'],['es','shared.action.laugh.es'],['zh-Hans','shared.action.think.zh-Hans'],['ja','core.cheese.ja'],['ko','shared.action.paint.ko']])test('expanded vocabulary can be solved in '+lang,async({page})=>{
 const word=bank.entries.find((e:any)=>e.entryId===entry).acceptedAnswers[0];
 await page.goto('/?lang='+lang+'&entry='+entry);
 for(const c of new Set<string>(word))if(c!==' '&&c!=='-')await guess(page,c);
 await expectWon(page,word);
});
test('German verb filter selects a playable verb and supports Swedish clues',async({page})=>{
 await page.goto('/?lang=de&entry=core.cat.de');
 await chooseCategory(page,'Wähle eine oder mehrere Kategorien','Wortarten','Verb');
 await startChosenTraining(page);
 await expect(page.getByTestId('flower-word-class').getByText('Verb',{exact:true})).toBeVisible();
 await flag(page,'Hinweis auf:','Svenska');
 await expect(page.getByTestId('flower-word-class').getByText('Verb',{exact:true})).toBeVisible();
 await expect(page.getByText('Översättning saknas',{exact:false})).toHaveCount(0);
});

for (const route of ['/', '/dela/alla-ord'])
  for (const language of ['sv', 'en'])
    for (const viewport of [{width:320,height:568},{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:1920,height:1080}])
      test('A15 gold glow '+route+' '+language+' '+viewport.width, async ({page}) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.goto(route+'?lang='+language);
        const settings=page.getByRole('button',{name:language==='sv'?'Spelinställningar':'Game settings',exact:true});
        await expect(settings).toHaveCount(1);
        await expect(settings).toBeVisible();
        await expect(settings).toHaveAttribute('aria-expanded','false');
        await expect(settings).toHaveClass(/game-settings-gold-glow/);
        const motion=()=>settings.evaluate(el=>{
          const css=getComputedStyle(el);
          return {name:css.animationName,duration:css.animationDuration,iterations:css.animationIterationCount,shadow:css.boxShadow};
        });
        await expect.poll(async()=>{const css=await motion();return [css.name,css.duration,css.iterations];}).toEqual(['game-settings-soft-gold','6s','infinite']);
        await settings.click();
        await expect(settings).toHaveAttribute('aria-expanded','true');
        await expect(page.locator('[data-game-settings-overlay]')).toBeVisible();
        await expect.poll(async()=>(await motion()).name).not.toContain('game-settings-soft-gold');
        await settings.click();
        await expect(settings).toHaveAttribute('aria-expanded','false');
        await expect(page.locator('[data-game-settings-overlay]')).toBeHidden();
        await expect.poll(async()=>(await motion()).name).toBe('game-settings-soft-gold');
        // Compare geometry of the same closed button before/after changing only motion preference.
        await expect(settings).toBeVisible();
        const animated=await settings.boundingBox();
        expect(animated).not.toBeNull();
        await page.emulateMedia({reducedMotion:'reduce'});
        await expect.poll(async()=>(await motion()).name).toBe('none');
        await expect.poll(async()=>(await motion()).shadow).toContain('rgb');
        const staticBox=await settings.boundingBox();
        expect(staticBox).not.toBeNull();
        for(const key of ['x','y','width','height'] as const)
          expect(Math.abs(animated![key]-staticBox![key])).toBeLessThanOrEqual(1);
        await settings.click();
        await expect(settings).toHaveAttribute('aria-expanded','true');
        await expect(page.locator('[data-game-settings-overlay]')).toBeVisible();
        await expect.poll(async()=>(await motion()).name).not.toContain('game-settings-soft-gold');
        await settings.click();
        await expect(settings).toHaveAttribute('aria-expanded','false');
        await expect.poll(async()=>(await motion()).name).toBe('none');
      });

for (const route of ['/', '/dela/alla-ord'])
  for (const reducedMotion of ['reduce', 'no-preference'] as const)
    test(`hidden size reminder keeps zoom accessible ${route} ${reducedMotion}`, async ({page}) => {
      await page.setViewportSize({width:768,height:1024});
      await page.emulateMedia({reducedMotion});
      await page.addInitScript(()=>localStorage.setItem('blomkampen.hideSizeText','1'));
      await page.goto(route+'?lang=sv');
      const settings=page.getByRole('button',{name:'Spelinställningar',exact:true});
      await expect(settings).toBeVisible();
      await settings.click();
      await page.getByRole('button',{name:'Zooma spelet',exact:true}).click();
      await page.getByRole('region',{name:'Zooma spelet',exact:true}).getByRole('button',{name:'Zooma spelet',exact:true}).click();
      await expect(page.locator('.size-panel').getByRole('button',{name:'Anpassa till skärmen',exact:true})).toBeVisible();
      expect(await page.evaluate(()=>localStorage.getItem('blomkampen.hideSizeText'))).toBe('1');
    });
