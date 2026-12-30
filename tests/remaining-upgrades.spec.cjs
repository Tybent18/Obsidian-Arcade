const {test,expect}=require('@playwright/test');

test('Hive Protocol living colonies: settings, layers, directives and abilities',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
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
 await page.goto('/games/numeria/index.html');await page.locator('#menuToggle').click();await page.locator('#mode').selectOption('practice');await page.locator('#startTrial').click();
 for(let i=0;i<10;i++){
  await page.locator('#hint').click();const txt=await page.locator('#hintText').textContent(),m=txt.match(/rune (\d) \(\d+\) (.) rune (\d) \(\d+\)/);
  expect(m,txt).not.toBeNull();
  await page.locator('#hand button').nth(+m[1]-1).click();await page.locator('#hand button').nth(+m[3]-1).click();
  await page.locator('#operators').getByRole('button',{name:m[2],exact:true}).click();
  await expect(page.locator('#preview')).toContainText('EXACT RESONANCE');await page.locator('#cast').click();
 }
 await expect(page.locator('#intent')).toContainText('TRIAL COMPLETE');await expect(page.locator('#streak')).toContainText('Exact resonances: 10');
 await page.locator('#menuToggle').click();await page.locator('#mode').selectOption('campaign');await page.locator('#startTrial').click();await page.locator('#reroll').click();await expect(page.locator('#reroll')).toContainText('(2)');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});

test('Numeria boots when JavaScript precedes the separately pasted HTML',async({page})=>{
 test.setTimeout(60000);const fs=require('node:fs'),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const bundle=['games/numeria/rules.js','games/numeria/progress.js','games/numeria/script.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
 const html=fs.readFileSync('games/numeria/index.html','utf8').split('<body>')[1].split('<script src=')[0];
 const css=fs.readFileSync('games/numeria/style.css','utf8');
 // Editor-like conditions: code in head, a CommonJS shim, HTML appended later, and opaque-origin storage.
 await page.goto('about:blank');await page.setContent('<!doctype html><html><head><style>'+css+'</style><script>window.module={exports:{}};'+bundle+'</script></head><body></body></html>');
 await page.evaluate(markup=>document.body.insertAdjacentHTML('beforeend',markup),html);
 await expect(page.locator('#game')).toHaveAttribute('data-numeria-ready','true');await expect(page.locator('#startupStatus')).toBeHidden();await expect(page.locator('.quickstart')).toBeVisible();
 await expect(page.locator('#hand button')).toHaveCount(6);await page.locator('#menuToggle').click();await expect(page.locator('#settings')).toBeVisible();
 await page.locator('#mode').selectOption('practice');await page.locator('#startTrial').click();await expect(page.locator('#intent')).toContainText('no retaliation');await page.locator('#hand button').nth(0).click();await page.locator('#hand button').nth(1).click();await expect(page.locator('#cast')).toBeEnabled();await page.locator('#cast').click();await expect(page.locator('#score')).not.toHaveText('0');expect(errors).toEqual([]);
});

test('Numeria illustrated classes, 100 levels, checkpoint reward, hints and equipment',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/games/numeria/index.html');
 await expect(page.locator('#heroArt')).toHaveAttribute('data-tile','0');await expect(page.locator('#enemyIcon')).toHaveAttribute('data-tile','4');
 const art=await page.evaluate(async()=>{const url=getComputedStyle(document.querySelector('#heroArt')).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)[1];const img=new Image();img.src=url;await img.decode();return img.naturalWidth===img.naturalHeight&&img.naturalWidth>=400;});expect(art).toBe(true);
 await page.locator('#menuToggle').click();await expect(page.locator('#stageSelect option')).toHaveCount(100);await expect(page.locator('#stageSelect option').nth(1)).toHaveJSProperty('disabled',true);await page.locator('#heroSelect').selectOption('geometer');await page.locator('#colorSelect').selectOption('moon');await page.locator('#difficulty').selectOption('easy');await page.locator('#startTrial').click();await expect(page.locator('#heroArt')).toHaveAttribute('data-tile','1');await expect(page.locator('#game')).toHaveAttribute('data-color','moon');
 for(let n=0;n<8;n++){if(await page.locator('#reward').isVisible())break;
  const sol=await page.evaluate(()=>{const R=NumeriaRules,h=[...document.querySelectorAll('#hand button')].map(b=>R.rat(Number(b.textContent))),t=R.rat(Number(document.querySelector('#target').textContent));return R.solve(h,R.kingdoms[0],t,false);});
  expect(sol).not.toBeNull();for(const i of sol.picks)await page.locator('#hand button').nth(i).click();await page.locator('#operators').getByRole('button',{name:sol.ops[0],exact:true}).click();await page.locator('#cast').click();
 }
 await expect(page.locator('#reward')).toBeVisible();await expect(page.locator('#credits')).toHaveText('28');await page.locator('[data-blessing="force"]').click();await expect(page.locator('#stage')).toHaveText('2/100');
 for(let i=0;i<3;i++)await page.locator('#hint').click();await expect(page.locator('#hint')).toContainText('Focus hint');await page.reload();await expect(page.locator('#stage')).toHaveText('2/100');await expect(page.locator('#hint')).toContainText('Focus hint');await page.locator('#hint').click();await expect(page.locator('#hint')).toBeDisabled();
 await page.locator('#profilePanel summary').click();await page.getByLabel('Equip staff').selectOption('1');await expect(page.locator('#credits')).toHaveText('10');await expect(page.locator('#shopStatus')).toContainText('Prime staff');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});

