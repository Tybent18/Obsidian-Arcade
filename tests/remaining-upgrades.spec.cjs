const {test,expect}=require('@playwright/test');

test('Hive Protocol living colonies: settings, layers, directives and abilities',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/hive-protocol/index.html');await expect(page.locator('#stats .colony')).toHaveCount(2);
 await page.locator('#pause').click();await expect(page.locator('#status')).toContainText('PAUSED');
 await page.locator('#underground').click();await expect(page.locator('#status')).toContainText('Underground');
 await page.locator('#menuToggle').click();
 await page.locator('[data-mode="expand"]').click();await expect(page.locator('#description')).toContainText('satellite');
 await expect(page.locator('[data-mode="expand"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('#menuClose').click();
 for(const s of ['survival','civilization','conquest','ecosystem','sandbox','campaign','classic']){
  await page.locator('#menuToggle').click();await page.locator('#scenario').selectOption(s);await page.locator('#species').selectOption('termite');await page.locator('#biome').selectOption('forest');await page.locator('#reset').click();
  await expect(page.locator('#stats')).toContainText('Termite');await expect(page.locator('#stats .colony')).toHaveCount(s==='conquest'?3:2);
  if(s==='campaign')await expect(page.locator('#objective')).toContainText('Campaign 1/5');
 }
 await page.locator('#menuToggle').click();await page.locator('#ability').click();await expect(page.locator('#ability')).toContainText('ACTIVE');await page.locator('#menuClose').click();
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

test('Hive illustrated habitat decodes every atlas and supports inspection and camera controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/hive-protocol/index.html');
 const world=page.locator('#world');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await expect.poll(async()=>+(await world.getAttribute('data-rendered-sprites'))).toBeGreaterThan(0);
 expect(await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  for(const kind of ['ant','bee','termite','wasp'])for(const role of ['queen','worker','scout','guard','builder','medic']){
   ctx.clearRect(0,0,128,128);if(!HiveArt.sprite(ctx,kind,role,64,64,128))return false;
   const pixels=ctx.getImageData(0,0,128,128).data;let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>180)visible++;if(visible<500)return false;
  }
  return true;
 })).toBe(true);
 await page.locator('#pause').click();
 await page.locator('#underground').click();
 await expect.poll(async()=>+(await world.getAttribute('data-chambers'))).toBeGreaterThanOrEqual(4);
 await page.locator('#zoomIn').click();await expect(page.locator('#zoomValue')).toHaveText('1.4×');
 await page.locator('#resetView').click();await expect(page.locator('#zoomValue')).toHaveText('1×');
 const box=await world.boundingBox();
 const fitScale=Math.min(box.width/480,box.height/360);
 await world.click({position:{x:box.width/2,y:box.height/2-90*fitScale}});
 await expect(page.locator('#inspectTitle')).not.toHaveText('Meet your colony');
 await page.locator('#surface').click();await expect(world).toHaveAttribute('data-chambers','0');
 for(const [kind,biome] of [['bee','forest'],['termite','desert'],['wasp','marsh']]){
  await page.locator('#menuToggle').click();await page.locator('#species').selectOption(kind);await page.locator('#biome').selectOption(biome);await page.locator('#reset').click();
  await expect(world).toHaveAttribute('data-art-status','4/4');await expect.poll(async()=>+(await world.getAttribute('data-rendered-sprites'))).toBeGreaterThan(0);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
 expect(errors).toEqual([]);
});


test('Hive immersive viewport: menu pause, fitted and filled map, panning, and rotation',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto('/games/hive-protocol/index.html');
 const world=page.locator('#world'),menu=page.locator('#gameMenu');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await expect(menu).toBeHidden();await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded','false');
 const fits=()=>page.evaluate(()=>{const c=document.querySelector('#world').getBoundingClientRect(),g=document.querySelector('#game').getBoundingClientRect();return c.width>=innerWidth-2&&c.height>innerHeight*.59&&g.height>=innerHeight-3&&document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth+2;});
 expect(await fits()).toBe(true);
 await page.locator('#menuToggle').click();await expect(menu).toBeVisible();await expect(page.locator('#status')).toContainText('PAUSED');
 const stopped=await page.locator('#status').textContent();await page.waitForTimeout(1100);await expect(page.locator('#status')).toHaveText(stopped);
 await page.locator('[data-mode="gather"]').click();await page.locator('#menuResume').click();await expect(menu).toBeHidden();await expect(page.locator('#hudDirective')).toHaveText('Gather');await expect(page.locator('#status')).toContainText('ACTIVE');
 await page.locator('#pause').click();await page.locator('#menuToggle').click();await page.keyboard.press('Escape');await expect(menu).toBeHidden();await expect(page.locator('#pause')).toHaveText('Resume');await expect(page.locator('#status')).toContainText('PAUSED');
 await page.locator('#fillView').click();await expect(world).toHaveAttribute('data-view','fill');await expect(page.locator('#fillView')).toHaveAttribute('aria-pressed','true');
 const start=+(await world.getAttribute('data-camera-x')),b=await world.boundingBox();
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2-65,b.y+b.height/2,{steps:5});await page.mouse.up();
 await expect.poll(async()=>+(await world.getAttribute('data-camera-x'))).toBeGreaterThan(start+1);
 await page.locator('#resetView').click();await expect(world).toHaveAttribute('data-view','fit');await expect(page.locator('#zoomValue')).toHaveText('1×');
 await page.setViewportSize({width:844,height:390});await expect.poll(fits).toBe(true);await expect(world).toHaveAttribute('data-view','fit');
 await expect(page.locator('#fullscreen')).toBeVisible();await expect(page.locator('#menuToggle')).toBeVisible();expect(errors).toEqual([]);
});

