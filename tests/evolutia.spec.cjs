const {test,expect}=require('@playwright/test');
const R=require('../games/evolutia/rules.js'),url='/games/evolutia/index.html';
async function tap(page,locator,touch){
 await expect(locator).toBeVisible();await expect(locator).toBeEnabled();
 const point=()=>locator.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&(hit===el||el.contains(hit))?{x,y}:null;});
 if(!await point())await locator.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
 let p;await expect.poll(async()=>Boolean(p=await point())).toBe(true);
 if(touch)await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);
}
async function menu(page,touch){await tap(page,page.locator('#worldMenuToggle'),touch);await expect(page.locator('#worldMenu')).toBeVisible();}
async function approach(page,id,touch){await menu(page,touch);await tap(page,page.locator('[data-target="'+id+'"]'),touch);await expect(page.locator('#worldMenu')).toBeHidden();}
async function facility(page,id,touch){await approach(page,id,touch);const open=page.locator('[data-world-action="open"]');await expect(open).toBeEnabled({timeout:24000});await tap(page,open,touch);await expect(page.locator('#worldFacility')).toBeVisible();}
async function play(page,s,a,touch){
 const c=R.challenge(s,a);await tap(page,page.locator('[data-activity="'+a+'"]'),touch);
 await expect(page.locator('#challenge')).toBeVisible();
 const answers=[];
 for(let i=0;i<3;i++){
  const r=c.rounds[i];
  if(c.kind==='memory'){await expect(page.locator('#memorySequence')).toBeVisible();await tap(page,page.locator('#memoryReady'),touch);for(const value of r.sequence)await tap(page,page.locator('[data-symbol="'+value+'"]'),touch);answers.push(r.sequence);}
  else{await tap(page,page.locator('[data-answer="'+r.answer+'"]'),touch);answers.push(r.answer);}
  await expect(page.locator('#challengeFeedback')).toContainText('successfully');await tap(page,page.locator('#nextRound'),touch);
 }
 R.complete(s,c,answers);await expect(page.locator('#challenge')).toBeHidden();await expect(page.locator('#status')).toContainText('Activity complete');
}
test('Evolutia noncombat foraging changes traits and form, with persistence and artwork',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await expect(page.locator('#formName')).toHaveText('Sprout');await expect.poll(()=>page.locator('#creatureArt').evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
 await expect(page.getByRole('button',{name:/strike|challenge wild|hunt/i})).toHaveCount(0);
 await tap(page,page.locator('#exploreTab'),touch);await expect(page.locator('#habitatList button')).toHaveCount(8);await expect(page.locator('[data-habitat="sky"]')).toBeDisabled();
 const s=R.fresh();for(let i=0;i<3;i++)await play(page,s,'forage',touch);
 await expect(page.locator('#formName')).toHaveText('Bloomcoat');await expect(page.locator('#creatureArt')).toHaveAttribute('src','visuals/creature-botanical.webp');
 await expect(page.locator('[data-activity="garden"]')).toBeEnabled();
 await page.reload();await expect(page.locator('#formName')).toHaveText('Bloomcoat');await expect(page.locator('#imprintCount')).toHaveText('9 / 24');expect(errors).toEqual([]);
});
test('Evolutia terrain and memory challenges open habitats, and sanctuary building works',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch);await page.goto(url);await tap(page,page.locator('#exploreTab'),touch);
 const s=R.fresh();await tap(page,page.locator('[data-habitat="forest"]'),touch);R.travel(s,'forest');
 await play(page,s,'climb',touch);await play(page,s,'climb',touch);await expect(page.locator('[data-habitat="dunes"]')).toBeEnabled();
 await play(page,s,'echo',touch);await tap(page,page.locator('#sanctuaryTab'),touch);await tap(page,page.locator('#build'),touch);await expect(page.locator('#shelterStatus')).toContainText('Level 1/3');
 await tap(page,page.locator('#genomeTab'),touch);await expect(page.locator('.trait-card')).toHaveCount(7);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('Evolutia timing starts, records a real attempt and tour does not persist',async({page},info)=>{
 const touch=Boolean(info.project.use.hasTouch);await page.goto(url+'?tour=1');await tap(page,page.locator('#exploreTab'),touch);
 await tap(page,page.locator('[data-activity="wind"]'),touch);
 for(let i=0;i<3;i++){await expect(page.locator('#windMarker')).toBeVisible();await tap(page,page.locator('#catchWind'),touch);await tap(page,page.locator('#nextRound'),touch);}
 await expect(page.locator('#challenge')).toBeHidden();await expect(page.locator('#status')).not.toBeEmpty();expect(await page.evaluate(()=>localStorage.getItem('evolutia-life-v2'))).toBeNull();
});
test('Evolutia mature companion welcomes a new generation and keeps the family tree',async({page},info)=>{
 const touch=Boolean(info.project.use.hasTouch),s=R.fresh('lineage','Aster');s.traits.aquatic=12;s.traits.aerial=12;s.shelter=1;s.discoveries=['meadow','forest','coast'];R.evolve(s);
 await page.addInitScript(({key,data})=>localStorage.setItem(key,JSON.stringify(data)),{key:R.SAVE_KEY,data:s});
 await page.goto(url);await expect(page.locator('#formName')).toContainText('Chimera');await expect(page.locator('#creatureArt')).toHaveAttribute('src','visuals/creature-adult-hybrid.webp');await expect.poll(()=>page.locator('#creatureArt').evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);await tap(page,page.locator('#lineageTab'),touch);await expect(page.locator('#offspring')).toBeEnabled();
 page.once('dialog',d=>d.accept('Iris'));await tap(page,page.locator('#offspring'),touch);
 await expect(page.locator('#generationNumber')).toHaveText('Generation 2');await expect(page.locator('#creatureName')).toHaveText('Iris');await expect(page.locator('#formName')).toHaveText('Sprout');await expect(page.locator('#ancestors')).toContainText('Aster');await expect(page.locator('#imprintCount')).toHaveText('0 / 8');
});