test('Numeria daily rotation, advanced Academy equations and seven playable modes',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/games/numeria/index.html');
 await page.locator('#menuToggle').click();await expect(page.locator('#mode option')).toHaveCount(7);await page.locator('#mode').selectOption('practice');await page.locator('#topicSelect').selectOption('8');await page.locator('#startTrial').click();await expect(page.locator('#operators [data-op="x×"]')).toBeVisible();
 await page.locator('#hint').click();await expect(page.locator('#hintText')).toContainText('Hint:');await expect(page.locator('#intent')).toContainText('no retaliation');
 await page.locator('#menuToggle').click();await page.locator('#mode').selectOption('sandbox');await page.locator('#topicSelect').selectOption('9');await page.locator('#startTrial').click();await expect(page.locator('#chainToggle')).toBeChecked();await expect(page.locator('#secondOperators')).toBeVisible();
 const sol=await page.evaluate(()=>{const R=NumeriaRules,parse=s=>{const a=s.split('/').map(Number);return R.rat(a[0],a[1]||1);};return R.solve([...document.querySelectorAll('#hand button')].map(b=>parse(b.textContent)),R.kingdoms[9],parse(document.querySelector('#target').textContent),true);});
 expect(sol).not.toBeNull();for(const i of sol.picks)await page.locator('#hand button').nth(i).click();await page.locator('#operators').getByRole('button',{name:sol.ops[0],exact:true}).click();await page.locator('#secondOperators').getByRole('button',{name:sol.ops[1],exact:true}).click();await expect(page.locator('#preview')).toContainText('EXACT RESONANCE');await page.locator('#cast').click();await expect(page.locator('#hpText')).toContainText('100 / 100');
 await page.locator('#menuToggle').click();await page.locator('#mode').selectOption('daily');await expect(page.locator('#dailySelect option')).toHaveCount(3);await page.locator('#startTrial').click();const original=await page.locator('#hand').innerText();await page.locator('#restart').click();expect(await page.locator('#hand').innerText()).toBe(original);
 for(const [mode,expected] of [['bossrush','1/10'],['endless','1'],['survival','1']]){await page.locator('#menuToggle').click();await page.locator('#mode').selectOption(mode);await page.locator('#startTrial').click();await expect(page.locator('#stage')).toHaveText(expected);}
 await expect(page.locator('#reroll')).toContainText('(1)');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});

