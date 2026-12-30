const {test,expect}=require('@playwright/test');
const url='/games/spinfinity/index.html';
test('Spinfinity separate screens, starter picks, and training abilities',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url+'?tour=1&mode=training');
 await expect(page.locator('#setupPanel')).toBeVisible();await expect(page.locator('#battlePanel')).toBeHidden();
 await expect(page.locator('#stadium option')).toHaveCount(24);await page.locator('#stadium').selectOption('astral');await page.locator('#garageTab').click();
 await expect(page.locator('#build option')).toHaveCount(7);await expect(page.locator('#pilot option')).toHaveCount(7);
 await expect.poll(()=>page.locator('#buildArt').evaluate(x=>x.complete&&x.naturalWidth>0)).toBe(true);
 await page.locator('#build').selectOption('control');await page.locator('#pilot').selectOption('noa');await expect(page.locator('#darkSelect')).toBeHidden();
 await page.locator('#burstSelect').selectOption('pulse');await page.locator('#setupTab').click();await page.locator('#enterBattle').click();
 await expect(page.locator('#playerName')).toHaveText('Prism Warden');await expect(page.locator('#playerPilot')).toHaveText('Noa Vey');await expect(page.locator('#arenaName')).toHaveText('Astral Ring');
 await expect(page.locator('#garagePanel')).toBeHidden();await expect(page.locator('#shopTab')).toBeHidden();await expect(page.locator('#dark')).toBeVisible();await expect(page.locator('#dark')).toBeDisabled();await expect(page.locator('#darkHint')).toHaveText('Dark-class only');
 await page.locator('#launch').click();await expect(page.locator('#special')).toBeEnabled();await page.keyboard.press('q');await expect(page.locator('#abilities')).toHaveText('1');await expect(page.locator('#raw')).toBeDisabled();await expect(page.locator('#functionAction')).toBeVisible();await expect(page.locator('#functionAction')).toBeDisabled();await expect(page.locator('#functionState')).toHaveText('Locked');
 await page.locator('#leaveBattle').click();await expect(page.locator('#setupPanel')).toBeVisible();await expect(page.locator('#battlePanel')).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(errors).toEqual([]);
});
test('Spinfinity Dark loadout and targeted dive cancellation and execution',async({page})=>{
 await page.goto(url+'?tour=1&mode=training&core=dark&pilot=dax');await page.locator('#garageTab').click();await expect(page.locator('#darkSelect')).toBeVisible();await page.locator('#burstSelect').selectOption('dive');
 await page.locator('#setupTab').click();await page.locator('#enterBattle').click();await expect(page.locator('#dark')).toBeVisible();await expect(page.locator('#dark')).toBeDisabled();
 await page.locator('#launch').click();await page.locator('#special').click();await expect(page.locator('#aimPanel')).toBeVisible();await expect(page.locator('#chargeText')).toHaveText('100%');
 await page.locator('#cancelAim').click();await expect(page.locator('#abilities')).toHaveText('0');await page.locator('#special').click();
 await expect(page.locator('#confirmAim')).toBeDisabled();const box=await page.locator('#arena').boundingBox();await page.locator('#arena').click({position:{x:box.width*.70,y:box.height*.35}});await expect(page.locator('#aimPanel')).toBeVisible();await expect(page.locator('#abilities')).toHaveText('0');await expect(page.locator('#confirmAim')).toBeEnabled();await expect.poll(()=>page.locator('#arena').evaluate(e=>Number(e.dataset.aimX))).toBeGreaterThan(235);await page.locator('#confirmAim').click();await expect(page.locator('#aimPanel')).toBeHidden();await expect(page.locator('#abilities')).toHaveText('1');await expect(page.locator('#cutinName')).toHaveText('Sky Descent');
});
test('Spinfinity workshop buys, equips, saves and preserves independent loadouts',async({page})=>{
 await page.goto(url);await expect(page.locator('#credits')).toHaveText('300');await page.locator('#shopTab').click();
 await expect.poll(()=>page.locator('.shop-card img').first().evaluate(x=>x.complete&&x.naturalWidth>0)).toBe(true);
 await page.getByRole('button',{name:'Buy and equip Aero Wings'}).click();await expect(page.locator('#credits')).toHaveText('160');await expect(page.getByRole('button',{name:'Equipped Aero Wings'})).toBeDisabled();
 await page.reload();await expect(page.locator('#credits')).toHaveText('160');await page.locator('#garageTab').click();await expect(page.locator('#functionLabel')).toHaveText('Aero Wings');
 await page.locator('#build').selectOption('defense');await expect(page.locator('#functionLabel')).toHaveText('Empty Mount');
 await page.locator('#shopTab').click();await page.getByRole('button',{name:'Equip Aero Wings'}).click();await expect(page.locator('#credits')).toHaveText('160');
 await page.locator('#garageTab').click();await expect(page.locator('#functionLabel')).toHaveText('Aero Wings');
});
test('Spinfinity tour mode does not persist purchased parts',async({page})=>{
 await page.goto(url+'?tour=1');await page.locator('#shopTab').click();await page.getByRole('button',{name:'Buy and equip Aero Wings'}).click();
 await expect(page.locator('#credits')).toHaveText('160');expect(await page.evaluate(()=>localStorage.getItem('spinfinity-garage-v1'))).toBe(null);
 await page.reload();await expect(page.locator('#credits')).toHaveText('300');
});

