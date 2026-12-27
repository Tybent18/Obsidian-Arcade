const {test,expect}=require('@playwright/test');
const url='/games/spinfinity/index.html';
test('Spinfinity starter picks, illustrated arena and training abilities',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url+'?tour=1&mode=training');
 await expect(page.locator('#build option')).toHaveCount(6);await expect(page.locator('#pilot option')).toHaveCount(6);await expect(page.locator('#stadium option')).toHaveCount(4);
 await expect.poll(()=>page.locator('#buildArt').evaluate(x=>x.complete&&x.naturalWidth>0)).toBe(true);
 await page.locator('#build').selectOption('control');await expect(page.locator('#playerName')).toHaveText('Prism Warden');
 await page.locator('#pilot').selectOption('noa');await expect(page.locator('#playerPilot')).toHaveText('Noa Vey');
 await page.locator('#stadium').selectOption('astral');await expect(page.locator('#arenaName')).toHaveText('Astral Ring');
 await page.locator('#burstSelect').selectOption('pulse');await page.locator('#launch').click();await expect(page.locator('#special')).toBeEnabled();
 await page.locator('#special').click();await expect(page.locator('#abilities')).toHaveText('1');await expect(page.locator('#raw')).toBeEnabled();
 await expect(page.locator('#build')).toBeDisabled();await page.locator('#reset').click();await expect(page.locator('#build')).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(errors).toEqual([]);
});
test('Spinfinity workshop buys, equips, saves and preserves independent loadouts',async({page})=>{
 await page.goto(url);await expect(page.locator('#credits')).toHaveText('300');await page.locator('#shopTab').click();
 await expect.poll(()=>page.locator('.shop-card img').first().evaluate(x=>x.complete&&x.naturalWidth>0)).toBe(true);
 await page.getByRole('button',{name:'Buy and equip Aero Wings'}).click();await expect(page.locator('#credits')).toHaveText('160');await expect(page.getByRole('button',{name:'Equipped Aero Wings'})).toBeDisabled();
 await page.reload();await expect(page.locator('#credits')).toHaveText('160');await expect(page.locator('#functionLabel')).toHaveText('Aero Wings');
 await page.locator('#build').selectOption('defense');await expect(page.locator('#functionLabel')).toHaveText('Empty Mount');
 await page.locator('#shopTab').click();await page.getByRole('button',{name:'Equip Aero Wings'}).click();await expect(page.locator('#credits')).toHaveText('160');
 await page.locator('#garageTab').click();await expect(page.locator('#functionLabel')).toHaveText('Aero Wings');
});
test('Spinfinity tour mode does not persist purchased parts',async({page})=>{
 await page.goto(url+'?tour=1');await page.locator('#shopTab').click();await page.getByRole('button',{name:'Buy and equip Aero Wings'}).click();
 await expect(page.locator('#credits')).toHaveText('160');expect(await page.evaluate(()=>localStorage.getItem('spinfinity-garage-v1'))).toBe(null);
 await page.reload();await expect(page.locator('#credits')).toHaveText('300');
});
