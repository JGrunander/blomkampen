import {expect,type Page} from '@playwright/test';

// The settings live behind one menu button. Its accessible name is translated,
// so locate it by the class that the game itself uses for the button.
export async function openSettings(page:Page){
 const menu=page.locator('button.game-settings-gold-glow');
 // A full page load downloads the word bank again, so allow for a slow start.
 await expect(menu).toBeVisible({timeout:15_000});
 if(await menu.getAttribute('aria-expanded')!=='true')await menu.click();
 await expect(page.locator('[data-game-settings-overlay]')).toBeVisible();
}
export async function openDifficulty(page:Page){
 await openSettings(page);
 await page.locator('[data-game-settings-overlay] .difficulty-settings-trigger').click();
 const dialog=page.getByRole('dialog').filter({has:page.getByRole('slider')});
 await expect(dialog).toBeVisible();
 return dialog;
}
export async function useIndirectClues(page:Page){
 const dialog=await openDifficulty(page);
 await dialog.locator('button:has(svg.lucide-brain)').click();
 await page.keyboard.press('Escape');
 await expect(dialog).toHaveCount(0);
}
export async function openCategories(page:Page){
 await openSettings(page);
 await page.locator('[data-game-settings-overlay] .category-picker-trigger').last().click();
 const dialog=page.getByRole('dialog').last();
 await expect(dialog).toBeVisible();
 return dialog;
}
// A finished round shows the result, its answer and both follow-up buttons.
export async function expectWon(page:Page,answer:string){
 const result=page.getByRole('dialog').filter({has:page.locator('.game-result-next')});
 await expect(result).toBeVisible();
 await expect(result.getByText('🎊',{exact:true})).toBeVisible();
 await expect(result.getByText(answer,{exact:true})).toBeVisible();
 await expect(result.locator('.game-result-next')).toHaveCount(2);
}
// The clue card closes an unpunctuated clue with the clue language's full stop.
export const shownClue=(clue:string,language='')=>/[.!?…。！？]$/u.test(clue)?clue:clue+(/^(?:zh|ja)/.test(language)?'。':'.');
// Pick one category inside a named group of the training menu and start playing.
export async function chooseCategory(page:Page,own:string,group:string,choice:string){
 const picker=await openCategories(page);
 await picker.getByText(own,{exact:true}).first().click();
 const section=picker.locator('details').filter({has:page.locator('summary',{hasText:group})});
 if(!await section.evaluate(node=>(node as HTMLDetailsElement).open))await section.locator('summary').click();
 const option=section.getByRole('button').filter({has:page.locator('span').filter({hasText:new RegExp('^\\P{L}*'+choice+'$','u')})});
 await expect(option).toHaveCount(1);
 await option.click();
 await expect(option).toHaveAttribute('aria-pressed','true');
 return {picker,section};
}
export async function startChosenTraining(page:Page){
 await page.locator('.category-picker-apply').click();
 await expect(page.locator('.category-picker-panel')).toHaveCount(0);
}