test('Spinfinity equipped functions launch ready without building charge and cannot be spammed',async({page})=>{
 await page.goto(url+'?tour=1');await page.locator('#shopTab').click();await page.getByRole('button',{name:'Buy and equip Aero Wings'}).click();
 await page.locator('#setupTab').click();await page.locator('#enterBattle').click();await expect(page.locator('#functionAction')).toBeVisible();await expect(page.locator('#functionName')).toHaveText('Aero Wings');await expect(page.locator('#functionAction')).toBeDisabled();
 await page.locator('#launch').click();await expect(page.locator('#functionAction')).toBeEnabled();await expect(page.locator('#raw')).toBeDisabled();
 await page.keyboard.press('f');await expect(page.locator('#functionAction')).toBeDisabled();await expect(page.locator('#functionState')).toContainText('Active');await expect(page.locator('#cutinCategory')).toHaveText('SPECIAL FUNCTION');
 await page.locator('#reset').click();await expect(page.locator('#functionState')).toHaveText('On launch');
});

test('Spinfinity previews the actual opponent and displays both live stat cards',async({page})=>{
 await page.goto(url+'?tour=1&mode=exhibition&core=dark&pilot=dax&difficulty=5');
 await expect(page.locator('#comparePlayerStats .live-stat')).toHaveCount(6);await expect(page.locator('#compareEnemyStats .live-stat')).toHaveCount(6);
 await page.locator('#rival').selectOption('stamina');await expect(page.locator('#compareEnemyName')).toContainText('Verdant Halo');
 const attack=await page.locator('#compareEnemyStats [data-stat=atk] b').textContent();
 await page.locator('#enterBattle').click();await expect(page.locator('#enemyName')).toHaveText('Verdant Halo');await expect(page.locator('#enemyStats [data-stat=atk] b')).toHaveText(attack);
 await expect(page.locator('#enemyDark')).toBeHidden();await expect(page.locator('#enemyFunctionName')).toHaveText('Gyro Stabilizer');await expect(page.locator('#enemyBurstName')).toHaveText('Spin Recovery');
 await expect(page.locator('#playerStats .live-stat')).toHaveCount(6);await expect(page.locator('#enemyStats .live-stat')).toHaveCount(6);
});
test('Spinfinity battle controls, stats, and rivals fit compact portrait and landscape viewports',async({page})=>{
 await page.goto(url+'?tour=1&mode=exhibition&core=dark&pilot=dax&rival=dark&difficulty=5');
 await page.locator('#shopTab').click();await page.getByRole('button',{name:'Buy and equip Aero Wings'}).click();
 await page.locator('#setupTab').click();await page.locator('#enterBattle').click();
 for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[844,390],[915,412],[1280,720]]){
  await page.setViewportSize({width,height});
  const overflow=await page.evaluate(()=>{const ids=['arena','playerCard','enemyCard','playerStats','enemyStats','playerSpirit','enemySpirit','darkAwaken','special','dark','raw','functionAction','enemyBurst','enemyDark','enemyRaw','enemyFunction','launch','reset','fullscreen','leaveBattle','battleExitArcade'];return ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();return {id,x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};}).filter(r=>r.width<=0||r.height<=0||r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5);});
  expect(overflow,`Controls outside ${width}×${height}`).toEqual([]);
  const sides=await page.evaluate(()=>{const a=document.querySelector('#arena').getBoundingClientRect(),p=document.querySelector('#special').getBoundingClientRect(),e=document.querySelector('#enemyBurst').getBoundingClientRect();return p.right<=a.left+1&&e.left>=a.right-1;});expect(sides).toBe(true);
 }
});