test('Paradox 1000 realities, limited hints, character, store, sentinel and daily rotation',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/paradox/index.html');await expect(page.locator('#select option')).toHaveCount(1000);await expect(page.locator('#levelMeta')).toContainText('Optimal shifts:');await expect(page.locator('.player .head')).toBeVisible();
 for(let i=0;i<2;i++){
  if(await page.locator('#next').isVisible())break;await page.locator('#hint').click();
  const txt=await page.locator('#status').textContent(),d=['UP','LEFT','DOWN','RIGHT'].findIndex(x=>txt.includes(x));expect(d,txt).toBeGreaterThanOrEqual(0);
  await page.locator('[data-dir="'+d+'"]').click();await page.waitForFunction(()=>!document.querySelector('button[data-dir="0"]').disabled||!document.querySelector('#next').hidden);
 }
 await expect(page.locator('#status')).toContainText('REALITY RESTORED');await expect(page.locator('#progress')).toContainText('1/1000');
 await page.reload();await expect(page.locator('#progress')).toContainText('1/1000');await expect(page.locator('#hintsLeft')).toHaveText('1');
 await page.locator('#hint').click();await expect(page.locator('#hintsLeft')).toHaveText('0');await page.locator('#restart').click();await expect(page.locator('#hintsLeft')).toHaveText('0');
 await page.locator('#hint').click();await expect(page.locator('#qtyCompass')).toHaveText('×0');await expect(page.locator('#hint')).toBeDisabled();
 await page.locator('#shopToggle').click();await page.locator('[data-buy="ward"]').click();await expect(page.locator('#qtyWard')).toHaveText('×3');
 await page.locator('#select').selectOption('9');await expect(page.locator('.anchor').first()).toBeVisible();await expect(page.locator('#bossPanel')).toBeVisible();await page.locator('[data-power="pulse"]').click();await expect(page.locator('#qtyPulse')).toHaveText('×0');await expect(page.locator('#bossNext')).toContainText('Stunned');
 await page.locator('#select').selectOption('10');await expect(page.locator('#paradox')).toHaveAttribute('data-theme','1');await expect(page.locator('#bossPanel')).toBeHidden();
 await page.locator('#select').selectOption('12');await expect(page.locator('.membrane').first()).toBeVisible();await page.locator('#select').selectOption('15');await expect(page.locator('.inverse').first()).toBeVisible();
 await page.locator('#select').selectOption('30');await expect(page.locator('.door').first()).toBeVisible();
 await page.locator('#select').selectOption('70');await expect(page.locator('.crumb').first()).toBeVisible();
 await page.locator('#select').selectOption('120');await expect(page.locator('.rotor').first()).toBeVisible();
 await page.locator('#select').selectOption('999');await expect(page.locator('#level')).toHaveText('1000/1000');await expect(page.locator('#paradox')).toHaveAttribute('data-theme','99');await expect(page.locator('#bossPanel')).toBeVisible();
 await page.locator('#mode').selectOption('seeded');await page.locator('#seed').fill('test-seed');await page.locator('#generate').click();const grid=await page.locator('#board').getAttribute('data-layout');await page.locator('#generate').click();expect(await page.locator('#board').getAttribute('data-layout')).toBe(grid);
 await page.locator('#mode').selectOption('daily');await expect(page.locator('#dailySelect option')).toHaveCount(3);const first=await page.locator('#board').getAttribute('data-layout');await page.locator('#dailySelect').selectOption('1');expect(await page.locator('#board').getAttribute('data-layout')).not.toBe(first);await page.locator('#dailySelect').selectOption('0');expect(await page.locator('#board').getAttribute('data-layout')).toBe(first);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(errors).toEqual([]);
});

test('Paradox traveler runs between tiles, stops, resizes and resets without affecting gravity',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:390,height:844});
 await page.goto('/games/paradox/index.html');
 const player=page.locator('.player');
 await expect(player).toHaveCount(1);await expect(player).not.toHaveClass(/running/);
 const start=await player.getAttribute('data-tile');
 const active=await page.evaluate(()=>{
  const p=document.querySelector('.player');window.__paradoxTraveler=p;
  const first=p.style.transform;
  document.querySelector('button[data-dir="2"]').click();
  return {same:p===document.querySelector('.player'),layer:p.parentElement.id,running:p.classList.contains('running'),travel:p.classList.contains('travelling'),moved:first!==p.style.transform,gait:getComputedStyle(p.querySelector('.front-leg')).animationName,bob:getComputedStyle(p.querySelector('.runner-body')).animationName,transition:getComputedStyle(p).transitionProperty};
 });
 expect(active).toEqual({same:true,layer:'board',running:true,travel:true,moved:true,gait:'runner-leg',bob:'runner-bob',transition:'transform'});
 await expect(page.locator('#undo')).toBeEnabled();await expect(player).not.toHaveClass(/running|travelling/);await expect(player).not.toHaveAttribute('data-tile',start);
 expect(await player.evaluate(p=>p===window.__paradoxTraveler)).toBe(true);
 const aligned=()=>player.evaluate(p=>{const cell=p.parentElement.querySelectorAll('.cell')[Number(p.dataset.tile)],a=p.getBoundingClientRect(),b=cell.getBoundingClientRect();return Math.abs(a.left-b.left)<2&&Math.abs(a.top-b.top)<2&&Math.abs(a.width-b.width)<2&&Math.abs(a.height-b.height)<2;});
 await expect.poll(aligned).toBe(true);
 await page.setViewportSize({width:844,height:390});await expect.poll(aligned).toBe(true);
 await page.locator('#undo').click();await expect(player).toHaveAttribute('data-tile',start);await expect(page.locator('#moves')).toHaveText('0');await expect.poll(aligned).toBe(true);
 await page.evaluate(()=>{document.querySelector('button[data-dir="2"]').click();document.querySelector('#restart').click();});
 await page.waitForTimeout(350);await expect(player).toHaveAttribute('data-tile',start);await expect(player).not.toHaveClass(/running|travelling/);await expect(page.locator('#moves')).toHaveText('0');
 await page.emulateMedia({reducedMotion:'reduce'});const reduced=await page.evaluate(()=>{document.querySelector('button[data-dir="2"]').click();const p=document.querySelector('.player');return {gait:getComputedStyle(p.querySelector('.front-leg')).animationName,transition:getComputedStyle(p).transitionProperty};});expect(reduced).toEqual({gait:'none',transition:'none'});
 await expect(page.locator('#undo')).toBeEnabled();expect(errors).toEqual([]);
});

