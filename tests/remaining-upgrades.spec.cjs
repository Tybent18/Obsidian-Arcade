const {test,expect}=require('@playwright/test');

test('Hive Protocol living colonies: settings, layers, directives and abilities',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/hive-protocol/index.html');await expect(page.locator('#stats .colony')).toHaveCount(2);
 await page.locator('#pause').click();await expect(page.locator('#status')).toContainText('PAUSED');
 await page.locator('#underground').click();await expect(page.locator('#status')).toContainText('Underground');
 await page.locator('[data-mode="expand"]').click();await expect(page.locator('#description')).toContainText('satellite');
 await expect(page.locator('[data-mode="expand"]')).toHaveAttribute('aria-pressed','true');
 for(const s of ['survival','civilization','conquest','ecosystem','sandbox','campaign','classic']){
  await page.locator('#scenario').selectOption(s);await page.locator('#species').selectOption('termite');await page.locator('#biome').selectOption('forest');await page.locator('#reset').click();
  await expect(page.locator('#stats')).toContainText('Termite');await expect(page.locator('#stats .colony')).toHaveCount(s==='conquest'?3:2);
  if(s==='campaign')await expect(page.locator('#objective')).toContainText('Campaign 1/5');
 }
 await page.locator('#ability').click();await expect(page.locator('#ability')).toContainText('ACTIVE');
 await page.locator('#speed').click();await expect(page.locator('#speed')).toContainText('×2');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});

test('Numeria practice: ten exact resonances, hints, mastery and rune refresh',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/numeria/index.html');await page.locator('#mode').selectOption('practice');await page.locator('#startTrial').click();
 for(let i=0;i<10;i++){
  await page.locator('#hint').click();const txt=await page.locator('#hintText').textContent(),m=txt.match(/rune (\d) \(\d+\) (.) rune (\d) \(\d+\)/);
  expect(m,txt).not.toBeNull();
  await page.locator('#hand button').nth(+m[1]-1).click();await page.locator('#hand button').nth(+m[3]-1).click();
  await page.locator('#operators').getByRole('button',{name:m[2],exact:true}).click();
  await expect(page.locator('#preview')).toContainText('EXACT RESONANCE');await page.locator('#cast').click();
 }
 await expect(page.locator('#intent')).toContainText('TRIAL COMPLETE');await expect(page.locator('#streak')).toContainText('Exact resonances: 10');
 await page.locator('#mode').selectOption('campaign');await page.locator('#startTrial').click();await page.locator('#reroll').click();await expect(page.locator('#reroll')).toContainText('(2)');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});

test('Paradox campaign, earned medals, new mechanics and reproducible seed',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/paradox/index.html');await expect(page.locator('#select option')).toHaveCount(21);
 await expect(page.locator('#levelMeta')).toContainText('Optimal shifts:');
 for(let i=0;i<10;i++){
  if(await page.locator('#next').isVisible())break;await page.locator('#hint').click();
  const txt=await page.locator('#status').textContent(),d=['UP','LEFT','DOWN','RIGHT'].findIndex(x=>txt.includes(x));expect(d,txt).toBeGreaterThanOrEqual(0);
  await page.locator('[data-dir="'+d+'"]').click();await page.waitForFunction(()=>!document.querySelector('#hint').disabled||!document.querySelector('#next').hidden);
 }
 await expect(page.locator('#status')).toContainText('REALITY RESTORED');await expect(page.locator('#progress')).toContainText('1/21');
 await page.reload();await expect(page.locator('#progress')).toContainText('1/21');
 await page.locator('#select').selectOption('9');await expect(page.locator('.anchor').first()).toBeVisible();
 await page.locator('#select').selectOption('12');await expect(page.locator('.membrane').first()).toBeVisible();
 await page.locator('#select').selectOption('15');await expect(page.locator('.inverse').first()).toBeVisible();
 await page.locator('#mode').selectOption('seeded');await page.locator('#seed').fill('test-seed');await page.locator('#generate').click();
 const grid=await page.locator('#board').innerHTML();await page.locator('#generate').click();expect(await page.locator('#board').innerHTML()).toBe(grid);
 await page.locator('#mode').selectOption('daily');await expect(page.locator('#progress')).toContainText('Daily seed:');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});
