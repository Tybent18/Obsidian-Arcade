(function(){
'use strict';
function init(){
 const C=globalThis.SpinCatalog,P=globalThis.SpinPhysics,V=globalThis.SpinVisuals,$=id=>document.getElementById(id);
 const query=new URLSearchParams(location.search),tour=query.get('tour')==='1'||globalThis.ObsidianStorage?.tour;
 function read(){if(tour)return C.fresh();try{return C.sanitize(JSON.parse(localStorage.getItem(C.storageKey)||'null'));}catch{return C.fresh();}}
 let profile=read();
 function save(){if(!tour)try{localStorage.setItem(C.storageKey,JSON.stringify(profile));}catch{/* Mode remains playable without storage. */}}
 for(const [key,dict] of [['core',C.cores],['pilot',C.pilots],['arena',C.arenas]]){const value=query.get(key);if(value&&Object.hasOwn(dict,value))profile[key]=value;}
 const canvas=$('arena'),visual=V.create(canvas),text=(id,value)=>{const el=$(id),v=String(value);if(el.textContent!==v)el.textContent=v;};
 function image(id,kind,key,alt){const src=V.path(kind,key),el=$(id);if(el.getAttribute('src')!==src)el.src=src;if(alt!==undefined)el.alt=alt;}
 const keys=Object.keys(C.cores),pilots=Object.keys(C.pilots);
 let mode=Object.hasOwn(C.modes,query.get('mode'))?query.get('mode'):'duel',rival=Object.hasOwn(C.cores,query.get('rival'))?query.get('rival'):'defense',difficulty=1,match,matchStage=1,aim=null,pointer=null,last=0,cutinTimer=0,activeTab='setup',pendingDive=null;
 const slotDesc={ring:'Contact geometry changes impact and recoil.',weight:'Mass and distribution affect knockback and spin drain.',coupler:'Assembly height and the central lock change contact and burst resistance.',tip:'The tip controls traction, mobility and spin loss.',function:'Install one active mechanical function. Use it from launch without ability charge; stamina and cooldown still apply.'};
 const statsInfo=[['Attack','atk',.6,1.85, v=>v.toFixed(2)+'×'],['Mass','mass',.65,2.1,v=>v.toFixed(2)+'×'],['Spin loss','drain',.85,3.7,v=>v.toFixed(2)+'/s',true],['Speed','dash',155,335,v=>Math.round(v)],['Defense','guard',.55,1.2,v=>Math.round((1-v)*100)+'%',true],['Lock','lock',.65,1.7,v=>v.toFixed(2)+'×']];
 function select(id,entries,selected){const el=$(id);el.replaceChildren(...entries.map(([key,label])=>{const opt=document.createElement('option');opt.value=key;opt.textContent=label;return opt;}));el.value=selected;}
 select('build',keys.map(k=>[k,C.cores[k].name+' · '+C.types[k].label]),profile.core);select('pilot',pilots.map(k=>[k,C.pilots[k].name]),profile.pilot);select('stadium',Object.entries(C.arenas).map(([k,a])=>[k,a.name]),profile.arena);
 select('rival',keys.map(k=>[k,C.cores[k].name]),rival);select('shopSlot',Object.entries(C.slots),'function');
 for(const id of ['burstSelect','rawSelect','darkSelect'])select(id,Object.entries(C.styles).map(([k,v])=>[k,v.name]),'ram');
 $('mode').value=mode;
 function renderGuide(){
  for(const [id,list] of [['typeGuide',Object.values(C.types).map(t=>[t.label,t.desc])],['moveGuide',Object.values(C.styles).map(t=>[t.name,t.desc])]]){
   const target=$(id);target.replaceChildren(...list.map(([label,desc])=>{const row=document.createElement('div');row.className='guide-row';const b=document.createElement('b');b.textContent=label;const s=document.createElement('span');s.textContent=desc;row.append(b,s);return row;}));
  }
 }
 renderGuide();
 function renderGarage(){
  const load=profile.loadouts[profile.core],b=C.build(profile.core,load),p=C.pilots[profile.pilot],a=C.arenas[profile.arena];
  $('showcase').style.setProperty('--top-color',b.color);$('buildStats').style.setProperty('--top-color',b.color);
  text('topName',b.name);text('buildClass',C.types[b.type].label.toUpperCase());text('buildTheme',C.themes[b.theme]);text('description',b.desc);const fitted=C.items.function[load.function];text('functionLabel',fitted.name);text('functionDescription',fitted.cost?fitted.desc+' '+fitted.cost+' stamina · '+fitted.cooldown+'s cooldown.':'Equip a special function in the Parts Shop to unlock a battle action.');image('buildArt','top',b.art,b.name);
  $('buildStats').replaceChildren(...statsInfo.map(([label,key,min,max,format,invert])=>{const d=document.createElement('div');d.className='part-stat';const name=document.createElement('span');name.textContent=label;const val=document.createElement('b');val.textContent=format(b[key]);const bar=document.createElement('div');bar.className='statbar';const i=document.createElement('i');i.style.width=Math.round(C.clamp(invert?(max-b[key])/(max-min):(b[key]-min)/(max-min),0,1)*100)+'%';bar.append(i);d.append(name,val,bar);return d;}));
  text('modeDesc',C.modes[mode].desc);$('rivalSetup').hidden=mode!=='exhibition';image('pilotPreview','pilot',p.art,p.name);text('pilotName',p.name+' · '+p.role);text('pilotDescription',p.desc);image('arenaPreview','arena',a.art,a.name);text('arenaDescription',a.desc);
  $('burstSelect').value=load.burst;$('rawSelect').value=load.raw;$('darkField').hidden=b.type!=='dark';$('darkSelect').value=load.dark||'dive';$('darkSelect').disabled=b.type!=='dark';
  image('setupTop','top',b.art,b.name);image('setupPilot','pilot',p.art,p.name);text('setupName',b.name+' · '+C.types[b.type].label);text('setupPilotName',p.name+' · '+p.role);
  text('abilityDescription','Burst: '+C.styles[load.burst].desc+' Raw: '+C.styles[load.raw].desc+(load.dark?' Dark: '+C.styles[load.dark].desc:''));
  $('installedParts').replaceChildren(...Object.entries(C.slots).map(([slot,label])=>{const row=document.createElement('div');row.className='part-row';const s=document.createElement('span');s.textContent=label;const b=document.createElement('b');b.textContent=C.items[slot][load[slot]].name;row.append(s,b);return row;}));
  text('credits',profile.credits);text('wins',profile.wins);text('shopBalance',profile.credits+' credits');
 }
 function renderShop(){
  const slot=$('shopSlot').value,load=profile.loadouts[profile.core],parts=C.items[slot];if(!parts)return;
  text('slotDescription',slotDesc[slot]);text('shopBalance',profile.credits+' credits');
  const nodes=Object.entries(parts).map(([id,part])=>{
   const owned=profile.owned.includes(slot+':'+id),equipped=load[slot]===id,card=document.createElement('article');card.className='shop-card'+(equipped?' equipped':'');
   if(slot==='function'&&id!=='none'){const img=document.createElement('img');img.src=V.path('module',id);img.alt='';img.loading='lazy';img.onerror=()=>{img.remove();card.classList.remove('with-art');};card.classList.add('with-art');card.append(img);}
   const d=document.createElement('div'),h=document.createElement('h3'),desc=document.createElement('p'),price=document.createElement('p');h.textContent=part.name;desc.textContent=part.desc+(part.cost?' '+part.cost+' stamina · '+part.cooldown+'s cooldown · no charge.':'');price.className='price';price.textContent=equipped?'EQUIPPED':owned?'OWNED':part.price+' CREDITS';d.append(h,desc,price);
   const btn=document.createElement('button');btn.type='button';btn.className=owned?'secondary':'primary';btn.dataset.part=id;btn.textContent=equipped?'Equipped':owned?'Equip':'Buy & equip';btn.disabled=equipped||(!owned&&profile.credits<part.price)||match?.state==='battle';btn.setAttribute('aria-label',(equipped?'Equipped ':owned?'Equip ':'Buy and equip ')+part.name);
   btn.onclick=()=>{if(match.state==='battle')return;const result=C.buyOrEquip(profile,slot,id);text('shopMessage',result.reason);$('shopMessage').classList.toggle('error',!result.ok);if(result.ok){save();setup();}else renderShop();};
   card.append(d,btn);return card;
  });
  $('shopItems').replaceChildren(...nodes);
 }
 const screens=['setup','garage','shop','guide'];
 function tab(target,focus=false){
  activeTab=target;document.body.dataset.screen=target;
  const battle=target==='battle';$('battlePanel').hidden=!battle;$('menuPanels').hidden=battle;
  for(const id of screens){const selected=id===target;$(id+'Tab').setAttribute('aria-selected',String(selected));$(id+'Tab').tabIndex=selected?0:-1;$(id+'Panel').hidden=!selected;}
  if(target==='shop')renderShop();if(focus&&!battle)$(target+'Tab').focus();
  window.scrollTo({top:0,behavior:'auto'});
 }
 for(const id of screens)$(id+'Tab').onclick=()=>tab(id);
 $('openShop').onclick=()=>tab('shop',true);$('editLoadout').onclick=()=>tab('garage',true);
 $('enterBattle').onclick=()=>{setup();tab('battle');$('launch').focus();};
 $('leaveBattle').onclick=()=>{setup();tab('setup',true);};
 document.querySelector('.workbench-nav').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=screens.indexOf(activeTab);tab(e.key==='Home'?screens[0]:e.key==='End'?screens[3]:screens[(i+(e.key==='ArrowLeft'?3:1))%4],true);});
 $('shopSlot').onchange=()=>{text('shopMessage','');renderShop();};
 function setup(){
  matchStage=mode==='duel'?profile.stage:mode==='exhibition'?difficulty:1;
  const chosen=profile.core,own=C.build(chosen,profile.loadouts[chosen]),enemyId=mode==='training'?rival:mode==='exhibition'?rival:keys[(profile.stage)%keys.length];
  match=P.make({player:own,rival:C.build(enemyId),arena:profile.arena,mode,stage:matchStage});
  visual.reset();aim=null;pointer=null;pendingDive=null;$('aimPanel').hidden=true;clearTimeout(cutinTimer);$('cutin').classList.remove('show');$('result').hidden=true;$('readyPrompt').hidden=false;
  const enemyPilot=Object.values(C.pilots).find(v=>v.core===enemyId);
  image('playerPortrait','pilot',C.pilots[profile.pilot].art,C.pilots[profile.pilot].name);image('enemyPortrait','pilot',enemyPilot.art,enemyPilot.name);image('playerTop','top',chosen,own.name);image('enemyTop','top',enemyId,match.e.b.name);
  text('playerPilot',C.pilots[profile.pilot].name);text('enemyPilot',mode==='training'?'Training dummy':'Rival · '+enemyPilot.name);text('playerName',own.name);text('enemyName',match.e.b.name);text('playerType',C.types[own.type].label);text('enemyType',C.types[match.e.b.type].label);$('playerCard').style.setProperty('--faction',own.color);
  text('arenaName',match.arena.name);text('modeName',C.modes[mode].label);document.querySelector('.arena-wrap').style.setProperty('--arena-color',match.arena.color);
  text('status',mode==='training'?'Train against a passive rival. Full charge at launch.':'Swipe in the stadium or launch to begin.');
  text('burstName',C.styles[own.burst].name);text('rawName',C.styles[own.raw].name);text('darkName',own.dark?C.styles[own.dark].name:'');$('dark').hidden=own.type!=='dark';$('darkMark').hidden=own.type!=='dark';document.querySelector('.ability-actions').classList.toggle('has-dark',own.type==='dark');
  const module=C.items.function[own.function];$('functionAction').hidden=!module?.cost;
  if(module?.cost){image('functionArt','module',own.function,module.name);text('functionName',module.name);$('functionAction').style.setProperty('--module-color',module.color);$('functionAction').title=module.desc;}
  $('setupFields').disabled=false;$('garageFields').disabled=false;$('abilityFields').disabled=false;$('launch').disabled=false;text('launch','Launch');renderGarage();renderShop();ui();
 }
 function updateMeter(id,bar,value){const val=C.clamp(value,0,100),width=val.toFixed(1)+'%';if($(bar).style.width!==width)$(bar).style.width=width;text(id,Math.ceil(val)+'%');}
 function ui(){
  if(!match)return;
  text('stage',mode==='duel'?matchStage:profile.stage);text('wins',profile.wins);text('credits',profile.credits);
  for(const [t,id] of [[match.p,'player'],[match.e,'enemy']]){updateMeter(id+'HP',id+'Bar',t.hp);updateMeter(id+'Lock',id+'LockBar',t.lock);}
  updateMeter('chargeText','chargeBar',match.energy);
  const time=Math.floor(match.time);text('clock',Math.floor(time/60)+':'+String(time%60).padStart(2,'0'));
  $('special').disabled=!!pendingDive||!P.canUse(match,'burst');$('raw').disabled=!!pendingDive||!P.canUse(match,'raw');$('dark').disabled=!!pendingDive||!P.canUse(match,'dark');
  for(const category of ['burst','dark','raw']){
   const t=P.tiers[category],cd=category==='burst'?match.burstCD:category==='raw'?match.rawCD:0;
   const cost=t.charge+' charge · '+t.cost+' stamina';
   let hint=cost;
   if(category==='dark'&&match.darkUsed)hint='Used this bout';
   else if(match.p.hp<=t.cost)hint='Low stamina · '+t.cost+' required';
   else if(category==='dark'&&match.p.hp>t.maxHP)hint='≤38% stamina · '+cost;
   else if(cd>0)hint=cd.toFixed(1)+'s cooldown · '+t.cost+' stamina';
   else if(P.canUse(match,category))hint='Ready · '+cost;
   text(category+'Hint',hint);
  }
  const module=C.items.function[match.p.b.function];
  if(module?.cost){
   $('functionAction').disabled=!!pendingDive||!P.canUseFunction(match);
   $('functionAction').classList.toggle('active',match.p.functionTime>0);
   text('functionHint',module.cost+' stamina · '+module.cooldown+'s cooldown · no charge');
   text('functionState',match.p.functionTime>0?'Active '+match.p.functionTime.toFixed(1)+'s':match.p.functionCD>0?'Wait '+match.p.functionCD.toFixed(1)+'s':P.canUseFunction(match)?'Ready':match.state==='ready'?'On launch':'Unavailable');
  }
  text('dashStatus',match.p.dashCD>0?'Dash '+match.p.dashCD.toFixed(1)+'s':'Dash ready');for(const d of document.querySelectorAll('[data-dir]'))d.disabled=!pendingDive&&(match.state==='end'||(match.state==='battle'&&(match.p.dashCD>0||match.p.hp<=4||match.p.leap>0)));
  for(const k of ['hits','peak','dashes','abilities'])text(k,Math.round(match.stats[k]));
 }
 function actionEvents(){
  const events=P.consume(match);visual.consume(events);
  for(const e of events){
   if(e.message)text('status',e.message);
   if(e.type==='ability'||e.type==='function'){
    const cut=$('cutin');cut.style.setProperty('--move-color',e.color);if(e.type==='ability'){image('cutinImage','pilot',C.pilots[profile.pilot].art);text('cutinCategory',e.category.toUpperCase()+' MOVE');text('cutinName',C.styles[e.style].name);}else{image('cutinImage','module',e.id);text('cutinCategory','SPECIAL FUNCTION');text('cutinName',C.items.function[e.id].name);}cut.classList.remove('show');void cut.offsetWidth;cut.classList.add('show');clearTimeout(cutinTimer);cutinTimer=setTimeout(()=>cut.classList.remove('show'),1250);
   }
   if(e.type==='finish'){
    $('result').dataset.result=e.result;text('resultType',e.result==='win'?'VICTORY':e.result==='lose'?'DEFEAT':'DRAW');text('resultReason',e.reason);$('result').hidden=false;
    const reward=C.award(profile,mode,e.result,matchStage);if(reward){save();text('resultReward','+'+reward+' workshop credits');}else text('resultReward',mode==='duel'?'Return stronger in the next attempt.':'Practice / exhibition · no credits');
    $('launch').disabled=false;text('launch',mode==='duel'&&e.result==='win'?'Next rival':e.result==='lose'?'Retry bout':'New bout');$('setupFields').disabled=false;$('garageFields').disabled=false;$('abilityFields').disabled=false;renderGarage();renderShop();
   }
  }
 }
 function start(dx=1,dy=-.15,strength=220){if(!P.start(match,dx,dy,strength))return;$('readyPrompt').hidden=true;$('launch').disabled=true;$('setupFields').disabled=true;$('garageFields').disabled=true;$('abilityFields').disabled=true;renderShop();actionEvents();ui();}
 function move(dx,dy,strength){
 if(activeTab!=='battle')return;
 if(pendingDive){const x=pendingDive.x+dx*14,y=pendingDive.y+dy*14,d=Math.hypot(x-180,y-180),r=match.arena.radius-5;pendingDive.x=d>r?180+(x-180)*r/d:x;pendingDive.y=d>r?180+(y-180)*r/d:y;return;}
 if(match.state==='ready')start(dx,dy,strength);else if(match.state==='battle'){P.dash(match,dx,dy);actionEvents();ui();}}
 $('launch').onclick=()=>{if(match.state==='end'){setup();return;}start();};
 $('reset').onclick=()=>setup();
 function cancelAim(){pendingDive=null;$('aimPanel').hidden=true;text('status','Aim cancelled.');ui();}
 function confirmAim(x=pendingDive?.x,y=pendingDive?.y){if(!pendingDive)return;
  if(!P.validTarget(match,{x,y})){text('status','Choose a landing point inside the rim.');return;}
  const cat=pendingDive.category;pendingDive=null;$('aimPanel').hidden=true;
  if(P.ability(match,cat,{x,y})){actionEvents();ui();}
 }
 $('functionAction').onclick=()=>{if(activeTab!=='battle'||pendingDive)return;if(P.useFunction(match)){actionEvents();ui();}};
 $('cancelAim').onclick=cancelAim;$('confirmAim').onclick=()=>confirmAim();
 for(const [id,cat] of [['special','burst'],['raw','raw'],['dark','dark']])$(id).onclick=()=>{
  if(!P.canUse(match,cat)||activeTab!=='battle')return;
  if(match.p.b[cat]==='dive'){pendingDive={category:cat,x:180,y:180};$('aimPanel').hidden=false;canvas.focus({preventScroll:true});text('status','Choose your landing point. Battle paused.');ui();return;}
  P.ability(match,cat);actionEvents();ui();
 };
 for(const [id,key] of [['build','core'],['pilot','pilot'],['stadium','arena']])$(id).onchange=()=>{if(match.state==='battle')return;profile[key]=$(id).value;save();setup();};
 $('mode').onchange=()=>{if(match.state==='battle')return;mode=$('mode').value;setup();};$('rival').onchange=()=>{rival=$('rival').value;setup();};$('difficulty').onchange=()=>{difficulty=Number($('difficulty').value);setup();};
 for(const [id,category] of [['burstSelect','burst'],['rawSelect','raw'],['darkSelect','dark']])$(id).onchange=()=>{if(activeTab==='battle'||(category==='dark'&&profile.core!=='dark'))return;profile.loadouts[profile.core][category]=$(id).value;save();setup();};
 for(const d of document.querySelectorAll('[data-dir]'))d.onclick=()=>move(...d.dataset.dir.split(',').map(Number));
 function pos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.height];}
 canvas.addEventListener('pointerdown',e=>{if(pendingDive&&e.button===0){const [x,y]=pos(e);confirmAim(x,y);return;}if(match.state==='end'||pointer!==null||e.button!==0)return;const [x,y]=pos(e);pointer=e.pointerId;aim={sx:x,sy:y,x,y};canvas.setPointerCapture(pointer);});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer&&aim)[aim.x,aim.y]=pos(e);});
 canvas.addEventListener('pointerup',e=>{if(e.pointerId!==pointer||!aim)return;const [x,y]=pos(e),dx=x-aim.sx,dy=y-aim.sy,d=Math.hypot(dx,dy);aim=null;pointer=null;if(d>=10)move(dx,dy,C.clamp(100+d*1.5,150,290));});
 canvas.addEventListener('pointercancel',()=>{aim=null;pointer=null;});
 window.addEventListener('keydown',e=>{if(activeTab!=='battle')return;if(pendingDive&&e.key==='Escape'){e.preventDefault();cancelAim();return;}if(pendingDive&&['Enter',' '].includes(e.key)&&e.target.tagName!=='BUTTON'){e.preventDefault();confirmAim();return;}if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||['SELECT','INPUT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(dir){e.preventDefault();move(...dir);}});
 function frame(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;if(activeTab==='battle'){if(match.state==='battle'&&!pendingDive){P.tick(match,dt);actionEvents();ui();}visual.draw(match,dt,aim,pendingDive);}requestAnimationFrame(frame);}
 setup();tab(query.get('screen')==='battle'?'battle':'setup');requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