test('Evolutia roaming follows real target movement and modifies persistent habitat resources',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await tap(page,page.locator('#worldTab'),touch);await expect(page.locator('#worldStage')).toBeVisible();await expect(page.locator('#worldPlayerArt')).toHaveAttribute('src','visuals/sprite-origin.webp');await expect.poll(()=>page.locator('#worldPlayerArt').evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
 const initial=await page.locator('#worldPlayer').evaluate(el=>el.style.left+':'+el.style.top);
 await approach(page,'branches',touch);await expect(page.locator('[data-world-action="gather"]')).toBeEnabled({timeout:24000});
 expect(await page.locator('#worldPlayer').evaluate(el=>el.style.left+':'+el.style.top)).not.toBe(initial);
 await tap(page,page.locator('[data-world-action="gather"]'),touch);await expect(page.locator('#worldToast')).toContainText('Gathered 2 fallen materials');
 await expect(page.locator('[data-world-action="gather"]')).toBeDisabled();await expect(page.locator('#worldMetrics')).toContainText('Vegetation');await expect(page.locator('#worldVitals')).toContainText('Stamina');
 await page.reload();const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('evolutia-life-v2')));expect(save.materials).toBe(2);expect(save.traits.terrestrial).toBe(1);expect(save.ecosystem.habitats.meadow.used.branches).toBe(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(errors).toEqual([]);
});