test('Spinfinity shop subcategories, faceplate specialization and tuning points persist',async({page})=>{
 await page.goto(url);await page.locator('#shopTab').click();
 await expect(page.locator('#shopTabs button')).toHaveCount(7);await page.locator('#shopTabs [data-slot=ring]').click();
 await expect(page.getByRole('heading',{name:'Trident Ring'})).toBeVisible();await expect(page.locator('.part-chips .positive').first()).toBeVisible();
 await page.locator('#shopTabs [data-slot=face]').click();await page.locator('#faceFilter').selectOption('zodiac');await expect(page.locator('#shopItems .shop-card')).toHaveCount(12);
 await page.getByRole('button',{name:'Buy and equip Leo Lion'}).click();await expect(page.locator('#credits')).toHaveText('215');
 await page.locator('#garageTab').click();await expect(page.locator('#buildTheme')).toHaveText('Zodiac');await expect(page.locator('#buildFace')).toBeVisible();
 await expect(page.locator('#pointBalance')).toHaveText('3');await page.getByRole('button',{name:'Add Attack point'}).click();await expect(page.locator('#pointBalance')).toHaveText('2');
 await page.reload();await page.locator('#garageTab').click();await expect(page.locator('#buildTheme')).toHaveText('Zodiac');await expect(page.locator('#pointBalance')).toHaveText('2');await page.getByRole('button',{name:'Remove Attack point'}).click();await expect(page.locator('#pointBalance')).toHaveText('3');
 await page.locator('#setupTab').click();await expect(page.locator('#comparePlayerFace')).toBeVisible();await expect(page.locator('#comparePlayerMoves')).toContainText('Spirit:');
});
test('Spinfinity recovery is zero stamina and both spirit meters appear in battle',async({page})=>{
 await page.goto(url+'?tour=1&mode=training&core=stamina&pilot=oren');await page.locator('#enterBattle').click();
 await expect(page.locator('#playerSpirit')).toBeVisible();await expect(page.locator('#enemySpirit')).toBeVisible();await page.locator('#launch').click();await expect(page.locator('#burstHint')).toContainText('0st');await page.locator('#special').click();await expect(page.locator('#playerEffects')).toContainText('Recovery');await expect(page.locator('#burstHint')).toContainText('Recover');
});


