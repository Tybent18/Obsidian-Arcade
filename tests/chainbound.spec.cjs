const {test,expect}=require('@playwright/test');
const R=require('../games/chainbound/rules.js');
const url='/games/chainbound/index.html';
// Use actual mouse/touch input at a hit-tested point. WebKit's locator click
// interceptor can stall after scrolling animated puzzle controls into view.
async function activate(page,locator,touch=false){
 await expect(locator).toBeVisible();await expect(locator).toBeEnabled();
 const point=()=>locator.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&(hit===el||el.contains(hit))?{x,y}:null;});
 if(!await point())await locator.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
 let p;await expect.poll(async()=>Boolean(p=await point())).toBe(true);
 if(touch)await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);
}
async function cast(page,path,touch=null){
 if(touch===null){await page.locator('#tapMode').check();for(const i of path)await page.locator('#board .tile').nth(i).click();await expect(page.locator('#commit')).toBeEnabled();await page.locator('#commit').click();return;}
 await page.locator('#tapMode').check();
 for(const i of path){const tile=page.locator('#board .tile').nth(i);await activate(page,tile,touch);await expect(tile).toHaveAttribute('aria-pressed','true');}
 await activate(page,page.locator('#commit'),touch);
}
async function imageReady(locator){await expect.poll(()=>locator.evaluate(img=>img.complete&&img.naturalWidth>0),{timeout:15000}).toBe(true);}
test('Chainbound optional mission rewards but does not end battle; actual victory unlocks next floor',async({page},testInfo)=>{
 const touch=Boolean(testInfo.project.use.hasTouch);
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await expect(page.locator('#board .tile')).toHaveCount(25);await imageReady(page.locator('#heroIcon .hero-idle'));await imageReady(page.locator('#enemyIcon .beast-sprite'));await imageReady(page.locator('#landscape .arena-image'));
 await expect(page.locator('#floor')).toHaveAttribute('max','1');await cast(page,[10,6,7,8,12,13,14,19,23],touch);
 await expect(page.locator('#objectiveType')).toHaveText('BONUS EARNED');await expect(page.locator('#energyText')).toHaveText('4/10');await expect(page.locator('#resultPanel')).toBeHidden();await expect(page.locator('#enemyHealth')).toHaveText('96 / 96');
 await cast(page,[5,10,6,12,13],touch);await cast(page,[3,9,14,19],touch);await activate(page,page.locator('#ultimate'),touch);
 await expect(page.locator('#resultTitle')).toContainText('Victory');await expect(page.locator('#floor')).toHaveAttribute('max','2');
 const next=page.locator('#next');await expect(next).toBeVisible();await expect(next).toBeEnabled();await expect.poll(()=>next.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&(hit===el||el.contains(hit));})).toBe(true);
 await activate(page,next,touch);await expect(page.locator('#stage')).toHaveText('2');await expect(page.locator('#resultPanel')).toBeHidden();await expect(page.locator('#board .tile').first()).toBeEnabled();await expect(page.locator('#energyText')).toHaveText('0/10');expect(errors).toEqual([]);
});
test('Chainbound laboratory is reproducible on a variable grid and sticky combat layout fits',async({page},testInfo)=>{
 test.setTimeout(60000);const touch=Boolean(testInfo.project.use.hasTouch);
 const seed='browser-test',floor=17,c=R.config('laboratory',seed,floor),g=R.generate(c);await page.goto(url+'?mode=laboratory&seed='+seed+'&floor='+floor);
 await expect(page.locator('#board .tile')).toHaveCount(49);await expect(page.locator('#objectiveType')).toHaveText('OPTIONAL SIDE MISSION');
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(g.board);
 await page.locator('.map-toggle summary').click();await expect(page.locator('#mapArt svg')).toBeVisible();await page.locator('.map-toggle summary').click();
 await page.locator('#board').scrollIntoViewIfNeeded();
 expect(await page.evaluate(()=>{const a=document.querySelector('#arena').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth+1&&(innerWidth>800?a.right<=b.left:a.bottom>0&&a.top<innerHeight&&getComputedStyle(document.querySelector('.combat-dock')).position==='sticky');})).toBe(true);
 await cast(page,R.findMove(g.board,c.size),touch);
 const setup=page.locator('.setup');await expect(setup).not.toHaveAttribute('open','');
 await activate(page,setup.locator('summary'),touch);await expect(setup).toHaveAttribute('open','');
 await activate(page,page.locator('#restart'),touch);
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(g.board);
});
test('Chainbound daily seed and campaign lock are independent',async({page})=>{
 await page.goto(url);await expect(page.locator('#floor')).toHaveAttribute('max','1');
 await page.locator('.setup summary').click();await page.locator('#mode').selectOption('daily');await page.locator('#restart').click();
 const seed=await page.locator('#seed').inputValue();expect(seed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
 const board=await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)));
 await page.reload();await page.locator('.setup summary').click();await page.locator('#mode').selectOption('daily');await page.locator('#restart').click();
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(board);
});
test('Chainbound tour does not save v1 or v2 progress',async({page})=>{
 const c=R.config('laboratory','tour',17);await page.goto(url+'?tour=1&mode=laboratory&seed=tour&floor=17');await cast(page,R.findMove(R.generate(c).board,c.size));
 expect(await page.evaluate(()=>[localStorage.getItem('chainbound-progress-v1'),localStorage.getItem('chainbound-progress-v2')])).toEqual([null,null]);
});
function lightningPath(b,size){
 function dfs(path){if(path.length===6)return path;for(let i=0;i<b.length;i++)if(b[i]===4&&!path.includes(i)&&R.adjacent(path.at(-1),i,size)){const found=dfs([...path,i]);if(found)return found;}return null;}
 for(let i=0;i<b.length;i++)if(b[i]===4){const found=dfs([i]);if(found)return found;}return null;
}
function ultimateEncounter(){
 for(let i=0;i<1000;i++){const seed='art-test-'+i,c=R.config('laboratory',seed,1),g=R.generate(c),path=lightningPath(g.board,c.size);if(path)return {seed,path,board:g.board};}throw new Error('No deterministic lightning scenario found');
}
for(const hero of ['vanguard','mystic','architect'])test('Chainbound '+hero+' art, combat action and ultimate trigger',async({page})=>{
 test.setTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(e.message));const c=ultimateEncounter();
 await page.goto(url+'?mode=laboratory&floor=1&seed='+c.seed+'&hero='+hero);
 for(const [selector,kind] of [['#heroIcon .hero-idle','idle'],['#heroIcon .hero-action','action'],['#ultimateImage','ultimate']]){
  const img=page.locator(selector);await expect(img).toHaveAttribute('src','visuals/'+hero+'-'+kind+'.webp');await imageReady(img);
 }
 expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(c.board);
 await cast(page,c.path);await expect(page.locator('#heroIcon')).toHaveAttribute('data-casts','1');
 await expect(page.locator('#ultimate')).toBeEnabled();await page.locator('#ultimate').click();await expect(page.locator('#ultimateArt')).toHaveAttribute('data-releases','1');await expect(page.locator('#ultimateTitle')).not.toBeEmpty();await expect(page.locator('#energyText')).toHaveText('0/10');
 expect(errors).toEqual([]);
});
for(const [i,w] of R.worlds.entries())test('Chainbound painted '+w.name+' monster and distinct guardian',async({page})=>{
 test.setTimeout(45000);for(const boss of [false,true]){
  const floor=i*12+(boss?12:1),seed='region-art';await page.goto(url+'?mode=laboratory&floor='+floor+'&seed='+seed);
  const bg=page.locator('#landscape .arena-image'),beast=page.locator('#enemyIcon .beast-sprite');
  await expect(bg).toHaveAttribute('src','visuals/'+w.name.toLowerCase()+'-arena.webp');await imageReady(bg);
  await expect(beast).toHaveAttribute('src','visuals/'+w.name.toLowerCase()+(boss?'-boss':'-enemy')+'.webp');await imageReady(beast);
  await expect(page.locator('#enemyName')).toHaveText(boss?w.guardian:w.enemy);
  const g=R.generate(R.config('laboratory',seed,floor));expect(await page.locator('#board .tile').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.element)))).toEqual(g.board);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
});