test('Paradox Sentinel battle: Ward blocks attack and tenth-level clear pays once',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/paradox/index.html');await page.locator('#select').selectOption('9');
 const path=await page.evaluate(()=>{const p=ParadoxCatalog.level(9),l=ParadoxRules.parse(p.rows);return ParadoxRules.solve(l,ParadoxRules.start(l));});
 const before=+(await page.locator('#credits').textContent());
 await page.locator('[data-power="ward"]').click();await expect(page.locator('#qtyWard')).toHaveText('ARMED');
 for(let i=0;i<path.length;i++){
  await page.locator('[data-dir="'+path[i]+'"]').click();
  await page.waitForFunction(()=>!document.querySelector('button[data-dir="0"]').disabled||!document.querySelector('#next').hidden);
  if(i===2){await expect(page.locator('#status')).toContainText('Ward blocked');await expect(page.locator('#credits')).toHaveText(String(before));}
 }
 await expect(page.locator('#status')).toContainText('REALITY RESTORED');await expect(page.locator('#status')).toContainText('Sentinel bonus');await expect(page.locator('#credits')).toHaveText(String(before+20));
 await expect(page.locator('#bossNext')).toContainText('Defeated');await page.reload();await expect(page.locator('#credits')).toHaveText(String(before+20));await expect(page.locator('#progress')).toContainText('1/1000');expect(errors).toEqual([]);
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
 await page.locator('#resetView').click();await page.locator('#zoomIn').click();await expect(page.locator('#zoomValue')).toHaveText('1.4×');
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


// The world stage always occupies the viewport, and Fill must cover it with a stable 4:3 buffer.
async function coverage(world,mode='fill'){
 return world.evaluate((canvas,mode)=>{
  const c=canvas.getBoundingClientRect(),s=canvas.closest('#worldFrame').getBoundingClientRect(),g=canvas.closest('#game').getBoundingClientRect();
  const stage=Math.abs(s.left-g.left)<2&&Math.abs(s.top-g.top)<2&&Math.abs(s.width-g.width)<2&&Math.abs(s.height-g.height)<2&&g.width>=innerWidth-3&&g.height>=innerHeight-3;
  const geometry=mode==='fill'?c.left<=s.left+2&&c.top<=s.top+2&&c.right>=s.right-2&&c.bottom>=s.bottom-2:c.width<=s.width+2&&c.height<=s.height+2;
  return stage&&geometry&&canvas.width>=960&&canvas.width<=2560&&canvas.width*3===canvas.height*4&&Math.abs(c.width/c.height-4/3)<.01&&canvas.dataset.view===mode;
 },mode);
}
test('Hive immersive world: adaptive buffer, menu halts drawing, pan, fit and rotation',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto('/games/hive-protocol/index.html');
 const world=page.locator('#world'),menu=page.locator('#gameMenu');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await expect.poll(()=>coverage(world)).toBe(true);
 await expect(menu).toBeHidden();await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded','false');
 await page.locator('#menuToggle').click();await expect(menu).toBeVisible();await expect(page.locator('#status')).toContainText('PAUSED');
 const stopped=await page.locator('#status').textContent(),count=await world.getAttribute('data-render-count');
 await page.waitForTimeout(1100);await expect(page.locator('#status')).toHaveText(stopped);await expect(world).toHaveAttribute('data-render-count',count);
 await page.locator('[data-mode="gather"]').click();await page.locator('#menuResume').click();await expect(menu).toBeHidden();await expect(page.locator('#hudDirective')).toHaveText('Gather');await expect(page.locator('#status')).toContainText('ACTIVE');
 await expect.poll(async()=>+(await world.getAttribute('data-render-count'))).toBeGreaterThan(+count);
 await page.locator('#pause').click();await page.locator('#menuToggle').click();await page.keyboard.press('Escape');await expect(menu).toBeHidden();await expect(page.locator('#pause')).toHaveText('Resume');await expect(page.locator('#status')).toContainText('PAUSED');
 const start=+(await world.getAttribute('data-camera-x')),b=await page.locator('#worldFrame').boundingBox(),pausedCount=await world.getAttribute('data-render-count');
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2-65,b.y+b.height/2,{steps:5});await page.mouse.up();
 await expect.poll(async()=>+(await world.getAttribute('data-camera-x'))).toBeGreaterThan(start+1);
 await expect(world).toHaveAttribute('data-render-count',pausedCount);
 await page.locator('#resetView').click();await expect(world).toHaveAttribute('data-view','fit');await expect(page.locator('#zoomValue')).toHaveText('1×');await expect.poll(()=>coverage(world,'fit')).toBe(true);
 await page.setViewportSize({width:844,height:390});await expect.poll(()=>coverage(world,'fit')).toBe(true);
 await page.locator('#fillView').click();await expect.poll(()=>coverage(world)).toBe(true);
 await expect(page.locator('#menuToggle')).toBeVisible();expect(errors).toEqual([]);
});