test('Spinfinity wheel and faceplate determine assembled name and Dark-only meter',async({page})=>{
 await page.goto(url+'?tour=1&mode=training');await page.locator('#shopTab').click();await page.locator('#shopTabs [data-slot=face]').click();await page.locator('#faceFilter').selectOption('zodiac');
 await page.getByRole('button',{name:'Buy and equip Gemini Twins'}).click();await page.locator('#shopTabs [data-slot=wheel]').click();await page.getByRole('button',{name:'Equip Dark Fusion Wheel'}).click();
 await page.locator('#garageTab').click();await expect(page.locator('#assembledName')).toHaveText('Dark Gemini');await expect(page.locator('#darkSelect')).toBeVisible();await expect(page.locator('#garageFace')).toHaveValue('gemini');
 await page.locator('#setupTab').click();await expect(page.locator('#comparePlayerName')).toContainText('Dark Gemini');await page.locator('#enterBattle').click();await expect(page.locator('#playerName')).toHaveText('Dark Gemini');await expect(page.locator('#playerMeterLabel')).toHaveText('Dark meter');await expect(page.locator('#enemyMeterLabel')).toHaveText('Spirit');await expect(page.locator('#darkAwaken')).toBeDisabled();await expect(page.locator('#darkFieldLabel')).toBeHidden();
 await page.locator('#leaveBattle').click();await page.locator('#garageTab').click();await page.locator('#build').selectOption('defense');await expect(page.locator('#assembledName')).toHaveText('Azure Gemini');await expect(page.locator('#darkSelect')).toBeHidden();
});
test('Spinfinity journey renders completed, current and locked tiles and sets the region stadium',async({page})=>{
 await page.goto(url+'?tour=1&stage=5&screen=journey');await expect(page.locator('#journeyPanel')).toBeVisible();await expect(page.locator('.region-card')).toHaveCount(5);await expect(page.locator('.route-tile')).toHaveCount(25);
 await expect(page.locator('.route-tile[data-state=cleared]')).toHaveCount(4);await expect(page.locator('.route-tile[aria-current=step]')).toHaveAttribute('data-stage','5');await expect(page.locator('.route-tile[aria-current=step]')).toHaveAttribute('data-gate','true');await expect(page.locator('.route-tile[data-stage="6"]')).toBeDisabled();
 await page.locator('.route-tile[aria-current=step]').click();await expect(page.locator('#stadium')).toHaveValue('nexus');await expect(page.locator('#stadium')).toBeDisabled();
 await page.goto(url+'?tour=1&stage=6&screen=journey');await expect(page.locator('#journeyCurrentName')).toHaveText('Cinder Wastes');await expect(page.locator('.route-tile[data-state=cleared]')).toHaveCount(5);await page.locator('#journeyPlay').click();await expect(page.locator('#stadium')).toHaveValue('foundry');await page.locator('#enterBattle').click();await expect(page.locator('#arenaName')).toHaveText('Ember Foundry');await page.locator('#leaveBattle').click();await page.locator('#mode').selectOption('training');await expect(page.locator('#stadium')).toBeEnabled();
});

