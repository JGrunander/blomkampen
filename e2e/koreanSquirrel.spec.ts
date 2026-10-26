import {test,expect} from '@playwright/test';
test('corrected Korean squirrel is solvable with complete syllables',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=ko&entry=subject.animal.squirrel.ko');
 const keyboard=page.getByTestId('character-input');
 await expect(keyboard).toBeVisible();
 for(const c of ['청','설','모']){
  const nav=keyboard.getByTestId('character-pages');
  const prev=nav.getByRole('button').first(),next=nav.getByRole('button').last();
  if(await nav.count()){
   while(await prev.isEnabled())await prev.click();
   while(!await keyboard.getByRole('button',{name:c,exact:true}).count()&&await next.isEnabled())await next.click();
  }
  await keyboard.getByRole('button',{name:c,exact:true}).click();
 }
 await expect(page.getByRole('heading',{level:2})).toContainText('참 잘했어요!');
 await expect(page.getByRole('paragraph').filter({hasText:/^청설모$/})).toBeVisible();
 await expect(page.getByText('다람쥐',{exact:true})).toHaveCount(0);
});