test('Evolutia social wildlife, invitation and sanctuary furnishings survive a reload',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch);const s=R.fresh('field-test','Iris');s.shelter=1;s.materials=10;
 const a=s.ecosystem.habitats.meadow.animals[0];a.trust=4;a.observed=true;
 await page.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data));},{key:R.SAVE_KEY,data:s});
 await page.goto(url);await tap(page,page.locator('#worldTab'),touch);await approach(page,a.id,touch);
 await expect(page.locator('[data-world-action="invite"]')).toBeEnabled({timeout:24000});await tap(page,page.locator('[data-world-action="invite"]'),touch);await expect(page.locator('#status')).toContainText('sanctuary visitor');
 await menu(page,touch);await tap(page,page.locator('#worldHome'),touch);await tap(page,page.locator('#homeCustom summary'),touch);await expect(page.locator('#visitorList')).toContainText(a.name);
 await tap(page,page.locator('[data-buy-furnishing="garden"]'),touch);await expect(page.locator('#homeSummary')).toHaveText('1 / 6 placed');
 await tap(page,page.locator('[data-slot="2"]'),touch);await expect(page.locator('[data-slot="2"]')).toContainText('Bloom garden');
 await page.reload();await tap(page,page.locator('#homeCustom summary'),touch);await expect(page.locator('[data-slot="2"]')).toContainText('Bloom garden');await expect(page.locator('#visitorList')).toContainText(a.name);
});
test('Evolutia rare wildlife appears only in its conditions and enters the guide after observation',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),s=R.fresh('rare-field');s.ecosystem.habitats.meadow.flora=90;
 await page.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data));},{key:R.SAVE_KEY,data:s});
 await page.goto(url);await tap(page,page.locator('#worldTab'),touch);await approach(page,'bloomhart',touch);await expect(page.locator('[data-world-action="rare"]')).toBeEnabled({timeout:24000});await tap(page,page.locator('[data-world-action="rare"]'),touch);
 await expect(page.locator('#status')).toContainText('Rare discovery: Bloomhart');await expect(page.locator('[data-target="bloomhart"]')).toHaveCount(0);
 await menu(page,touch);await tap(page,page.locator('#worldJournal'),touch);await expect(page.locator('#rareGuide')).toContainText('Discovered on day 1');await expect(page.locator('#codex')).toContainText('Bloomhart');
});

