const {test,expect}=require('@playwright/test');
const R=require('../games/chainbound/rules.js');
const url='/games/chainbound/index.html';
async function cast(page,path){await page.locator('#tapMode').check();for(const i of path)await page.locator('#board .tile').nth(i).click();await expect(page.locator('#commit')).toBeEnabled();await page.locator('#commit').click();}
test('Chainbound laboratory is reproducible, supports variable grids and wins constructed challenges',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await expect(page.locator('#board .tile')).toHaveCount(25);await expect(page.locator('#heroIcon svg')).toBeVisible();await expect(page.locator('#landscape svg')).toBeVisible();await expect(page.locator('#mapArt svg')).toBeVisible();await expect(page.locator('#battleFX')).toBeVisible();
 const seed='browser-test';let floor=17;while(!['mastery','precision'].includes(R.config('laboratory',seed,floor).objective))floor++;
 await page.locator('.setup summary').click();await page.locator('#mode').selectOption('laboratory');await page.locator('#seed').fill(seed);await page.locator('#floor').fill(String(floor));await page.locator('#restart').click();
 const c=R.config('laboratory',seed,floor),g=R.generate(c);
 await expect(page.locator('#board .tile')).toHaveCount(49);
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(g.board);
 await cast(page,g.witness);await expect(page.locator('#resultTitle')).toContainText('Victory');await page.locator('#retry').click();
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(g.board);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(errors).toEqual([]);
});
test('Chainbound daily seed and campaign lock are independent',async({page})=>{
 await page.goto(url);await expect(page.locator('#floor')).toHaveAttribute('max','1');
 await page.locator('.setup summary').click();await page.locator('#mode').selectOption('daily');await page.locator('#restart').click();
 const seed=await page.locator('#seed').inputValue();expect(seed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
 const board=await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)));
 await page.reload();await page.locator('.setup summary').click();await page.locator('#mode').selectOption('daily');await page.locator('#restart').click();
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(board);
});
test('Chainbound tour does not save game progress',async({page})=>{
 let floor=17;while(!['mastery','precision'].includes(R.config('laboratory','tour',floor).objective))floor++;
 await page.goto(url+'?tour=1&mode=laboratory&seed=tour&floor='+floor);
 await cast(page,R.generate(R.config('laboratory','tour',floor)).witness);await expect(page.locator('#resultTitle')).toContainText('Victory');
 expect(await page.evaluate(()=>localStorage.getItem('chainbound-progress-v1'))).toBeNull();
});