// Capture the real simulation in the test harness only, allowing deterministic finishes
// without weakening the production campaign rules or waiting for random collisions.
async function captureSpinMatch(page){
 await page.addInitScript(()=>Object.defineProperty(window,'SpinPhysics',{configurable:true,set(api){
  const make=api.make;api.make=(...args)=>{const match=make(...args);window.__testSpinMatch=match;return match;};
  Object.defineProperty(window,'SpinPhysics',{value:api,configurable:true,writable:true});
 }}));
}
async function finishSpinWin(page){
 await page.locator('#launch').click();await page.evaluate(()=>{window.__testSpinMatch.e.hp=0;});
 await expect(page.locator('#resultType')).toHaveText('VICTORY');await expect(page.locator('#launch')).toHaveText('Next match');await expect(page.locator('#reset')).toHaveText('Exit to Journey');
}
test('Spinfinity Journey victory continues directly across a region, or exits to the map',async({page})=>{
 await captureSpinMatch(page);await page.goto(url+'?tour=1&stage=5&screen=journey');
 await page.locator('#journeyPlay').click();await page.locator('#enterBattle').click();await expect(page.locator('#modeName')).toContainText('Battle 5');
 await finishSpinWin(page);await expect(page.locator('#resultReward')).toContainText('New location: Cinder Wastes');
 await expect(page.locator('#resultContinue')).toHaveText('Next battle →');await expect(page.locator('#resultExit')).toHaveText('Exit to Journey');await page.locator('#resultContinue').click();await expect(page.locator('#battlePanel')).toBeVisible();await expect(page.locator('#journeyPanel')).toBeHidden();await expect(page.locator('#arenaName')).toHaveText('Ember Foundry');await expect(page.locator('#modeName')).toContainText('Battle 6');await expect(page.locator('#launch')).toHaveText('Launch');
 await finishSpinWin(page);await page.locator('#resultExit').click();await expect(page.locator('#journeyPanel')).toBeVisible();await expect(page.locator('.route-tile[aria-current=step]')).toHaveAttribute('data-stage','7');
 await expect(page.locator('#wins')).toHaveText('2');await expect(page.locator('#credits')).toHaveText('445');
});
test('Spinfinity earlier expeditions and cleared gatekeepers replay without duplicate progression',async({page})=>{
 await captureSpinMatch(page);await page.goto(url+'?tour=1&stage=168&screen=journey');
 await expect(page.locator('#expeditionNumber')).toHaveValue('2');await expect(page.locator('.route-tile[data-stage="167"]')).toBeEnabled();await expect(page.locator('.route-tile[data-stage="169"]')).toBeDisabled();
 await page.locator('#previousExpedition').click();await expect(page.locator('#expeditionNumber')).toHaveValue('1');await page.getByRole('button',{name:'Celestial Circuit',exact:true}).click();await expect(page.locator('.route-tile[data-state=cleared]')).toHaveCount(36);
 await page.locator('.route-tile[data-stage="166"]').click();await expect(page.locator('#setupJourneyProgress')).toContainText('Replay · Battle 166');await expect(page.locator('#stadium')).toHaveValue('eclipse');await expect(page.locator('#compareEnemyName')).toContainText('Dark Gemini');
 await page.locator('#enterBattle').click();await expect(page.locator('#modeName')).toContainText('Replay · Battle 166');await finishSpinWin(page);await expect(page.locator('#resultReward')).toContainText('no repeat rewards');
 await page.locator('#launch').click();await expect(page.locator('#modeName')).toContainText('Replay · Battle 167');await expect(page.locator('#arenaName')).toHaveText('Nexus Circuit');
 await finishSpinWin(page);await page.locator('#launch').click();await expect(page.locator('#modeName')).toHaveText('Battle 168');await expect(page.locator('#stage')).toHaveText('168');await expect(page.locator('#wins')).toHaveText('0');await expect(page.locator('#credits')).toHaveText('300');
 await page.locator('#leaveBattle').click();await page.locator('#journeyTab').click();await expect(page.locator('.route-tile[aria-current=step]')).toHaveAttribute('data-stage','168');
});