test('Evolutia immersive field, paused menu, connected borders and locked gates',async({page},info)=>{
 test.setTimeout(150000);const touch=Boolean(info.project.use.hasTouch),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await tap(page,page.locator('#worldTab'),touch);
 await expect(page.locator('#worldMenu')).toBeHidden();await expect(page.locator('#worldVitals')).toBeHidden();await expect(page.locator('#worldAreaName')).toHaveText('Sunpetal Meadow');await expect.poll(()=>page.locator('#worldStage').evaluate(el=>{const r=el.getBoundingClientRect();return Math.abs(r.width-innerWidth)<3&&Math.abs(r.height-innerHeight)<3;})).toBe(true);
 await tap(page,page.locator('#worldMapToggle'),touch);await expect(page.locator('#worldPanel')).toHaveAttribute('data-camera','fit');expect(await page.locator('#worldSurface').evaluate(el=>{const r=el.getBoundingClientRect();return r.width<=innerWidth+1&&r.height<=innerHeight+1;})).toBe(true);
 await tap(page,page.locator('#worldMapToggle'),touch);await expect(page.locator('#worldPanel')).toHaveAttribute('data-camera','follow');expect(await page.locator('#worldSurface').evaluate(el=>el.getBoundingClientRect().width>Math.max(innerWidth,innerHeight)*2.5)).toBe(true);
 await menu(page,touch);await expect(page.locator('#worldVitals')).toBeVisible();await expect(page.locator('#worldTitle')).toBeVisible();await expect(page.locator('#worldAtlas button')).toHaveCount(8);await expect(page.locator('#worldUnlockCount')).toHaveText('3 / 8 open');
 const pos=await page.locator('#worldPlayer').evaluate(e=>e.style.left+e.style.top);await page.waitForTimeout(200);expect(await page.locator('#worldPlayer').evaluate(e=>e.style.left+e.style.top)).toBe(pos);
 await tap(page,page.locator('[data-target="gate-east"]'),touch);await expect(page.locator('#worldTitle')).toHaveText('Elderwood Forest',{timeout:24000});await expect(page.locator('#worldAreaName')).toHaveText('Elderwood Forest');await expect(page.locator('#worldMenu')).toBeHidden();await expect(page.locator('[data-region="forest"]')).toHaveClass(/current/);
 await approach(page,'gate-east',touch);await expect(page.locator('#worldEncounter')).toContainText('Locked');await expect(page.locator('[data-world-action="cross"]')).toBeDisabled();await expect(page.locator('#worldTitle')).toHaveText('Elderwood Forest');
 await approach(page,'gate-west',touch);await expect(page.locator('#worldTitle')).toHaveText('Sunpetal Meadow',{timeout:24000});
 await menu(page,touch);await tap(page,page.locator('#worldGenome'),touch);await expect(page.locator('#genomePanel')).toBeVisible();await tap(page,page.locator('#worldTab'),touch);await expect(page.locator('#worldMenu')).toBeHidden();
 if(!touch){const before=await page.locator('#worldPlayer').evaluate(e=>e.style.top);await page.keyboard.down('ArrowDown');try{await expect.poll(()=>page.locator('#worldPlayer').evaluate(e=>e.style.top)).not.toBe(before);}finally{await page.keyboard.up('ArrowDown');}await page.keyboard.press('Escape');await expect(page.locator('#worldMenu')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#worldMenu')).toBeHidden();}
 else await expect(page.locator('#worldJoystick')).toBeVisible();
 expect(errors).toEqual([]);
});

test('Evolutia walk-up facilities craft food, switch companions, breed and hatch persistent offspring',async({page},info)=>{
 test.setTimeout(150000);const touch=Boolean(info.project.use.hasTouch),H=require('../games/evolutia/homestead.js'),s=R.fresh('facility','Juniper'),errors=[];page.on('pageerror',e=>errors.push(e.message));
 s.traits.botanical=24;s.food=12;R.evolve(s);const a=s.ecosystem.habitats.meadow.animals[0];a.trust=4;H.welcome(s,a,'aerial');const other=H.roster(s)[1];other.tier=2;other.form=['aerial'];other.traits.aerial=24;
 await page.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data));},{key:R.SAVE_KEY,data:s});
 await page.goto(url);await tap(page,page.locator('#worldTab'),touch);
 await facility(page,'kitchen',touch);await expect(page.locator('#facilityTitle')).toHaveText('Wildwood Kitchen');
 await tap(page,page.locator('[data-facility-action="cook"][data-value="salad"]'),touch);await expect(page.locator('#facilityStatus')).toContainText('Prepared Sunpetal salad');
 await tap(page,page.locator('[data-facility-action="serve"][data-value="salad"]'),touch);await expect(page.locator('#facilityStatus')).toContainText('enjoyed Sunpetal salad');
 await tap(page,page.locator('#facilityClose'),touch);
 await facility(page,'lodge',touch);await expect(page.locator('#facilityBody')).toContainText('Companions · 2 / 40');await tap(page,page.locator('[data-facility-action="switch"][data-value="'+other.id+'"]'),touch);await expect(page.locator('#worldPlayerName')).toHaveText(other.name);await tap(page,page.locator('#facilityClose'),touch);
 await facility(page,'grove',touch);await page.locator('#parentA').selectOption('c1');await page.locator('#parentB').selectOption(other.id);await page.locator('#eggName').fill('Acorn');await tap(page,page.locator('#breedButton'),touch);await expect(page.locator('#facilityStatus')).toContainText('Acorn egg is incubating');
 await tap(page,page.locator('#facilityClose'),touch);await facility(page,'hatchery',touch);await expect(page.locator('[data-facility-action="hatch"]')).toBeDisabled();
 for(let i=0;i<8;i++)await tap(page,page.locator('[data-facility-action="wait"]'),touch);
 await tap(page,page.locator('[data-facility-action="hatch"]'),touch);await expect(page.locator('#facilityStatus')).toContainText('Acorn hatched');
 await page.reload();await tap(page,page.locator('#worldTab'),touch);await facility(page,'lodge',touch);await expect(page.locator('#facilityBody')).toContainText('Companions · 3 / 40');await expect(page.locator('#facilityBody')).toContainText('Acorn');expect(errors).toEqual([]);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('evolutia-life-v2')));expect(saved.homestead.eggs).toHaveLength(0);expect(saved.homestead.creatures).toHaveLength(2);expect(saved.homestead.meals.salad).toBe(0);
});

