const {test,expect}=require('@playwright/test');
const games=require('../games.json'), media=require('../showcases.json');
test('catalog, themes, layouts and favorites',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await expect(page.locator('#games article')).toHaveCount(games.length);
  await page.locator('#theme').selectOption('cyber');await expect(page.locator('html')).toHaveAttribute('data-theme','cyber');
  await page.locator('#search').fill('Paradox');await expect(page.locator('#games article')).toHaveCount(1);
  await page.locator('#search').fill('');await expect(page.locator('#games article')).toHaveCount(games.length);
  await page.locator('[data-layout="library"]').click();await page.locator('#games .favorite').first().click();
  await page.locator('#favorites').check();await expect(page.locator('#games article')).toHaveCount(1);
  await page.reload();await expect(page.locator('#theme')).toHaveValue('cyber');
  expect(errors).toEqual([]);
});
for(const g of games)test(g.title+' initializes and records direct visits',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/'+g.path);
  await expect(page.locator('h1')).toBeVisible();await expect(page.locator('main')).toBeVisible();
  expect(await page.evaluate(slug=>JSON.parse(localStorage.getItem('obsidian-history-v1')).some(x=>x.slug===slug),g.slug)).toBe(true);
  expect(errors).toEqual([]);
});
test('tour visit does not persist launch history or Numeria score',async({page})=>{
  await page.goto('/games/numeria/index.html?tour=1');
  expect(await page.evaluate(()=>localStorage.getItem('obsidian-history-v1'))).toBeNull();
  expect(await page.evaluate(()=>localStorage.getItem('numeria-best-v1'))).toBeNull();
});
test('gallery loads and all registered media are available',async({page})=>{
  await page.goto('/showcase.html');await expect(page.locator('#videoCount')).toHaveText(media.length+' of '+media.length+' videos published');
});
test('mobile catalog stays within viewport',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.locator('#games article')).toHaveCount(games.length);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