test('Spinfinity chapter boundary and optional bonus trial unlock',async({page})=>{
 await captureSpinMatch(page);await page.goto(url+'?tour=1&stage=25&screen=journey');await page.locator('#journeyPlay').click();await page.locator('#enterBattle').click();await finishSpinWin(page);
 await expect(page.locator('#resultReward')).toContainText('NEW CHAPTER: Wildlands Circuit');await page.locator('#reset').click();await expect(page.locator('#journeyCurrentName')).toHaveText('Jadewood Canopy');await expect(page.locator('.route-tile')).toHaveCount(30);
 await page.getByRole('button',{name:'Frontier Circuit',exact:true}).click();await page.locator('[data-mission="25"]').click();await expect(page.locator('#gymSession')).toBeVisible();await expect(page.locator('#gymMission')).toContainText('Neon Causeway');await page.locator('#gymExit').click();await expect(page.locator('#journeyPanel')).toBeVisible();
});
test('Spinfinity practice gyms show ten sequenced drills and award persistent mastery after actual play',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'SpinGyms',{configurable:true,set(api){const create=api.create;api.create=(...args)=>{const s=create(...args);window.__gym=s;return s;};Object.defineProperty(window,'SpinGyms',{value:api,configurable:true,writable:true});}}));
 await page.goto(url+'?screen=gyms');await expect(page.locator('#gymTabs button')).toHaveCount(7);await expect(page.locator('.gym-drill')).toHaveCount(10);await expect(page.locator('.gym-drill[data-level="2"]')).toBeDisabled();
 await page.locator('.gym-drill[data-level="1"]').click();await page.locator('#gymStart').click();
 for(let i=0;i<4;i++){await expect.poll(()=>page.evaluate(()=>window.__gym.cooldown)).toBe(0);const o=await page.evaluate(()=>window.__gym.objects[0]);const b=await page.locator('#gymBoard').boundingBox();await page.locator('#gymBoard').click({position:{x:o.x*b.width/360,y:o.y*b.height/360}});}
 await expect(page.locator('#gymResult')).toContainText('Permanent');await expect(page.locator('#gymContinue')).toContainText('Crystal Shards');await page.locator('#gymContinue').click();await expect(page.locator('#gymTitle')).toHaveText('Crystal Shards');await expect(page.locator('#gymStart')).toBeVisible();await expect(page.locator('#gymResultActions')).toBeHidden();await page.locator('#gymStart').click();await page.evaluate(()=>{window.__gym.status='failed';window.__gym.feedback='Time expired';});await expect(page.locator('#gymRetry')).toHaveText('Retry drill');await expect(page.locator('#gymContinue')).toBeHidden();await page.locator('#gymRetry').click();await expect(page.locator('#gymStart')).toBeVisible();await expect(page.locator('#gymTitle')).toHaveText('Crystal Shards');await page.locator('#gymStart').click();await page.evaluate(()=>{window.__gym.status='failed';window.__gym.feedback='Time expired';});await expect(page.locator('#gymResultExit')).toBeVisible();await page.locator('#gymResultExit').click();await expect(page.locator('.gym-drill[data-level="2"]')).toBeEnabled();await expect(page.locator('#gymMastery')).toHaveText('1/70 mastery');
 await page.reload();await expect(page.locator('#gymMastery')).toHaveText('1/70 mastery');await page.locator('#garageTab').click();await expect(page.locator('#masterySummary')).toContainText('1/70');
});

test('Spinfinity desktop WASD, arrows, and pointer work even after button focus',async({page})=>{
 test.setTimeout(60000);
 await page.goto(url+'?tour=1&mode=training&core=control&arena=astral');
 await page.locator('#enterBattle').click();
 await expect(page.locator('#launch')).toBeFocused();
 await page.keyboard.press('d');await expect(page.locator('#readyPrompt')).toBeHidden();
 await page.locator('#reset').focus();await page.keyboard.press('ArrowRight');await expect(page.locator('#dashes')).toHaveText('1');
 await expect(page.locator('#dashStatus')).toHaveText('Dash ready');
 await page.keyboard.press('a');await expect(page.locator('#dashes')).toHaveText('2');
 await expect(page.locator('#dashStatus')).toHaveText('Dash ready');
 const arena=page.locator('#arena');
 // A real pointer can aim at a live canvas while the battle HUD animates.
 // Resolve current coordinates for each click rather than waiting for game animation to stop.
 const aim=async(x,y)=>{await expect(arena).toBeVisible();const box=await arena.boundingBox();await page.mouse.click(box.x+box.width*x,box.y+box.height*y);};
 await aim(.5,.5);await expect(page.locator('#dashes')).toHaveText('3');
 await page.locator('#reset').click();await expect(page.locator('#readyPrompt')).toBeVisible();
 await aim(.70,.35);await expect(page.locator('#readyPrompt')).toBeHidden();
});
test('Spinfinity fullscreen fallback preserves live battle and exits without reset',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(HTMLElement.prototype,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('Fullscreen blocked'))}));
 await page.goto(url+'?tour=1&mode=training&core=control&arena=astral');await page.locator('#enterBattle').click();
 await page.keyboard.press('d');await page.keyboard.press('ArrowRight');await expect(page.locator('#dashes')).toHaveText('1');
 await page.locator('#fullscreen').click();await expect(page.locator('body')).toHaveAttribute('data-immersive','true');await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed','true');
 await page.keyboard.press('Escape');await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('#dashes')).toHaveText('1');await expect(page.locator('#readyPrompt')).toBeHidden();
});