test('Evolutia expanded terrain scrolls, creatures animate, and scenic discoveries save without cluttering the field',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await tap(page,page.locator('#worldTab'),touch);
 await expect(page.locator('#worldAreaIntro')).toBeVisible();await expect(page.locator('#worldAreaIntro')).toBeHidden({timeout:6000});await expect(page.locator('#worldVitals')).toBeHidden();
 const terrain=page.locator('.terrain-region.current');await expect(terrain.locator('svg.terrain-trails path').first()).toBeAttached();
 const tiles=terrain.locator('.ground-tiles img');
 expect(await tiles.count()).toBeGreaterThanOrEqual(9);
 expect((await tiles.first().boundingBox()).width).toBeLessThanOrEqual(Math.max(442,(await terrain.boundingBox()).width/13+2));await expect(terrain.locator('.scenery-prop')).toHaveCount(41);
 expect(await page.locator('#worldSurface').evaluate(el=>el.getBoundingClientRect().width>Math.max(innerWidth,innerHeight)*2.5)).toBe(true);
 await expect.poll(()=>terrain.locator('.ground-tiles img').first().evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 await tap(page,page.locator('#worldMapToggle'),touch);await expect(page.locator('#worldPanel')).toHaveAttribute('data-camera','fit');
 // Touch the real, visible landmark on the atlas-sized field; the creature
 // must walk there rather than receive a reward directly from a menu.
 await tap(page,page.locator('[data-world-id="meadow-vista-0"]'),touch);
 await expect(page.locator('#worldPlayer')).toHaveClass(/walking/,{timeout:4000});
 expect(await page.locator('#worldPlayerArt').evaluate(el=>getComputedStyle(el).animationName)).toMatch(/creatureTrot/);
 await expect(page.locator('#worldToast')).toContainText('Discovered Dawnblossom Tree',{timeout:24000});
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('evolutia-life-v2')).scenery.includes('meadow-vista-0'))).toBe(true);
 await menu(page,touch);await expect(page.locator('#worldScenicCount')).toContainText('1 / 3');
 const pos=await page.evaluate(()=>JSON.parse(localStorage.getItem('evolutia-life-v2')).positions.meadow);
 expect(pos.x).toBeLessThan(.29);expect(pos.y).toBeLessThan(.28);
 await tap(page,page.locator('#worldJournal'),touch);await expect(page.locator('#scenicJournal')).toContainText('Dawnblossom Tree');
 await page.reload();await tap(page,page.locator('#worldTab'),touch);await menu(page,touch);await expect(page.locator('#worldScenicCount')).toContainText('1 / 3');expect(errors).toEqual([]);
});

