const { test, expect } = require('@playwright/test');

test('every world has its own path and preserves the chosen game', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const stage = page.locator('#routeStage');
  await stage.press('ArrowLeft');
  await expect(page.locator('#routeTitle')).toHaveText('Spinfinity');
  const paths = new Set();
  for (const theme of ['retro','cyber','steam','future','aether','cosmic','obsidian','monolith']) {
    await page.locator('#theme').selectOption(theme);
    await expect(page.locator('#navigator')).toHaveAttribute('data-route',theme);
    paths.add(await page.locator('.route-card').first().evaluate(el => el.style.transform));
    await expect(page.locator('#routePlay')).toHaveAttribute('href', /games\/spinfinity\/index.html\?v=/);
    await expect(page.locator('#routeDetails')).toHaveAttribute('href', /game=spinfinity/);
  }
  expect(paths.size).toBe(8);
  await page.reload();
  await expect(page.locator('#routeTitle')).toHaveText('Spinfinity');
  await page.locator('#routeNext').click();
  await expect(page.locator('#routeTitle')).toHaveText('Chainbound');
  await page.locator('#search').fill('Paradox');
  await expect(page.locator('.route-card')).toHaveCount(1);
  await expect(page.locator('#routePrev')).toBeHidden();
  await page.locator('#search').fill('missing-game-1234');
  await expect(page.locator('#navigator')).toBeHidden();
  await page.locator('#search').fill('');
  await expect(page.locator('#routeTitle')).toHaveText('Chainbound');
});

test('drag browses without launching and links preserve tour mode',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?tour=1');
  const stage=page.locator('#routeStage');
  await stage.scrollIntoViewIfNeeded();
  const box=await stage.boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x-Math.min(175,box.width*.36),y,{steps:10});
  await page.mouse.up();
  await expect(page.locator('#routeTitle')).toHaveText('Evolutia');
  await expect(page.locator('#routePlay')).toHaveAttribute('href',/evolutia.*tour=1/);
  await page.locator('#routeDetails').click();
  await expect(page).toHaveURL(/game=evolutia&tour=1/);
  await expect(page.locator('#navigator')).toBeHidden();
});