// Fullscreen previously appeared to work while leaving the fitted map letterboxed.
// Verify actual canvas bounds and rendered world coverage, not just the button label.
async function immersiveCoverage(world){
 return world.evaluate(canvas=>{
  const c=canvas.getBoundingClientRect(),g=canvas.closest('#game').getBoundingClientRect();
  const scale=Math.min(canvas.width/480,canvas.height/360)*Number(canvas.dataset.cameraZoom);
  return Math.abs(c.left-g.left)<2&&Math.abs(c.top-g.top)<2&&Math.abs(c.width-g.width)<2&&Math.abs(c.height-g.height)<2&&
   scale*480>=canvas.width-2&&scale*360>=canvas.height-2&&canvas.dataset.view==='fill';
 });
}

test('Hive fullscreen actually covers the viewport and restores prior camera on exit',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/hive-protocol/index.html');
 const world=page.locator('#world'),game=page.locator('#game');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await page.locator('#pause').click();await page.locator('#zoomIn').click();await expect(page.locator('#zoomValue')).toHaveText('1.4×');
 await page.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode',/^(native|viewport)$/);
 await expect.poll(()=>immersiveCoverage(world),{timeout:15000}).toBe(true);
 await expect(page.locator('#fullscreenLabel')).toHaveText('Exit full screen');
 await page.locator('#menuToggle').click();await expect(page.locator('#gameMenu')).toBeVisible();await page.locator('#menuClose').click();
 await page.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode','normal',{timeout:15000});
 await expect(world).toHaveAttribute('data-view','manual');await expect(page.locator('#zoomValue')).toHaveText('1.4×');await expect(page.locator('#pause')).toHaveText('Resume');
 expect(errors).toEqual([]);
});

test('Hive embedded preview fills its own viewport even when native fullscreen is unavailable',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.evaluate(()=>{const frame=document.createElement('iframe');frame.id='hivePreview';frame.src='/games/hive-protocol/index.html';frame.setAttribute('sandbox','allow-scripts allow-same-origin');frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999';document.body.appendChild(frame);});
 const preview=page.frameLocator('#hivePreview'),world=preview.locator('#world'),game=preview.locator('#game');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await preview.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode','viewport');
 await expect.poll(()=>immersiveCoverage(world)).toBe(true);
 expect(await world.evaluate(()=>!document.fullscreenElement&&!document.webkitFullscreenElement)).toBe(true);
 await page.setViewportSize({width:844,height:390});
 await expect.poll(()=>immersiveCoverage(world)).toBe(true);
 await preview.locator('#underground').click();await expect(preview.locator('#status')).toContainText('Underground');
 await preview.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode','normal');await expect(world).toHaveAttribute('data-view','fit');
 await preview.locator('#fullscreen').click();await expect.poll(()=>immersiveCoverage(world)).toBe(true);
 await preview.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode','normal');
 expect(errors).toEqual([]);
});

test('Hive rejected native fullscreen keeps the expanded interactive viewport',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('Fullscreen not permitted'))});Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:true});});
 await page.goto('/games/hive-protocol/index.html');const world=page.locator('#world');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await page.locator('#fullscreen').click();await expect(page.locator('#game')).toHaveAttribute('data-fullscreen-mode','viewport');
 await expect.poll(()=>immersiveCoverage(world)).toBe(true);
 await expect(page.locator('#fullscreenNotice')).toContainText('expanded viewport remains active');
 await page.locator('#fullscreen').click();await expect(page.locator('#game')).toHaveAttribute('data-fullscreen-mode','normal');expect(errors).toEqual([]);
});