test('Evolutia field guide explains fresh progression and reflects unlocked habitats',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),s=R.fresh(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 await tap(page,page.locator('#sanctuaryGuide'),touch);
 await expect(page.locator('#guidePanel')).toBeVisible();
 await expect(page.locator('#guideNextTitle')).toHaveText('Make a friend in the wild');
 await expect(page.locator('#guideProgress')).toContainText('3 / 8');
 await expect(page.locator('#guideUnlocks .guide-habitat').filter({hasText:'Amber Dunes'})).toContainText('Terrestrial 0/4');
 await tap(page,page.getByText('3. Welcome a second companion',{exact:true}),touch);
 await expect(page.locator('#guideFriendProgress')).toContainText('0/10 trust');
 await tap(page,page.locator('#guideNextButton'),touch);await expect(page.locator('#guidePanel')).toBeHidden();
 await menu(page,touch);await tap(page,page.locator('#worldGuide'),touch);await expect(page.locator('#guidePanel')).toBeVisible();
 await tap(page,page.locator('#guideActivities'),touch);await tap(page,page.locator('[data-habitat="forest"]'),touch);R.travel(s,'forest');
 await play(page,s,'climb',touch);await play(page,s,'climb',touch);
 await tap(page,page.locator('#guideTab'),touch);
 await expect(page.locator('#guideUnlocks .guide-habitat').filter({hasText:'Amber Dunes'})).toContainText('Unlocked');
 await expect(page.locator('#guideUnlocks .guide-habitat').filter({hasText:'Frostsong Peaks'})).toContainText('Unlocked');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(errors).toEqual([]);
});

test('Evolutia bridge vistas discover automatically without a misleading interaction panel',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await tap(page,page.locator('#exploreTab'),touch);await tap(page,page.locator('[data-habitat="forest"]'),touch);
 await tap(page,page.locator('#worldTab'),touch);await tap(page,page.locator('#worldMapToggle'),touch);
 await tap(page,page.locator('[data-world-id="forest-vista-1"]'),touch);
 await expect(page.locator('#worldToast')).toContainText('Discovered Rootbridge Crossing',{timeout:24000});
 await expect(page.locator('#worldEncounterPanel')).toBeHidden();
 await expect(page.locator('#worldActions button')).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('evolutia-life-v2')).scenery.includes('forest-vista-1'))).toBe(true);
 await approach(page,'forest-vista-1',touch);await expect(page.locator('#worldEncounterPanel')).toBeHidden();
 await approach(page,'branches',touch);await expect(page.locator('[data-world-action="gather"]')).toBeEnabled({timeout:24000});
 await expect(page.locator('#worldEncounterPanel')).toBeVisible();
 await tap(page,page.locator('[data-world-action="gather"]'),touch);
 await expect(page.locator('#worldProximity')).toContainText('No action available right now');
 expect(errors).toEqual([]);
});

test('Evolutia beginners can befriend a resident and welcome a second companion from a fresh save',async({page},info)=>{
 test.setTimeout(90000);const touch=Boolean(info.project.use.hasTouch),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await tap(page,page.locator('#worldTab'),touch);
 await approach(page,'meadow-0',touch);await expect(page.locator('[data-world-action="greet"]')).toBeEnabled({timeout:24000});
 await tap(page,page.locator('[data-world-action="greet"]'),touch);
 await expect(page.locator('[data-world-action="help"]')).toBeEnabled({timeout:24000});
 await tap(page,page.locator('[data-world-action="help"]'),touch);
 await menu(page,touch);await tap(page,page.locator('#worldGuide'),touch);
 await expect(page.locator('#guideNextTitle')).toHaveText('Welcome your first friend');
 await tap(page,page.locator('#guideNextButton'),touch);await expect(page.locator('[data-world-id="lodge"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('[data-world-action="open"]')).toBeEnabled({timeout:24000});await tap(page,page.locator('[data-world-action="open"]'),touch);await expect(page.locator('#worldFacility')).toBeVisible();
 await tap(page,page.locator('[data-facility-action="welcome"][data-value="meadow-0"]'),touch);
 await expect(page.locator('#facilityBody')).toContainText('Companions · 2 / 40');
 await tap(page,page.locator('#facilityClose'),touch);await menu(page,touch);await tap(page,page.locator('#worldGuide'),touch);
 await expect(page.locator('#guideProgress')).toContainText('2 / 40');
 await expect(page.locator('#guideNextTitle')).toContainText('through activities');
 expect(errors).toEqual([]);
});
