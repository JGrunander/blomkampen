import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://ipapi.co/json/', route => route.fulfill({ json: { country_code: 'SE' } }));
  await page.addInitScript(() => {
    localStorage.removeItem('blomkampen.startChoice.v1');
    sessionStorage.removeItem('blomkampen.startChoice.v1');
  });
});
test('younger suggestion opens listening games without storing age', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.getByRole('button', { name: 'Under 7 år', exact: true }).click();
  await expect(page.locator('[data-start-game="sound"]')).toHaveAttribute('data-recommended', 'true');
  await page.locator('[data-start-game="sound"]').click();
  await expect(page.locator('[data-sound-play]')).toBeVisible();
  await expect(page.locator('[data-game-mode="sound"]')).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('blomkampen.startChoice.v1'))).toBe('sound');
  expect(await page.evaluate(() => localStorage.getItem('blomkampen.startChoice.v1'))).toBeNull();
});
test('older suggestion still allows listening games', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.getByRole('button', { name: '7 år eller äldre', exact: true }).click();
  await expect(page.locator('[data-start-game="word"]')).toHaveAttribute('data-recommended', 'true');
  await page.locator('[data-start-game="sound"]').click();
  await expect(page.locator('[data-sound-play]')).toBeVisible();
});
test('word game starts without an age answer', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
  await expect(page.locator('[data-game-mode="word"]')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('direct exercise links bypass the chooser', async ({ page }) => {
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('IP selects the opening language and the initial game language', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('button',{name:'Under 7 år',exact:true})).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  await expect(page.getByRole('button',{name:'Spelinställningar',exact:true})).toBeVisible();
});
test('a locked exercise language survives the IP result', async ({page}) => {
  await page.goto('/?lang=en');
  await expect(page.getByRole('button',{name:'Under 7 år',exact:true})).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  await page.getByRole('button',{name:'Game settings',exact:true}).click();
  await expect(page.getByRole('button',{name:'About the game',exact:true})).toBeVisible();
});

test('the first-visit film plays before age choice and closes back to it', async ({page}) => {
  await page.goto('/');
  const age = page.getByRole('dialog',{name:'Hur gammal är du?'});
  await expect(age).toBeVisible();
  await age.getByRole('button',{name:/Se hur Blomkampen fungerar/}).click();
  const film = page.getByRole('dialog',{name:'Se hur Blomkampen fungerar'});
  const video = film.locator('video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('lang','sv');
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.readyState), {timeout: 15000}).toBeGreaterThanOrEqual(2);
  await video.evaluate((v: HTMLVideoElement) => v.play());
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await film.getByRole('button',{name:'Stäng'}).click();
  await expect(age).toBeVisible();
  await expect(age.getByRole('button',{name:'Under 7 år',exact:true})).toHaveAttribute('aria-pressed','false');
  await expect(age.getByRole('button',{name:'7 år eller äldre',exact:true})).toHaveAttribute('aria-pressed','false');
  expect(await page.evaluate(() => sessionStorage.getItem('blomkampen.startChoice.v1'))).toBeNull();
});

test('Swedish IP then Spanish word language updates tools, article and available animation', async ({page}) => {
  await page.goto('/');
  await page.locator('[data-start-game="word"]').click();
  await page.getByRole('button',{name:'Ord på: Svenska',exact:true}).click();
  await page.getByRole('button',{name:'Español',exact:true}).click();
  await expect(page.getByRole('heading',{name:'RETO FLORAL'})).toBeVisible();
  await page.getByRole('button',{name:'Ajustes del juego',exact:true}).click();
  await page.getByRole('button',{name:'Acerca del juego',exact:true}).click();
  const about=page.getByRole('region',{name:'Acerca del juego'});
  await expect(about).toBeVisible();
  await about.getByRole('button',{name:'Leer RETO FLORAL',exact:true}).click();
  const article=page.getByRole('dialog',{name:'Acerca de Blomkampen'});
  await expect(article).toHaveAttribute('lang','es');
  await expect(article.getByText('Cómo jugar',{exact:true})).toBeVisible();
  await article.getByRole('button',{name:'Volver al juego',exact:true}).last().click();
  // Until a reviewed Spanish MP4 exists, do not misrepresent the Swedish original.
  await expect(about.getByRole('button',{name:/^Vídeo RETO FLORAL/})).toHaveCount(0);
  const animation=about.getByRole('button',{name:/^Vídeo .*Animación localizada/});
  await animation.click();
  const film=page.getByRole('dialog');
  await expect(film).toHaveAttribute('lang','es');
  await expect(film.getByText('Ajustes del juego',{exact:false}).first()).toBeVisible();
  await film.getByRole('button',{name:'5',exact:true}).click();
  await expect(film.locator('[data-demo-caption]')).toHaveText('Cae. Nieve. Son dos palabras.');
  await film.getByRole('button',{name:'1',exact:true}).click();
  await expect(film.locator('[data-demo-caption]')).toHaveText('Elige Juegos sonoros.');
  await film.getByRole('button',{name:'Cerrar',exact:true}).click();
});

test('unknown IP defaults the age choice and regular word language to English', async ({page}) => {
  await page.route('https://ipapi.co/json/',route=>route.fulfill({json:{country_code:'ZZ'}}));
  await page.goto('/');
  await expect(page.getByRole('dialog',{name:'How old are you?'})).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  await expect(page.getByRole('button',{name:'Word in: English',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Game settings',exact:true}).click();
  await expect(page.getByRole('button',{name:'About the game',exact:true})).toBeVisible();
});
