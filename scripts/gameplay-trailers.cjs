/* Real UI input to the current game build. Prepared demo saves are isolated. */
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const R=require('../games/evolutia/rules.js'),H=require('../games/evolutia/homestead.js'),C=require('../games/spinfinity/catalog.js'),G=require('../games/spinfinity/training.js');
const game=process.argv[2],dir=path.resolve('trailer-output',game);fs.mkdirSync(dir,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn('python3',['-m','http.server','8873','--bind','127.0.0.1'],{stdio:'ignore'});
let browser,p,chapter,manifest=[],start;
const click=async(selector,opts={})=>{await p.locator(selector).first().click({timeout:8000,...opts});await sleep(250);};
const pause=ms=>sleep(ms);
const cap=(text)=>{chapter.captions.push({t:(Date.now()-start)/1000,text});console.log(chapter.id,text)};
const tab=async(id)=>{await click('#'+id+'Tab');await p.evaluate(()=>window.scrollTo(0,0));await pause(800);};
const waitEnabled=async(sel,ms=15000)=>{await p.waitForFunction(sel=>{let el=document.querySelector(sel);return el&&!el.disabled&&!el.hidden&&el.getBoundingClientRect().height>0;},sel,{timeout:ms});};
const approach=async(id)=>{await click('#worldMenuToggle');await click('[data-target="'+id+'"]');};
const facility=async(id)=>{await approach(id);await waitEnabled('[data-world-action="open"]',24000);await click('[data-world-action="open"]');await pause(700)};
const openWorld=async()=>{await tab('world');await p.waitForFunction(()=>document.querySelector('#worldPlayerArt')?.naturalWidth);await pause(800);};
const field=async()=>{await click('#worldMenuToggle');await p.evaluate(()=>document.querySelector('#worldMenu').scrollTop=0);};
const showElement=async(sel)=>{await p.locator(sel).first().scrollIntoViewIfNeeded();await pause(800)};
const ready=async(sel)=>p.locator(sel).first().waitFor({state:'visible',timeout:12000});
const starter=()=>R.fresh('trailer','Sprout');
async function clip(id,title,desc,fn,{save=null,w=600,h=850,query='',max=55}={}){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))return;
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,recordVideo:{dir,size:{width:w,height:h}}});
  if(save)await context.addInitScript(({key,save})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key:game==='evolutia'?R.SAVE_KEY:C.storageKey,save});
  p=await context.newPage();p.setDefaultTimeout(10000);start=Date.now();chapter={id,title,desc,game,w,h,captions:[]};cap(desc);
  p.on('pageerror',e=>console.error(id,'pageerror',String(e)));
  try{await p.goto('http://127.0.0.1:8873/games/'+game+'/index.html'+(save?(query?'?'+query:''):'?tour=1'+(query?'&'+query:'')));await p.waitForLoadState('domcontentloaded');await pause(1100);await fn();await pause(1300);}
  catch(e){console.error(id,'capture issue',String(e));chapter.issue=String(e);}
  chapter.duration=Math.min(max,(Date.now()-start)/1000);const video=p.video();await context.close();const file=path.join(dir,id+'.webm');await video.saveAs(file);chapter.file=file;manifest.push(chapter);fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2));console.log('Captured',id,chapter.duration);
}
async function activity(s,id){
  const c=R.challenge(s,id);await click('[data-activity="'+id+'"]');let answers=[];
  for(const round of c.rounds){await click('[data-answer="'+round.answer+'"]');answers.push(round.answer);await pause(180);await click('#nextRound');}
  R.complete(s,c,answers);
}
async function evolutia(){
  await clip('01-world','Explore a living world','Tap terrain or use arrow keys to roam.',async()=>{
    await openWorld();cap('Tap Map to survey landmarks and paths.');await click('#worldMapToggle');await pause(1200);
    await click('[data-world-id="meadow-vista-0"]');await click('#worldMapToggle');cap('Walk toward landmarks to discover them.');await p.waitForFunction(()=>document.querySelector('#worldToast').textContent.includes('Discovered Dawnblossom'),null,{timeout:24000});await pause(1300);
    await click('#worldContextClose');await approach('gate-east');cap('Follow the trails into connected habitats.');await p.waitForFunction(()=>document.querySelector('#worldTitle').textContent==='Elderwood Forest',null,{timeout:24000});await pause(2000);
    await field();cap('See stats, current habitat and locked areas in Menu.');await showElement('#worldAtlas');await pause(1700);
  },{max:44});
  await clip('02-evolution','Grow through experience','Choose activities, not combat, to evolve.',async()=>{
    await tab('explore');const s=R.fresh();cap('Select Forage and solve three nature challenges.');await activity(s,'forage');await pause(450);
    cap('Repeat activities to build adaptive traits.');await activity(s,'forage');await activity(s,'forage');await tab('sanctuary');cap('Experience changes your companion’s form.');await showElement('#creatureArt');await pause(2200);
    await tab('genome');cap('See the traits behind your evolution.');await showElement('.trait-card');await pause(1400);
  },{query:'',max:39});
  const care=starter();care.food=12;care.materials=6;care.positions.meadow={x:.35,y:.53};
  await clip('03-care','Care, cook and customize','Raise a healthy companion at your sanctuary.',async()=>{
    cap('Feed, rest, play or improve the shelter.');await showElement('#careActions');await click('#careActions button');await pause(1200);
    await openWorld();await facility('kitchen');cap('Walk up to the kitchen and combine ingredients.');await click('[data-facility-action="cook"][data-value="salad"]');await pause(800);cap('Serve the prepared meal to your companion.');await click('[data-facility-action="serve"][data-value="salad"]');await pause(1600);await click('#facilityClose');
    await field();await click('#worldHome');await click('#homeCustom summary');cap('Build and arrange sanctuary furnishings.');await showElement('#furnishingList');await pause(1600);
  },{save:care,max:36});
  const family=starter();family.food=12;family.traits.botanical=24;R.evolve(family);const a=family.ecosystem.habitats.meadow.animals[0];a.trust=4;H.welcome(family,a,'aerial');const other=H.roster(family)[1];other.tier=2;other.form=['aerial'];other.traits.aerial=24;family.positions.meadow={x:.66,y:.67};
  await clip('04-family','Companions and generations','Prepared mature companions demonstrate breeding.',async()=>{
    await openWorld();await facility('grove');cap('Pair two mature, unrelated companions at the grove.');await p.locator('#parentA').selectOption('c1');await p.locator('#parentB').selectOption(other.id);await p.locator('#eggName').fill('Acorn');await click('#breedButton');await pause(1400);await click('#facilityClose');
    await facility('hatchery');cap('Visit the hatchery to check your incubating egg.');await pause(1400);for(let i=0;i<8;i++)await click('[data-facility-action="wait"]');await click('[data-facility-action="hatch"]');cap('Welcome a new companion after incubation.');await pause(1500);await click('#facilityClose');await facility('lodge');cap('Switch between collected creatures at the lodge.');await pause(1700);await click('#facilityClose');await field();await click('#worldJournal');cap('Record discoveries in the journal.');await pause(1600);
  },{save:family,max:48});
}
async function spinfinity(){
 await clip('01-battle','Battle for the arena','Launch, dash and unleash powerful moves.',async()=>{
    await p.locator('#mode').selectOption('exhibition');await click('#enterBattle');await pause(800);cap('Launch your top, then dash with arrows or swipes.');await click('#launch');
    const dirs=['0,-1','1,0','0,1','-1,0','1,0'];let used=false;
    for(let i=0;i<24;i++){if(await p.locator('#result').isVisible())break;
      if(await p.locator('#special').isEnabled()){cap('Activate a Burst Move when its charge is ready.');await click('#special');used=true;await pause(1600);}
      const b=p.locator('[data-dir="'+dirs[i%dirs.length]+'"]');if(await b.isEnabled())await b.click({timeout:1500});await pause(480);
    }
    if(!used)cap('Build ability charge through clashes and time.');else cap('Track your rival’s stamina, lock, stats and abilities.');await pause(2300);
  },{w:650,h:940,max:34,query:'mode=exhibition'});
 await clip('02-workshop','Build your own top','Customize every part before a match.',async()=>{
    await tab('shop');cap('Browse faceplates, wheels, rings, tips and modules.');await click('[data-slot="face"]');await pause(1200);await click('[data-slot="ring"]');await pause(1000);await click('[data-slot="function"]');await showElement('#shopItems');cap('Special parts unlock active battle functions.');const buy=p.locator('#shopItems button:not(:disabled)').first();await buy.click();await pause(1500);
    await tab('garage');await showElement('#garageFields');cap('Fusion wheel + faceplate determine the top name.');await p.locator('#build').selectOption('dark');await pause(1500);await showElement('#abilityFields');cap('Dark wheels unlock the exclusive Dark Move.');await pause(1700);await showElement('#pointFields');cap('Allocate earned stat points to tune your build.');await pause(1800);
  },{max:36});
 const veteran=C.fresh();veteran.stage=31;veteran.wins=30;veteran.credits=1200;
 await clip('03-journey','Journey across regions','A prepared save previews campaign progression.',async()=>{
    await tab('journey');cap('Follow the circuit through 24 themed regions.');await showElement('#journeyMap');await pause(1300);await p.locator('#chapterTabs button').nth(0).click();await pause(1000);cap('Replay cleared tiles or unlock the next gatekeeper.');await showElement('#journeyMap');await pause(1500);await tab('journey');await click('#journeyPlay');cap('Compare your stats with the rival before battle.');await showElement('.match-comparison');await pause(1800);
    await p.locator('#mode').selectOption('exhibition');await showElement('#stadium');cap('Select stadiums and choose Rival Duel, Exhibition or Training.');await p.locator('#stadium').selectOption({index:3});await pause(2000);
  },{save:veteran,max:27});
 await clip('04-gyms','Train beyond your limits','Seven gyms. 70 drills per faceplate.',async()=>{
    await tab('gyms');cap('Choose attack, defense, speed, spirit and other stat gyms.');await pause(1100);await click('#gymDrills button[data-level="1"]');await click('#gymStart');cap('Attack gym: aim at crystals and press Strike.');const board=p.locator('#gymBoard');const r=await board.boundingBox();
    const drill=G.create('atk',1,71+619);G.begin(drill);
    for(let i=0;i<4;i++){const t=drill.objects[0];await p.mouse.click(r.x+r.width*t.x/360,r.y+r.height*t.y/360);G.point(drill,t.x,t.y);await pause(650);G.tick(drill,.05);drill.cooldown=0;}await ready('#gymResult');cap('Clear a drill to earn permanent attack mastery.');await pause(2000);await click('#gymExit');await p.locator('#gymTabs button').nth(5).click();await click('#gymDrills button[data-level="1"]');await click('#gymStart');cap('Precision gym: aim through the moving reticle.');const r2=await p.locator('#gymBoard').boundingBox();const aim=G.create('lock',1,71+619*2);const t=aim.objects[0];await p.mouse.click(r2.x+r2.width*t.x/360,r2.y+r2.height*t.y/360);await click('#gymAction');await pause(1700);await click('#gymExit');cap('First clears reward permanent faceplate mastery.');await pause(1500);

  },{max:32});
 await clip('05-abilities','Unleash your spirit','Training mode lets you practice each move.',async()=>{
    await p.locator('#mode').selectOption('training');await click('#enterBattle');await pause(800);await click('#launch');await pause(300);
    await waitEnabled('#special',5000);cap('BURST — fast, affordable and easy to charge.');await click('#special');await pause(1400);
    await waitEnabled('#dark',9000);cap('DARK — exclusive to Dark fusion wheels.');await click('#dark');await ready('#aimPanel');const r=await p.locator('#arena').boundingBox();await p.mouse.click(r.x+r.width*.70,r.y+r.height*.42);cap('Tap a landing point, then Confirm target.');await pause(900);await click('#confirmAim');await pause(1900);
    if(!await p.locator('#raw').isEnabled()){if(await p.locator('#result').isVisible()||Number((await p.locator('#playerHP').innerText()).replace('%',''))<25){await click('#reset');await click('#launch');}}
    await waitEnabled('#raw',10000).catch(async()=>{await click('#reset');await click('#launch');await waitEnabled('#raw',5000);});
    cap('RAW — the strongest move, at full charge.');await click('#raw');await pause(2200);
  },{w:650,h:940,max:32,query:'mode=training&core=dark&screen=battle'});

}
(async()=>{try{await sleep(500);browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});if(game==='evolutia')await evolutia();else await spinfinity();}finally{await browser?.close();server.kill();}})().catch(e=>{console.error(e);process.exitCode=1;});
