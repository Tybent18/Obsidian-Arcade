const {test,expect}=require('@playwright/test');
const games=require('../games.json');
for(const g of games)test(g.title+' responsive controls and navigation',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/'+g.path);await expect(page.locator('main')).toBeVisible();
 const control=g.slug==='evolutia'?page.locator('[data-care="feed"]'):page.locator('main button:visible').first();
 await expect(control).toBeVisible();
 if(g.slug==='hive-protocol')await page.locator('#menuToggle').click();
 await expect(page.locator('.arcade-nav a')).toBeVisible();
 await page.locator('.arcade-nav a').click();await expect(page.locator('#games article')).toHaveCount(games.length);
 expect(errors).toEqual([]);
});
test('Numeria selects runes and casts an addition spell',async({page})=>{
 await page.goto('/games/numeria/index.html');await expect(page.locator('#cast')).toBeDisabled();
 await page.locator('#hand button').nth(0).click();await page.locator('#hand button').nth(1).click();
 await expect(page.locator('#cast')).toBeEnabled();await page.locator('#cast').click();
 await expect(page.locator('#score')).not.toHaveText('0');
});
test('Paradox moves and rewinds',async({page})=>{
 await page.goto('/games/paradox/index.html');await page.locator('[data-dir="2"]').click();await expect(page.locator('#undo')).toBeEnabled();await page.locator('#undo').click();await expect(page.locator('#moves')).toHaveText('0');
});
test('gallery does not report failed media requests as published',async({page})=>{
 await page.route(/\/demos\/[^/]+\.mp4(?:\?.*)?$/,route=>route.abort());await page.goto('/showcase.html');await expect(page.getByText('Availability unknown',{exact:true})).toHaveCount(8);await expect(page.locator('#videoCount')).toHaveText('0 of 8 videos published');
});
test('reset local storage with confirmation',async({page})=>{
 await page.goto('/');await page.locator('#theme').selectOption('cyber');page.once('dialog',d=>d.accept());await page.locator('#resetStorage').click();await expect(page.locator('#theme')).toHaveValue('retro');
});


test('shared fullscreen fallback preserves gameplay and the arcade exit',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('Unavailable'))}));
 await page.goto('/games/paradox/index.html?tour=1');
 await page.locator('.arcade-fullscreen').click();await expect(page.locator('body')).toHaveAttribute('data-arcade-fullscreen','true');
 await expect(page.locator('.arcade-fullscreen')).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');
 await expect(page.locator('.arcade-fullscreen')).toHaveAttribute('aria-pressed','false');await page.locator('.arcade-nav a').click();
 await expect(page.locator('#games article')).toHaveCount(games.length);expect(new URL(page.url()).searchParams.get('tour')).toBe('1');
});
test('immersive games have directly accessible exit and fullscreen controls',async({page})=>{
 test.setTimeout(60000);
 await page.goto('/games/evolutia/index.html?tour=1');await page.locator('#worldTab').click();
 await expect(page.locator('#worldHud .arcade-fullscreen')).toBeVisible();await expect(page.locator('#worldHud .arcade-exit')).toBeVisible();
 await page.locator('#worldHud .arcade-exit').click();await expect(page.locator('#games article')).toHaveCount(games.length);
 await page.goto('/games/hive-protocol/index.html?tour=1');
 await expect(page.locator('.hive-world-actions .arcade-fullscreen')).toBeVisible();await expect(page.locator('.hive-world-actions .arcade-exit')).toBeVisible();
 await page.locator('.hive-world-actions .arcade-exit').click();await expect(page.locator('#games article')).toHaveCount(games.length);
 await page.goto('/games/spinfinity/index.html?tour=1&mode=training');await page.locator('#enterBattle').click();
 await expect(page.locator('#fullscreen')).toBeVisible();await expect(page.locator('#battleExitArcade')).toBeVisible();
 await page.locator('#battleExitArcade').click();await expect(page.locator('#games article')).toHaveCount(games.length);
});
