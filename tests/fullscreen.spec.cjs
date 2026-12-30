const {test,expect}=require('@playwright/test');
// Large illustrated scenes can take longer to load under constrained CI workers.
test.describe.configure({timeout:60000});
const menuGames=[
 ['chainbound','#game','#board','#arena'],
 ['numeria','#game','#hand','#arena'],
 ['paradox','#paradox','#board','.control-row'],
 ['spinfinity','#game','#setupFields','.match-comparison'],
 ['evolutia','#game','.overview','#tabs']
];
const width=locator=>locator.evaluate(el=>el.getBoundingClientRect().width);
const noHorizontalOverflow=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
const snapshot=page=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.includes('history'))));
async function blockFullscreen(page){
 await page.addInitScript(()=>{
  for(const k of ['requestFullscreen','webkitRequestFullscreen'])Object.defineProperty(Element.prototype,k,{configurable:true,value:()=>Promise.reject(new Error('Fullscreen denied'))});
 });
}
for(const [slug,root,play,secondary] of menuGames){
 test(slug+' fullscreen reflows the playable menu and exits without changing progress',async({page,isMobile})=>{
  if(!isMobile)await page.setViewportSize({width:1920,height:1080});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await blockFullscreen(page);
  await page.goto('/games/'+slug+'/index.html');
  const game=page.locator(root),button=page.locator('.arcade-nav .arcade-fullscreen');
  await expect(button).toHaveAttribute('aria-pressed','false');const original=await width(game),before=await snapshot(page);
  await button.click();await expect(button).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('body')).toHaveAttribute('data-arcade-expanded','true');
  await expect.poll(()=>game.evaluate(el=>el.getBoundingClientRect().width/innerWidth)).toBeGreaterThan(.94);
  if(!isMobile)expect(await width(game)).toBeGreaterThan(original*1.25);
  await expect(page.locator(play)).toBeVisible();await expect(page.locator(secondary)).toBeVisible();
  await expect.poll(()=>noHorizontalOverflow(page)).toBe(true);
  if(!isMobile&&slug==='chainbound'){
   // The entire square board and chain/ultimate controls must fit in a typical
   // monitor and laptop viewport, not simply fill the width and spill below.
   const fits=()=>page.evaluate(()=>{const ids=['board','commit','ultimate'],bounds=ids.map(id=>document.getElementById(id).getBoundingClientRect());return Math.abs(bounds[0].width-bounds[0].height)<2&&bounds.every(r=>r.top>=0&&r.bottom<=innerHeight+2);});
   const sharp=()=>page.locator('#battleFX').evaluate(c=>{
    const {width,height}=c.getBoundingClientRect();
    const scale=Math.min(devicePixelRatio,Math.sqrt(4194304/(width*height)),4096/Math.max(width,height));
    return width>0&&Math.abs(c.width-width*scale)<1.1&&Math.abs(c.height-height*scale)<1.1;
   });
   await expect.poll(fits).toBe(true);await expect.poll(sharp).toBe(true);
   await page.setViewportSize({width:1366,height:768});await expect.poll(fits).toBe(true);await expect.poll(sharp).toBe(true);
  }
  if(isMobile){await page.setViewportSize({width:844,height:390});await expect.poll(()=>noHorizontalOverflow(page)).toBe(true);}
  await button.click();await expect(button).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('body')).toHaveAttribute('data-arcade-expanded','false');
  expect(await snapshot(page)).toEqual(before);expect(errors).toEqual([]);
 });
}
test('Spinfinity setup fullscreen remains usable when entering a battle',async({page,isMobile})=>{
 if(!isMobile)await page.setViewportSize({width:1920,height:1080});
 await blockFullscreen(page);await page.goto('/games/spinfinity/index.html?mode=training');
 await page.locator('.arcade-nav .arcade-fullscreen').click();
 await page.locator('#enterBattle').click();
 await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed','true');
 const arena=page.locator('#arena');await expect(arena).toBeVisible();
 expect(await arena.evaluate(c=>{const r=c.getBoundingClientRect();return Math.abs(r.width-r.height)<2;})).toBe(true);
 await expect.poll(()=>arena.evaluate(c=>{
  const target=Math.max(900,Math.min(2048,c.getBoundingClientRect().width*devicePixelRatio));
  return Math.abs(c.width-target)<1.1&&c.width===c.height;
 })).toBe(true);
 await page.locator('#launch').click();
 await expect(page.locator('#launch')).toBeDisabled();
 await page.locator('#fullscreen').click();await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('#battleExitArcade')).toBeVisible();await expect.poll(()=>noHorizontalOverflow(page)).toBe(true);
});
test('native fullscreen enters and exits without reloading Numeria',async({page,browserName,isMobile})=>{
 await page.goto('/games/numeria/index.html');
 await page.locator('#hand button').nth(0).click();const selected=page.locator('#hand button.selected');await expect(selected).toHaveCount(1);
 const button=page.locator('.arcade-nav .arcade-fullscreen');await button.click();await expect(button).toHaveAttribute('aria-pressed','true');
 if(browserName==='chromium'&&!isMobile)expect(await page.evaluate(()=>!!document.fullscreenElement)).toBe(true);
 await expect(selected).toHaveCount(1);await button.click();await expect(button).toHaveAttribute('aria-pressed','false');await expect(selected).toHaveCount(1);
});
test('Hive device fullscreen from actual live tour keeps camera and paused colony',async({page,browserName,isMobile})=>{
 await page.goto('/showcase.html');const frame=page.locator('#tourFrame');
 await expect(page.frameLocator('#tourFrame').locator('#games article')).toHaveCount(6);
 await frame.evaluate(f=>{f.src='games/hive-protocol/index.html?tour=1';});
 const preview=page.frameLocator('#tourFrame'),game=preview.locator('#game'),world=preview.locator('#world'),button=preview.locator('.hive-world-actions .arcade-fullscreen');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await preview.locator('#pause').click();await preview.locator('#resetView').click();await preview.locator('#zoomIn').click();
 await button.click();
 if(browserName==='chromium'&&!isMobile)await expect(game).toHaveAttribute('data-fullscreen-mode','native');
 else await expect.poll(async()=>await game.getAttribute('data-fullscreen-mode')==='native'||await preview.locator('#fullscreenNotice').isVisible()).toBe(true);
 if(await game.getAttribute('data-fullscreen-mode')==='native'){
  await expect(button).toHaveAttribute('aria-pressed','true');await button.click();await expect(game).toHaveAttribute('data-fullscreen-mode','viewport');
 }else{await expect(preview.locator('#fullscreenNotice')).toBeVisible();await expect(preview.locator('#fullscreenStandalone')).toBeVisible();}
 await expect(world).toHaveAttribute('data-view','manual');await expect(preview.locator('#zoomValue')).toHaveText('1.4×');await expect(preview.locator('#pause')).toHaveText('Resume');
 await expect.poll(()=>world.evaluate(c=>{
  const target=Math.max(960,Math.min(2560,c.getBoundingClientRect().width*devicePixelRatio));
  return Math.abs(c.width-target)<4.1&&c.width*3===c.height*4;
 })).toBe(true);
});
test('Evolutia terrain does not select or drag on double clicks and movement still works',async({page,isMobile,browserName})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/evolutia/index.html');await page.locator('#worldTab').click();
 const stage=page.locator('#worldStage'),player=page.locator('#worldPlayer');
 await expect(stage).toBeVisible();await expect(page.locator('#worldTerrain .ground-tiles img').first()).toBeAttached();
 await expect.poll(()=>stage.evaluate(e=>{const style=getComputedStyle(e);return style.getPropertyValue('user-select')||style.getPropertyValue('-webkit-user-select');})).toBe('none');
 const image=page.locator('#worldTerrain .ground-tiles img').first();
 expect(await image.evaluate(e=>e.dispatchEvent(new Event('dragstart',{bubbles:true,cancelable:true})))).toBe(false);
 const r=await stage.boundingBox(),pos=()=>player.evaluate(e=>e.style.left+':'+e.style.top);
 for(const [x,y] of [[.42,.69],[.62,.58],[.35,.45]]){
  await page.mouse.dblclick(r.x+r.width*x,r.y+r.height*y);expect(await page.evaluate(()=>getSelection().isCollapsed)).toBe(true);
 }
 const before=await pos();
 if(isMobile)await page.touchscreen.tap(r.x+r.width*.75,r.y+r.height*.48);
 else {await page.keyboard.down('ArrowLeft');try{await expect.poll(pos).not.toBe(before);}finally{await page.keyboard.up('ArrowLeft');}}
 if(isMobile)await expect.poll(pos).not.toBe(before);
 await page.locator('#worldHud .arcade-fullscreen').click();
 if(browserName==='chromium'&&!isMobile)await expect.poll(()=>stage.evaluate(()=>!!document.fullscreenElement)).toBe(true);
 if(await stage.evaluate(()=>!!document.fullscreenElement))await page.locator('#worldHud .arcade-fullscreen').click();
 await expect.poll(()=>stage.evaluate(()=>!document.fullscreenElement)).toBe(true);
 await expect(stage).toBeVisible();expect(errors).toEqual([]);
});