test('Spinfinity fullscreen toggle uses native fullscreen when available or immersive fallback',async({page})=>{
 await page.goto(url+'?tour=1&mode=training&core=control&arena=astral');
 await page.locator('#enterBattle').click();await page.locator('#fullscreen').click();
 await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>Boolean(document.fullscreenElement)||document.body.dataset.immersive==='true')).toBe(true);
 await expect(page.locator('#readyPrompt')).toBeVisible();await page.locator('#fullscreen').click();
 await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('#readyPrompt')).toBeVisible();
});

// Set outcomes in the real simulation only in the test harness to check navigation at boundaries.
test('Spinfinity final gym drill advances to next gym and bonus trial continues Journey',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'SpinGyms',{configurable:true,set(api){const create=api.create;api.create=(...args)=>{const s=create(...args);window.__gym=s;return s;};Object.defineProperty(window,'SpinGyms',{value:api,configurable:true,writable:true});}});localStorage.setItem('spinfinity-garage-v1',JSON.stringify({version:1,stage:6,mastery:{'native:attack':{atk:511}}}));});
 await page.goto(url+'?screen=gyms');await page.locator('.gym-drill[data-level="10"]').click();await page.locator('#gymStart').click();await page.evaluate(()=>{window.__gym.status='passed';});await expect(page.locator('#gymContinue')).toContainText('Mass Gym');await page.locator('#gymContinue').click();await expect(page.locator('#gymTitle')).toHaveText('Hold the Circle');await expect(page.locator('#gymStart')).toBeVisible();await page.locator('#gymExit').click();await expect(page.locator('#gymMastery')).toHaveText('10/70 mastery');
 await page.locator('#journeyTab').click();await page.locator('[data-mission="5"]').click();await page.locator('#gymStart').click();await page.evaluate(()=>{window.__gym.status='passed';});await expect(page.locator('#gymResult')).toContainText('Bonus trial cleared');await expect(page.locator('#gymContinue')).toHaveText('Continue journey →');await page.locator('#gymContinue').click();await expect(page.locator('#battlePanel')).toBeVisible();await expect(page.locator('#modeName')).toContainText('Battle 6');await expect(page.locator('#launch')).toHaveText('Launch');
});
test('Spinfinity practice battle result offers another bout or exit',async({page})=>{
 await captureSpinMatch(page);await page.goto(url+'?tour=1&mode=training');await page.locator('#enterBattle').click();await page.locator('#launch').click();await page.evaluate(()=>{window.__testSpinMatch.e.hp=0;});await expect(page.locator('#resultContinue')).toHaveText('Continue practice');await page.locator('#resultContinue').click();await expect(page.locator('#launch')).toHaveText('Launch');await page.locator('#launch').click();await page.evaluate(()=>{window.__testSpinMatch.p.hp=0;});await expect(page.locator('#resultContinue')).toHaveText('Retry bout');await page.locator('#resultExit').click();await expect(page.locator('#setupPanel')).toBeVisible();await expect(page.locator('#mode')).toHaveValue('training');
});
