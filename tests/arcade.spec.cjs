const {test,expect}=require('@playwright/test');
const games=require('../games.json'), media=require('../showcases.json');
test('catalog, themes, layouts and favorites',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await expect(page.locator('#games article')).toHaveCount(games.length);
  await page.locator('#theme').selectOption('cyber');await expect(page.locator('html')).toHaveAttribute('data-theme','cyber');
  await page.locator('#search').fill('Paradox');await expect(page.locator('#games article')).toHaveCount(1);
  await page.locator('#search').fill('');await expect(page.locator('#games article')).toHaveCount(games.length);
  await page.locator('button[data-layout="library"]').click();await page.locator('#games .favorite').first().click();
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

test('all eight themes persist across arcade and showcase; current screenshots and videos are linked',async({page})=>{
 await page.goto('/');await expect(page.locator('#games article')).toHaveCount(6);
 const themes=['obsidian','cyber','steam','future','retro','aether','cosmic','monolith'];
 await expect(page.locator('#theme option')).toHaveCount(themes.length);
 for(const theme of themes){await page.locator('#theme').selectOption(theme);await expect(page.locator('html')).toHaveAttribute('data-theme',theme);}
 await page.locator('#theme').selectOption('steam');
 await expect(page.locator('#games [aria-label^="Watch demo:"]')).toHaveCount(6);
 await expect(page.locator('#games .cover img').first()).toHaveAttribute('src',/demos\/posters\/.*\.jpg\?rev=/);
 await page.locator('#games [aria-label="Watch demo: Spinfinity"]').click();
 await expect(page.locator('#videoDialog')).toBeVisible();
 await expect(page.locator('#video')).toHaveAttribute('poster',/spinfinity\.jpg\?rev=/);
 await expect(page.locator('#video')).toHaveAttribute('src',/spinfinity\.mp4\?rev=/);
 await page.locator('#closeVideo').click();
 await page.goto('/showcase.html');await expect(page.locator('#theme')).toHaveValue('steam');
 await page.locator('#theme').selectOption('future');
 await page.goto('/');await expect(page.locator('#theme')).toHaveValue('future');
});

test('illustrated lobby worlds, player-safe source navigation, and theme audio routing',async({page,request})=>{
 const ids=['retro','cyber','steam','future','aether','cosmic','obsidian','monolith'];
 await page.addInitScript(()=>{window.musicEvents=[];window.Audio=class{constructor(src){this.src=src;this.paused=true;window.musicEvents.push(['new',src]);}play(){this.paused=false;window.musicEvents.push(['play',this.src]);return Promise.resolve();}pause(){this.paused=true;window.musicEvents.push(['pause',this.src]);}}});
 await page.goto('/');await expect(page.locator('#games article')).toHaveCount(6);
 await expect(page.locator('html')).toHaveAttribute('data-lobby-layout','cabinet');await expect(page.locator('#theme')).toHaveValue('retro');
 await expect(page.locator('.nav .developer-only')).toBeHidden();
 await page.locator('#sound').click();await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
 for(const id of ids){
  await page.locator('#theme').selectOption(id);await expect(page.locator('html')).toHaveAttribute('data-theme',id);
  await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body,getComputedStyle(document.body,'::before').position==='fixed'?'::before':null).backgroundImage)).toContain('worlds/'+id+'.webp');
  expect((await request.get('/assets/worlds/'+id+'.webp')).ok()).toBe(true);
  expect((await request.get('/assets/music/'+id+'.mp3')).ok()).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.musicEvents.filter(x=>x[0]==='play').at(-1)?.[1])).toBe('assets/music/'+id+'.mp3');
 }
 await page.locator('#sound').click();await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
 expect(await page.evaluate(()=>window.musicEvents.at(-1)[0])).toBe('pause');
 await page.locator('button[data-mode="developer"]').click();await expect(page.locator('.nav .developer-only')).toBeVisible();
 await page.locator('button[data-mode="player"]').click();await expect(page.locator('.nav .developer-only')).toBeHidden();
});

test('illustrated backgrounds cover both pages without repeating in any theme',async({page})=>{
 const ids=['retro','cyber','steam','future','aether','cosmic','obsidian','monolith'];
 for(const route of ['/','/showcase.html']){
  await page.goto(route);
  await expect(page.locator('#theme option')).toHaveCount(ids.length);
  for(const id of ids){
   await page.locator('#theme').selectOption(id);
   await expect(page.locator('html')).toHaveAttribute('data-theme',id);
   const styles=await page.locator('body').evaluate(body=>{
    const layer=getComputedStyle(body,'::before');
    const css=layer.position==='fixed'?layer:getComputedStyle(body);
    return {image:css.backgroundImage,sizes:css.backgroundSize.split(',').map(x=>x.trim()),repeats:css.backgroundRepeat.split(',').map(x=>x.trim())};
   });
   expect(styles.image,route+' / '+id+' art').toContain('worlds/'+id+'.webp');
   expect(styles.sizes.every(x=>x==='cover'),route+' / '+id+' sizes').toBe(true);
   expect(styles.repeats.every(x=>x==='no-repeat'),route+' / '+id+' repeat').toBe(true);
  }
 }
});

test('mobile scenes stay sharp as the library grows and the phone rotates',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page.locator('#games article')).toHaveCount(6);
 const scene=()=>page.evaluate(()=>{
  const art=getComputedStyle(document.body,'::before');
  return [art.position,parseFloat(art.height),art.pointerEvents];
 });
 expect(await scene()).toEqual(['fixed',390,'none']);
 await page.evaluate(()=>{document.body.style.minHeight='5000px';window.scrollTo(0,1800);});
 expect(await scene()).toEqual(['fixed',390,'none']);
 await page.setViewportSize({width:740,height:360});
 await expect.poll(scene).toEqual(['fixed',360,'none']);
});
