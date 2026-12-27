const {test,expect}=require('@playwright/test');
const games=require('../games.json');
for(const g of games)test(g.title+' responsive controls and navigation',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/'+g.path);await expect(page.locator('main')).toBeVisible();
 const control=g.slug==='evolutia'?page.locator('[data-train="power"]'):page.locator('main button:visible').first();
 await expect(control).toBeVisible();
 await expect(page.getByRole('link',{name:'All games'})).toBeVisible();
 await page.getByRole('link',{name:'All games'}).click();await expect(page.locator('#games article')).toHaveCount(games.length);
 expect(errors).toEqual([]);
});
test('Numeria selects runes and casts an addition spell',async({page})=>{
 await page.goto('/games/numeria/index.html');await expect(page.locator('#cast')).toBeDisabled();
 await page.locator('#hand button').nth(0).click();await page.locator('#hand button').nth(1).click();
 await expect(page.locator('#cast')).toBeEnabled();await page.locator('#cast').click();
 await expect(page.locator('#score')).not.toHaveText('0');
});
test('Evolutia trains into first form',async({page})=>{
 await page.goto('/games/evolutia/index.html');for(let i=0;i<4;i++)await page.locator('[data-train="power"]').click();
 await expect(page.locator('#formName')).toHaveText('Pyroclaw');
});
test('Paradox moves and rewinds',async({page})=>{
 await page.goto('/games/paradox/index.html');await page.locator('[data-dir="2"]').click();await expect(page.locator('#undo')).toBeEnabled();await page.locator('#undo').click();await expect(page.locator('#moves')).toHaveText('0');
});
test('gallery does not report failed media requests as published',async({page})=>{
 await page.route('**/demos/*.mp4',route=>route.abort());await page.goto('/showcase.html');await expect(page.getByText('Availability unknown',{exact:true})).toHaveCount(8);await expect(page.locator('#videoCount')).toHaveText('0 of 8 videos published');
});
test('reset local storage with confirmation',async({page})=>{
 await page.goto('/');await page.locator('#theme').selectOption('cyber');page.once('dialog',d=>d.accept());await page.locator('#resetStorage').click();await expect(page.locator('#theme')).toHaveValue('obsidian');
});
