// Capture actual browser gameplay. Requires npm ci, Playwright Chromium and ffmpeg.
'use strict';
const {chromium}=require('@playwright/test');
const {mkdtempSync,mkdirSync,readFileSync,writeFileSync,copyFileSync,rmSync,statSync}=require('node:fs');
const {spawn,execFileSync}=require('node:child_process');
const os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),games=require('../games.json'),showcases=require('../showcases.json');
const work=mkdtempSync(path.join(os.tmpdir(),'obsidian-record-')),raw=path.join(work,'raw'),out=path.join(work,'demos');
for(const dir of [raw,out,path.join(out,'previews'),path.join(out,'posters')])mkdirSync(dir,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pause=(p,ms=750)=>p.waitForTimeout(ms);
const click=(p,s)=>p.locator(s).click();
const ff=(args)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
const probe=p=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',p],{encoding:'utf8'}));
const base='http://127.0.0.1:8765';
const python=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
const videos={};
async function poster(p,slug){await p.screenshot({path:path.join(out,'posters',slug+'.jpg'),type:'jpeg',quality:85});}
async function clickAndPause(p,s,ms=750){await click(p,s);await pause(p,ms);}
async function castChain(p,tiles){await p.locator('#tapMode').check();for(const i of tiles){await p.locator('#board .tile').nth(i).click();await pause(p,100);}await clickAndPause(p,'#commit',850);}
async function record(browser,slug,url,actions){
 const context=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:raw,size:{width:1280,height:800}},deviceScaleFactor:1,reducedMotion:'no-preference'});
 const page=await context.newPage(),video=page.video(),errors=[],missing=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&/\.(webp|png|js|css|svg)(\?|$)/.test(r.url()))missing.push(r.url()+' '+r.status());});
 page.setDefaultTimeout(15000);
 try{
  await page.goto(base+url,{waitUntil:'networkidle'});
  await page.locator('main').waitFor({state:'visible'});await pause(page,900);
  await actions(page);
  await pause(page,1250);
  assert.deepEqual(errors,[],slug+' JS errors');assert.deepEqual(missing,[],slug+' missing assets');
 } finally {await context.close();}
 const input=await video.path(),output=path.join(out,slug+'.mp4');
 ff(['-ss','1.0','-i',input,'-an','-vf','scale=1152:720:flags=lanczos,fps=20,setsar=1','-c:v','libx264','-threads','2','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',output]);
 const meta=probe(output);assert(Number(meta.format.duration)>4,slug+' capture too short');
 videos[slug]={seconds:Number(meta.format.duration),bytes:statSync(output).size};
 console.log('CAPTURED',slug,videos[slug]);
}
async function interfaceScene(p){
 await p.locator('#games article').first().waitFor();await p.locator('#games .cover img').first().evaluate(img=>img.decode());
 assert(await p.locator('#games .play').evaluateAll(links=>links.length===6&&links.every(a=>a.getBoundingClientRect().bottom<=innerHeight+1)), 'All six Play buttons must be visible in the desktop lobby');
 await poster(p,'arcade-interface');
 for(const theme of ['cyber','steam','future','retro','aether','cosmic','monolith','obsidian']){await p.locator('#theme').selectOption(theme);await pause(p,800);}
 await p.locator('#library').scrollIntoViewIfNeeded();await pause(p,800);
 await clickAndPause(p,'button[data-layout="cabinet"]',1300);
 await clickAndPause(p,'button[data-layout="library"]',800);
 await p.locator('#search').fill('Paradox');await pause(p,1100);
 await p.locator('#search').fill('');await clickAndPause(p,'button[data-mode="developer"]',1200);
 await p.locator('#theme').selectOption('obsidian');await pause(p,900);
}
async function chainbound(p){
 await p.locator('#heroIcon .hero-idle').evaluate(img=>img.decode());await p.locator('#enemyIcon .beast-sprite').evaluate(img=>img.decode());
 await p.locator('#board').scrollIntoViewIfNeeded();await poster(p,'chainbound');
 await castChain(p,[10,6,7,8,12,13,14,19,23]);await castChain(p,[5,10,6,12,13]);await castChain(p,[3,9,14,19]);
 await clickAndPause(p,'#ultimate',1500);
 await p.locator('#next').waitFor({state:'visible'});await pause(p,900);await clickAndPause(p,'#next',850);
 assert.equal(await p.locator('#stage').textContent(),'2');
}
async function evolutia(p){
 await p.locator('#creatureArt').evaluate(img=>img.decode());await clickAndPause(p,'#worldTab',1400);
 await p.locator('#worldPlayerArt').evaluate(img=>img.decode());await poster(p,'evolutia');
 const before=await p.locator('#worldPlayer').getAttribute('style');
 await p.keyboard.down('d');await pause(p,2200);await p.keyboard.up('d');
 await p.keyboard.down('s');await pause(p,1600);await p.keyboard.up('s');await pause(p,600);
 assert.notEqual(await p.locator('#worldPlayer').getAttribute('style'),before,'Companion did not move');
 await clickAndPause(p,'#worldMapToggle',1300);await clickAndPause(p,'#worldMapToggle',900);
 await clickAndPause(p,'#worldMenuToggle',1600);
}
async function hive(p){
 await p.waitForFunction(()=>document.querySelector('#artStatus').hidden);await poster(p,'hive-protocol');
 await pause(p,2800);await clickAndPause(p,'#underground',2500);
 await clickAndPause(p,'#menuToggle',800);await clickAndPause(p,'button[data-mode="expand"]',1000);await clickAndPause(p,'#menuClose',850);
 await clickAndPause(p,'#surface',2200);await clickAndPause(p,'#speed',1300);
}
async function numeria(p){
 await p.waitForFunction(()=>document.querySelector('#game').dataset.numeriaReady==='true');
 await clickAndPause(p,'#menuToggle',600);await p.locator('#heroSelect').selectOption('geometer');await p.locator('#colorSelect').selectOption('moon');await p.locator('#difficulty').selectOption('easy');await clickAndPause(p,'#startTrial',900);
 await poster(p,'numeria');
 for(let i=0;i<3;i++){
  if(await p.locator('#reward').isVisible())break;
  const sol=await p.evaluate(()=>{const R=NumeriaRules,h=[...document.querySelectorAll('#hand button')].map(b=>R.rat(Number(b.textContent))),t=R.rat(Number(document.querySelector('#target').textContent));return R.solve(h,R.kingdoms[0],t,false);});
  assert(sol,'No attainable Numeria target');
  for(const j of sol.picks){await p.locator('#hand button').nth(j).click();await pause(p,220);}
  await p.locator('#operators').getByRole('button',{name:sol.ops[0],exact:true}).click();await pause(p,550);
  assert.match(await p.locator('#preview').textContent(),/EXACT RESONANCE/);
  await clickAndPause(p,'#cast',1300);
 }
 assert.notEqual(await p.locator('#score').textContent(),'0');
}
async function paradox(p){
 await p.locator('.player .head').waitFor();await poster(p,'paradox');
 for(let i=0;i<2;i++){
  if(await p.locator('#next').isVisible())break;
  await clickAndPause(p,'#hint',550);
  const txt=await p.locator('#status').textContent(),dir=['UP','LEFT','DOWN','RIGHT'].findIndex(x=>txt.includes(x));
  assert(dir>=0,txt);await clickAndPause(p,'[data-dir="'+dir+'"]',1250);
  await p.waitForFunction(()=>!document.querySelector('button[data-dir="0"]').disabled||!document.querySelector('#next').hidden);
 }
 assert.match(await p.locator('#status').textContent(),/REALITY RESTORED/);await pause(p,1000);
 await p.locator('#select').selectOption('9');await pause(p,1600);await clickAndPause(p,'[data-power="pulse"]',1400);
 await p.locator('#select').selectOption('30');await pause(p,1300);
}
async function spinfinity(p){
 await p.locator('#stadium').selectOption('astral');await clickAndPause(p,'#garageTab',900);
 await p.locator('#buildArt').evaluate(img=>img.decode());
 await p.locator('#build').selectOption('control');await p.locator('#pilot').selectOption('noa');await p.locator('#burstSelect').selectOption('pulse');
 await pause(p,1100);await clickAndPause(p,'#shopTab',500);await p.getByRole('button',{name:'Buy and equip Aero Wings'}).click();await clickAndPause(p,'#setupTab',650);await clickAndPause(p,'#enterBattle',900);
 for(const id of ['special','dark','raw','functionAction'])assert(await p.locator('#'+id).isVisible(),id+' missing');
 await poster(p,'spinfinity');await p.keyboard.press('d');await p.locator('#readyPrompt').waitFor({state:'hidden'});await pause(p,400);await clickAndPause(p,'#special',1000);
 await p.keyboard.press('ArrowRight');await pause(p,250);
 assert.equal(await p.locator('#dashes').textContent(),'1','Arrow dash did not trigger');
 await p.waitForFunction(()=>document.getElementById('dashStatus').textContent==='Dash ready');
 await p.locator('#arena').click({position:{x:100,y:100}});await pause(p,650);
 assert.equal(await p.locator('#dashes').textContent(),'2','Mouse dash did not trigger');
 await p.waitForFunction(()=>document.getElementById('dashStatus').textContent==='Dash ready');
 await p.keyboard.press('s');await pause(p,600);
 assert.equal(await p.locator('#dashes').textContent(),'3','WASD dash did not trigger');
 assert.equal(await p.locator('#abilities').textContent(),'1');
 await p.locator('#functionAction').click();await pause(p,700);
}
function buildTrailer(){
 const parts=[],font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
 function title(text,sub,seconds){const f=path.join(work,'title'+parts.length+'.mp4');ff(['-f','lavfi','-i','color=c=0x101722:s=1152x720:r=20','-t',String(seconds),'-vf','drawtext=fontfile='+font+':text='+text+':fontsize=52:fontcolor=white:x=(w-tw)/2:y=298,drawtext=fontfile='+font+':text='+sub+':fontsize=22:fontcolor=0x8de8d7:x=(w-tw)/2:y=379','-an','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-crf','24',f]);parts.push(f);}
 title('OBSIDIAN ARCADE','Six original games. Play the logic.',2.5);
 for(const g of games){
  const f=path.join(work,g.slug+'.mp4'),seconds=Math.min(5,Math.max(2,videos[g.slug].seconds-2));
  ff(['-ss','1.5','-i',path.join(out,g.slug+'.mp4'),'-t',String(seconds),'-vf','scale=1152:640:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1152:720:(ow-iw)/2:0:color=0x101722,drawbox=x=0:y=640:w=iw:h=80:color=0x101722:t=fill,drawtext=fontfile='+font+':text='+g.title+'  V'+g.version+':fontsize=32:fontcolor=white:x=40:y=660','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','24','-pix_fmt','yuv420p',f]);parts.push(f);
 }
 title('PLAY. EXPLORE. DISCOVER.','tybent18.github.io/Obsidian-Arcade/',2.5);
 const list=path.join(work,'concat.txt');writeFileSync(list,parts.map(p=>"file '"+p+"'").join('\n'));
 const dest=path.join(out,'arcade-collection.mp4');ff(['-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',dest]);videos['arcade-collection']={seconds:Number(probe(dest).format.duration),bytes:statSync(dest).size};
 // Actual gameplay still, not a generated mock-up.
 copyFileSync(path.join(out,'posters','chainbound.jpg'),path.join(out,'posters','arcade-collection.jpg'));
}
function previews(){
 for(const {slug} of showcases){
  const src=path.join(out,slug+'.mp4'),gif=path.join(out,'previews',slug+'.gif'),duration=videos[slug].seconds;
  const factor=slug==='arcade-collection'?Math.max(1,duration/12):Math.max(1,duration/10);
  for(const width of [480,360,280]){
   ff(['-i',src,'-an','-filter_complex_threads','1','-filter_complex','[0:v]setpts=(PTS-STARTPTS)/'+factor+',fps=8,scale='+width+':-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-t','12','-loop','0',gif]);
   if(statSync(gif).size<=3000000)break;
  }
  assert(statSync(gif).size<=3000000,slug+' GIF too large');
  ff(['-i',src,'-f','null','-']);ff(['-i',gif,'-f','null','-']);
  const meta=probe(src);assert(meta.streams.some(s=>s.codec_name==='h264'));assert(!meta.streams.some(s=>s.codec_type==='audio'));
  assert(Number(probe(gif).streams[0].nb_frames)>1||Number(probe(gif).format.duration)>1);
  assert(statSync(src).size<100000000);
 }
}
async function main(){
 try{
  for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{};if(i===59)throw Error('HTTP server did not start');await sleep(250);}
  const browser=await chromium.launch({headless:true});
  try{
   await record(browser,'chainbound','/games/chainbound/index.html?tour=1',chainbound);
   await record(browser,'evolutia','/games/evolutia/index.html?tour=1',evolutia);
   await record(browser,'hive-protocol','/games/hive-protocol/index.html?tour=1',hive);
   await record(browser,'numeria','/games/numeria/index.html?tour=1',numeria);
   await record(browser,'paradox','/games/paradox/index.html?tour=1',paradox);
   await record(browser,'spinfinity','/games/spinfinity/index.html?tour=1&mode=training',spinfinity);
   // Publish the newly captured game posters to the temporary checkout before recording
   // the lobby, never display a previous Spinfinity version in the new interface.
   const source=process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
   mkdirSync(path.join(root,'demos','posters'),{recursive:true});
   for(const g of games){copyFileSync(path.join(out,'posters',g.slug+'.jpg'),path.join(root,'demos','posters',g.slug+'.jpg'));}
   writeFileSync(path.join(root,'demos','recordings.json'),JSON.stringify({sourceCommit:source,recordings:games.map(g=>({slug:g.slug,version:g.version,...videos[g.slug]}))}));
   await record(browser,'arcade-interface','/?tour=1',interfaceScene);
  }finally{await browser.close();}
  buildTrailer();previews();
  const source=process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
  writeFileSync(path.join(out,'recordings.json'),JSON.stringify({sourceCommit:source,capturedAt:new Date().toISOString(),audio:'none',method:'Playwright Chromium browser gameplay',recordings:showcases.map(s=>({slug:s.slug,version:games.find(g=>g.slug===s.slug)?.version||null,...videos[s.slug]}))},null,2)+'\n');
  for(const sub of ['previews','posters'])mkdirSync(path.join(root,'demos',sub),{recursive:true});
  for(const s of showcases)for(const f of [s.slug+'.mp4','previews/'+s.slug+'.gif','posters/'+s.slug+'.jpg'])copyFileSync(path.join(out,f),path.join(root,'demos',f));
  copyFileSync(path.join(out,'recordings.json'),path.join(root,'demos','recordings.json'));
  console.log('All 8 recordings, GIFs, stills, and provenance validated.');
 }finally{python.kill();rmSync(work,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