test('Hive optional device fullscreen preserves framing with adaptive resolution',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/games/hive-protocol/index.html');
 const world=page.locator('#world'),game=page.locator('#game');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await page.locator('#pause').click();await page.locator('#resetView').click();await page.locator('#zoomIn').click();
 await page.locator('#menuToggle').click();await page.locator('#fullscreen').click();
 await expect(page.locator('#gameMenu')).toBeHidden();await expect(game).toHaveAttribute('data-fullscreen-mode',/^(native|viewport)$/);
 await expect(world).toHaveAttribute('data-view','manual');await expect(page.locator('#zoomValue')).toHaveText('1.4×');
 if(await game.getAttribute('data-fullscreen-mode')==='native'){
  await page.locator('#menuToggle').click();await page.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode','viewport',{timeout:15000});
 }
 await expect(world).toHaveAttribute('data-view','manual');await expect(page.locator('#zoomValue')).toHaveText('1.4×');await expect(page.locator('#pause')).toHaveText('Resume');
 await expect.poll(()=>world.evaluate(c=>{
  const target=Math.max(960,Math.min(2560,c.getBoundingClientRect().width*devicePixelRatio));
  return Math.abs(c.width-target)<4.1&&c.width*3===c.height*4;
 })).toBe(true);expect(errors).toEqual([]);
});

test('Hive embedded preview stays immersive when device fullscreen is denied',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('Fullscreen denied'))});});
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await page.evaluate(()=>{const frame=document.createElement('iframe');frame.id='hivePreview';frame.src='/games/hive-protocol/index.html';frame.setAttribute('sandbox','allow-scripts allow-same-origin');frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999';document.body.appendChild(frame);});
 const preview=page.frameLocator('#hivePreview'),world=preview.locator('#world'),game=preview.locator('#game');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await expect.poll(()=>coverage(world)).toBe(true);
 await preview.locator('#menuToggle').click();await preview.locator('#fullscreen').click();await expect(game).toHaveAttribute('data-fullscreen-mode','viewport');await expect(preview.locator('#fullscreenNotice')).toContainText('preview');await expect(preview.locator('#fullscreenStandalone')).toBeVisible();await expect(preview.locator('#fullscreenStandalone')).toHaveAttribute('href',/games\/hive-protocol\/index\.html$/);await preview.locator('#fullscreenDismiss').click();
 expect(await world.evaluate(()=>!document.fullscreenElement&&!document.webkitFullscreenElement)).toBe(true);
 await page.setViewportSize({width:844,height:390});await expect.poll(()=>coverage(world)).toBe(true);
 await preview.locator('#underground').click();await expect(preview.locator('#status')).toContainText('Underground');
 await preview.locator('#resetView').click();await expect.poll(()=>coverage(world,'fit')).toBe(true);
 expect(errors).toEqual([]);
});

test('Hive rejected native fullscreen keeps the immersive world intact',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('Fullscreen not permitted'))});Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:true});});
 await page.goto('/games/hive-protocol/index.html');const world=page.locator('#world');
 await expect(world).toHaveAttribute('data-art-status','4/4',{timeout:15000});
 await page.locator('#menuToggle').click();await page.locator('#fullscreen').click();await expect(page.locator('#game')).toHaveAttribute('data-fullscreen-mode','viewport');
 await expect.poll(()=>coverage(world)).toBe(true);await expect(page.locator('#fullscreenNotice')).toContainText('immersive viewport remains active');expect(errors).toEqual([]);
});
