const {test,expect}=require('@playwright/test');
const R=require('../games/chainbound/rules.js');
const url='/games/chainbound/index.html';
async function cast(page,path){await page.locator('#tapMode').check();for(const i of path)await page.locator('#board .tile').nth(i).click();await expect(page.locator('#commit')).toBeEnabled();await page.locator('#commit').click();}
test('Chainbound laboratory is reproducible, supports variable grids and wins constructed challenges',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await expect(page.locator('#board .tile')).toHaveCount(25);await expect(page.locator('#heroIcon .hero-idle')).toBeVisible();await expect(page.locator('#landscape .arena-image')).toBeVisible();await page.locator('.map-toggle summary').click();await expect(page.locator('#mapArt svg')).toBeVisible();await page.locator('.map-toggle summary').click();await expect(page.locator('#battleFX')).toBeVisible();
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

function lightningPath(b,size){
 function dfs(path){if(path.length===6)return path;for(let i=0;i<b.length;i++)if(b[i]===4&&!path.includes(i)&&R.adjacent(path.at(-1),i,size)){const found=dfs([...path,i]);if(found)return found;}return null;}
 for(let i=0;i<b.length;i++)if(b[i]===4){const found=dfs([i]);if(found)return found;}return null;
}
function ultimateEncounter(){
 for(let i=0;i<1000;i++){const seed='art-test-'+i,c=R.config('laboratory',seed,1);if(c.objective!=='combat')continue;const g=R.generate(c),path=lightningPath(g.board,c.size);if(path)return {seed,path,board:g.board};}throw new Error('No deterministic lightning scenario found');
}
async function imageReady(locator){await expect.poll(()=>locator.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);}
for(const hero of ['vanguard','mystic','architect'])test('Chainbound '+hero+' approved art, attack pose and ultimate',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const c=ultimateEncounter();
 await page.goto(url+'?mode=laboratory&floor=1&seed='+c.seed+'&hero='+hero);
 for(const [selector,kind] of [['#heroIcon .hero-idle','idle'],['#heroIcon .hero-action','action'],['#ultimateImage','ultimate']]){
  const img=page.locator(selector);await expect(img).toHaveAttribute('src','visuals/'+hero+'-'+kind+'.webp');await imageReady(img);
 }
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(c.board);
 await cast(page,c.path);await expect(page.locator('#heroIcon')).toHaveAttribute('data-pose','action');await expect(page.locator('#heroIcon')).toHaveAttribute('data-pose','idle');
 await expect(page.locator('#ultimate')).toBeEnabled();await page.locator('#ultimate').click();await expect(page.locator('#ultimateArt')).toHaveClass(/show/);await expect(page.locator('#ultimateTitle')).not.toBeEmpty();await expect(page.locator('#ultimateArt')).not.toHaveClass(/show/);
 expect(errors).toEqual([]);
});
test('Chainbound loads all six painted regions without changing seeded boards',async({page})=>{
 for(const [i,w] of R.worlds.entries()){
  const floor=i*12+1,seed='region-art';await page.goto(url+'?mode=laboratory&floor='+floor+'&seed='+seed);
  const bg=page.locator('#landscape .arena-image');await expect(bg).toHaveAttribute('src','visuals/'+w.name.toLowerCase()+'-arena.webp');await imageReady(bg);
  const g=R.generate(R.config('laboratory',seed,floor));expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(g.board);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
});
