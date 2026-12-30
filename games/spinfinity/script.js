(function(){
'use strict';
function init(){
 const C=globalThis.SpinCatalog,P=globalThis.SpinPhysics,V=globalThis.SpinVisuals,$=id=>document.getElementById(id);
 const query=new URLSearchParams(location.search),tour=query.get('tour')==='1'||globalThis.ObsidianStorage?.tour;
 function read(){if(tour)return C.fresh();try{return C.sanitize(JSON.parse(localStorage.getItem(C.storageKey)||'null'));}catch{return C.fresh();}}
 let profile=read();
 function save(){if(!tour)try{localStorage.setItem(C.storageKey,JSON.stringify(profile));}catch{/* Mode remains playable without storage. */}}
 if(tour&&query.has('stage')&&Number.isSafeInteger(Number(query.get('stage'))))profile.stage=C.clamp(Number(query.get('stage')),1,999999);
 for(const [key,dict] of [['core',C.cores],['pilot',C.pilots],['arena',C.arenas]]){const value=query.get(key);if(value&&Object.hasOwn(dict,value))profile[key]=value;}
 const canvas=$('arena'),visual=V.create(canvas),text=(id,value)=>{const el=$(id),v=String(value);if(el.textContent!==v)el.textContent=v;};
 function image(id,kind,key,alt){const src=V.path(kind,key),el=$(id);if(el.getAttribute('src')!==src)el.src=src;if(alt!==undefined)el.alt=alt;}
 const keys=Object.keys(C.cores),pilots=Object.keys(C.pilots);
 let mode=Object.hasOwn(C.modes,query.get('mode'))?query.get('mode'):'duel',rival=Object.hasOwn(C.cores,query.get('rival'))?query.get('rival'):'defense',difficulty=[1,5,12].includes(Number(query.get('difficulty')))?Number(query.get('difficulty')):1,match,matchStage=1,aim=null,pointer=null,last=0,cutinTimer=0,activeTab='setup',pendingDive=null,selectedJourneyStage=null,journeyViewCycle=null,journeyViewChapter=null;
 function journeyStage(){return C.journeySelection(profile.stage,selectedJourneyStage??profile.stage)??profile.stage;}
 function isReplay(){return mode==='duel'&&matchStage<profile.stage;}
 const slotDesc={wheel:'The fusion wheel determines your prefix, combat class, rotation and Dark eligibility. All seven starter wheels are free.',face:'Collect original emblems. Faceplates determine your main name and specialization, not combat stats.',ring:'Contact geometry changes impact and recoil.',weight:'Mass and distribution affect knockback and spin drain.',coupler:'Assembly height and the central lock change contact and burst resistance.',tip:'The tip controls traction, mobility and spin loss.',function:'Install one active mechanical function. Use it from launch without ability charge; stamina and cooldown still apply.'};
 const statsInfo=[['Attack','atk',.6,1.85, v=>v.toFixed(2)+'×'],['Mass','mass',.65,2.1,v=>v.toFixed(2)+'×'],['Spin loss','drain',.65,3.7,v=>v.toFixed(2)+'/s',true],['Speed','dash',155,365,v=>Math.round(v)],['Defense','guard',.48,1.2,v=>Math.round((1-v)*100)+'%',true],['Lock','lock',.65,1.85,v=>v.toFixed(2)+'×']];
 const shortLabels={atk:'ATK',mass:'Mass',drain:'Drain',dash:'Speed',guard:'DEF',lock:'Lock'};
 const statNodes={};
 function initStats(id){
  statNodes[id]={};
  $(id).replaceChildren(...statsInfo.map(([label,key])=>{
   const el=document.createElement('div'),name=document.createElement('span'),val=document.createElement('b');
   el.className='live-stat';el.dataset.stat=key;name.textContent=shortLabels[key];val.textContent='—';el.append(name,val);statNodes[id][key]={el,val};return el;
  }));
 }
 for(const id of ['playerStats','enemyStats','comparePlayerStats','compareEnemyStats'])initStats(id);
 function showStats(id,base,current=base){
  for(const [label,key,,,format,invert] of statsInfo){
   const {el,val}=statNodes[id][key],formatted=format(current[key]),old=format(base[key]),diff=current[key]-base[key],change=Math.abs(diff)<.0001?'':(invert?diff<0:diff>0)?'up':'down';
   if(val.textContent!==formatted)val.textContent=formatted;
   if(el.dataset.change!==change)el.dataset.change=change;
   const title=label+' · starting '+old+(change?' · current '+formatted:'');
   if(el.title!==title)el.title=title;
  }
 }
 function showEffects(t,id){
  const list=[],buff=[];
  if(t.weak>0)list.push('ATK −18%');if(t.slow>0)list.push('Speed −25%');if(t.exposed>0)list.push('DEF reduced');
  if(t.darkTime>0)buff.push('Dark Awakening '+t.darkTime.toFixed(1)+'s');if(t.darkPowerTime>0)buff.push('Absorbed ATK +'+Math.round(t.darkPower*100)+'%');if(t.spiritTime>0)buff.push('Spirit: '+C.attributes[t.spiritStat].name+' '+t.spiritTime.toFixed(1)+'s');if(t.recoverTime>0)buff.push('Recovery '+t.recoverTime.toFixed(1)+'s');if(t.guard>0)buff.push('Barrier');if(t.power>0)buff.push('Empowered');if(t.functionTime>0)buff.push(C.items.function[t.b.function].name);
  const effects=[...list,...buff];text(id,effects.length?effects.join(' · '):'No stat modifiers');
  $(id).classList.toggle('debuff',list.length>0);$(id).classList.toggle('buff',!list.length&&buff.length>0);$(id).title=effects.join(' · ');
 }
 function faceImage(id,b){const el=$(id);el.hidden=b.face==='native';if(!el.hidden){el.src=V.partArt('face',b.face);el.alt=C.items.face[b.face].name;}}
 function movesText(b){return ['burst','dark','raw'].filter(k=>b[k]).map(k=>k.charAt(0).toUpperCase()+k.slice(1)+': '+C.styles[b[k]].name).concat(b.function!=='none'?C.items.function[b.function].name:[]).join(' · ');}
 function compare(){
  for(const [t,who] of [[match.p,'Player'],[match.e,'Enemy']]){
   image('compare'+who+'Art','top',t.b.art,t.b.name);faceImage('compare'+who+'Face',t.b);text('compare'+who+'Name',t.b.name+' · '+C.types[t.b.type].label);text('compare'+who+'Moves',movesText(t.b)+(t.b.wheel==='dark'?' · Dark meter · counterclockwise':' · Spirit: '+C.attributes[C.strongest(t.b)].name+' · clockwise'));showStats('compare'+who+'Stats',t.b);
  }
 }
 function select(id,entries,selected){const el=$(id);el.replaceChildren(...entries.map(([key,label])=>{const opt=document.createElement('option');opt.value=key;opt.textContent=label;return opt;}));el.value=selected;}
 select('build',keys.map(k=>[k,C.wheels[k].name+' · '+C.types[k].label]),profile.core);select('pilot',pilots.map(k=>[k,C.pilots[k].name]),profile.pilot);select('stadium',Object.entries(C.arenas).map(([k,a])=>[k,a.name]),profile.arena);
 select('rival',keys.map(k=>[k,C.cores[k].name]),rival);const shopSlots=[['wheel','Fusion wheel'],...Object.entries(C.slots)];select('shopSlot',shopSlots,'function');
 select('faceFilter',[['all','All specializations'],...Object.entries(C.themes)],'all');
 $('shopTabs').replaceChildren(...shopSlots.map(([slot,label])=>{const btn=document.createElement('button');btn.type='button';btn.dataset.slot=slot;btn.textContent=label;btn.onclick=()=>{$('shopSlot').value=slot;text('shopMessage','');renderShop();};return btn;}));
 $('faceFilter').onchange=renderShop;$('shopGarage').onclick=()=>tab('garage',true);
 for(const id of ['burstSelect','rawSelect','darkSelect'])select(id,Object.entries(C.styles).map(([k,v])=>[k,v.name]),'ram');
 $('mode').value=mode;$('difficulty').value=String(difficulty);
 function renderGuide(){
  for(const [id,list] of [['typeGuide',Object.values(C.types).map(t=>[t.label,t.desc])],['moveGuide',Object.values(C.styles).map(t=>[t.name,t.desc])]]){
   const target=$(id);target.replaceChildren(...list.map(([label,desc])=>{const row=document.createElement('div');row.className='guide-row';const b=document.createElement('b');b.textContent=label;const s=document.createElement('span');s.textContent=desc;row.append(b,s);return row;}));
  }
 }
 renderGuide();
 function renderGarage(){
  const load=profile.loadouts[profile.core],b=C.playerBuild(profile,profile.core,load),p=C.pilots[profile.pilot],a=C.arenas[mode==='duel'?C.journey(journeyStage()).arena:profile.arena];
  $('build').value=profile.core;select('garageFace',Object.entries(C.items.face).filter(([id])=>profile.owned.includes('face:'+id)).map(([id,face])=>[id,id==='native'?C.wheels[profile.core].nativeName+' (original)':face.name]),load.face);
  text('wheelPrefix',b.prefix);text('faceIdentity',b.identity);text('assembledName',b.name);text('wheelEffect',b.wheel==='dark'?'Counterclockwise · Dark Move · hit absorption · manual Dark Awakening':'Clockwise · automatic Spirit Awakening');
  $('stadium').value=mode==='duel'?C.journey(journeyStage()).arena:profile.arena;$('stadium').disabled=mode==='duel';
  $('setupJourney').hidden=mode!=='duel';const j=C.journey(journeyStage());text('setupJourneyName',j.region.name);text('setupJourneyProgress',(j.stage<profile.stage?'Replay · ':'')+'Battle '+j.stage+' · Tile '+j.tile+'/'+j.length+(j.gate?' · Gatekeeper':''));
  $('showcase').style.setProperty('--top-color',b.color);$('buildStats').style.setProperty('--top-color',b.color);
  text('topName',b.name);text('buildClass',C.types[b.type].label.toUpperCase());text('buildTheme',C.themes[b.theme]);text('description',b.desc);const fitted=C.items.function[load.function];text('functionLabel',fitted.name);text('functionDescription',fitted.cost?fitted.desc+' '+fitted.cost+' stamina · '+fitted.cooldown+'s cooldown.':'Equip a special function in the Parts Shop to unlock a battle action.');image('buildArt','top',b.art,b.name);faceImage('buildFace',b);
  $('buildStats').replaceChildren(...statsInfo.map(([label,key,min,max,format,invert])=>{const d=document.createElement('div');d.className='part-stat';const name=document.createElement('span');name.textContent=label;const val=document.createElement('b');val.textContent=format(b[key]);const bar=document.createElement('div');bar.className='statbar';const i=document.createElement('i');i.style.width=Math.round(C.clamp(invert?(max-b[key])/(max-min):(b[key]-min)/(max-min),0,1)*100)+'%';bar.append(i);d.append(name,val,bar);return d;}));
  text('modeDesc',C.modes[mode].desc);$('rivalSetup').hidden=mode==='duel';$('difficultyField').hidden=mode!=='exhibition';image('pilotPreview','pilot',p.art,p.name);text('pilotName',p.name+' · '+p.role);text('pilotDescription',p.desc);image('arenaPreview','arena',a.art,a.name);text('arenaDescription',a.desc);
  $('burstSelect').value=load.burst;$('rawSelect').value=load.raw;$('darkField').hidden=b.type!=='dark';$('darkSelect').value=load.dark||'dive';$('darkSelect').disabled=b.type!=='dark';
  image('setupTop','top',b.art,b.name);faceImage('setupFace',b);image('setupPilot','pilot',p.art,p.name);text('setupName',b.name+' · '+C.types[b.type].label);text('setupPilotName',p.name+' · '+p.role);
  text('abilityDescription','Burst: '+C.styles[load.burst].desc+' Raw: '+C.styles[load.raw].desc+(load.dark?' Dark: '+C.styles[load.dark].desc:''));
  $('installedParts').replaceChildren(...shopSlots.map(([slot,label])=>{const row=document.createElement('div');row.className='part-row';const s=document.createElement('span');s.textContent=label;const b=document.createElement('b');b.textContent=slot==='wheel'?C.wheels[profile.core].name:C.items[slot][load[slot]].name;row.append(s,b);return row;}));
  text('masterySummary',Object.values(b.mastery).reduce((a,n)=>a+n,0)+'/70 faceplate drills cleared · '+Math.round((b.spiritRate-1)*100)+'% meter gain bonus');text('credits',profile.credits);text('wins',profile.wins);text('shopBalance',profile.credits+' credits');renderPoints(b);
 }
 function renderPoints(b){
  const available=C.availablePoints(profile),load=profile.loadouts[profile.core];text('pointBalance',available);text('focusDescription',b.wheel==='dark'?'Dark Awakening amplifies ': 'Spirit amplifies your strongest normalized stat: ');text('strongestStat',b.wheel==='dark'?'Attack and absorption':C.attributes[C.strongest(b)].name);
  $('pointRows').replaceChildren(...statsInfo.map(([label,key,,,format])=>{
   const row=document.createElement('div');row.className='point-row';const name=document.createElement('span');name.textContent=label;
   const value=document.createElement('b');value.textContent=format(b[key]);
   const minus=document.createElement('button'),plus=document.createElement('button'),count=document.createElement('span');
   for(const [button,delta,sign] of [[minus,-1,'−'],[plus,1,'+']]){button.type='button';button.textContent=sign;button.setAttribute('aria-label',(delta>0?'Add ':'Remove ')+label+' point');button.onclick=()=>{if(match.state!=='battle'&&C.allocate(profile,profile.core,key,delta)){save();setup();}};}
   const n=load.points[key]||0;count.textContent=n+'/'+C.pointCap;minus.disabled=n===0;plus.disabled=available<1||n>=C.pointCap||C.build(profile.core,load)[key]===C.build(profile.core,{...load,points:{...load.points,[key]:n+1}})[key];
   row.append(name,value,minus,count,plus);return row;
  })); 
 }
 function statChange(key,delta){
  const label=({atk:'ATK',mass:'Mass',drain:'Spin loss',dash:'Speed',guard:'Defense',lock:'Lock',height:'Height',friction:'Grip'})[key]||key;
  const inverted=['guard','drain'].includes(key),v=key==='guard'?-delta*100:delta,sign=v>0?'+':'−',amount=key==='dash'?Math.round(Math.abs(v)):key==='guard'?Math.round(Math.abs(v)*10)/10:Math.abs(v).toFixed(2);
  return {label:label+' '+sign+amount+(key==='guard'?'pp':key==='drain'?'/s':''),good:inverted?delta<0:delta>0};
 }
 function renderWheelShop(){
  const old=profile.loadouts[profile.core],base=C.playerBuild(profile,profile.core,old);
  $('shopItems').replaceChildren(...Object.entries(C.wheels).map(([id,wheel])=>{
   const card=document.createElement('article');card.className='shop-card with-art'+(id===profile.core?' equipped':'');const img=document.createElement('img');img.src=V.path('top',id);img.alt=wheel.name;const d=document.createElement('div'),h=document.createElement('h3'),desc=document.createElement('p'),chips=document.createElement('div'),price=document.createElement('p'),btn=document.createElement('button');
   const next=C.playerBuild(profile,id,{...profile.loadouts[id],face:old.face});h.textContent=wheel.name;desc.textContent=next.name+' · '+(id==='dark'?'Counterclockwise · Dark Move · absorption':'Clockwise · '+C.types[id].desc);chips.className='part-chips';
   for(const key of Object.keys(C.attributes)){const delta=next[key]-base[key];if(Math.abs(delta)<.0001)continue;const c=statChange(key,delta),chip=document.createElement('span');chip.textContent=c.label;chip.className=c.good?'positive':'negative';chips.append(chip);}
   price.className='price';price.textContent=id===profile.core?'EQUIPPED':'FREE · OWNED';d.append(h,desc,chips,price);btn.type='button';btn.className='secondary';btn.textContent=id===profile.core?'Equipped':'Equip';btn.disabled=id===profile.core||match.state==='battle';btn.setAttribute('aria-label',(id===profile.core?'Equipped ':'Equip ')+wheel.name);btn.onclick=()=>{if(match.state!=='battle'&&C.selectWheel(profile,id)){text('shopMessage','Equipped: '+wheel.name);save();setup();}};card.append(img,d,btn);return card;
  }));
 }
 function renderShop(){
  const slot=$('shopSlot').value,load=profile.loadouts[profile.core],parts=C.items[slot];if(!parts&&slot!=='wheel')return;
  text('slotDescription',slotDesc[slot]);text('shopBalance',profile.credits+' credits');text('shopTop',C.build(profile.core,load).name);
  for(const btn of $('shopTabs').children)btn.setAttribute('aria-pressed',String(btn.dataset.slot===slot));
  $('faceFilterWrap').hidden=slot!=='face';if(slot==='wheel'){renderWheelShop();return;}const filter=$('faceFilter').value,base=C.playerBuild(profile,profile.core,load);
  const nodes=Object.entries(parts).filter(([id,part])=>slot!=='face'||filter==='all'||part.theme===filter).map(([id,part])=>{
   const owned=profile.owned.includes(slot+':'+id),equipped=load[slot]===id,card=document.createElement('article');card.className='shop-card'+(equipped?' equipped':'');
   if(slot==='function'&&id!=='none'){const img=document.createElement('img');img.src=V.path('module',id);img.alt='';img.loading='lazy';img.onerror=()=>{img.remove();card.classList.remove('with-art');};card.classList.add('with-art');card.append(img);}
   else if(slot!=='function'){const img=document.createElement('img');img.src=V.partArt(slot,id);img.alt=part.name;card.classList.add('with-art');card.append(img);}
   const d=document.createElement('div'),h=document.createElement('h3'),desc=document.createElement('p'),price=document.createElement('p');h.textContent=part.name;desc.textContent=part.desc+(part.cost?' '+part.cost+' stamina · '+part.cooldown+'s cooldown · no charge.':'');price.className='price';price.textContent=equipped?'EQUIPPED':owned?'OWNED':part.price+' CREDITS';d.append(h,desc);
   const chips=document.createElement('div');chips.className='part-chips';
   if(slot==='face'){const chip=document.createElement('span');chip.textContent=part.theme?C.themes[part.theme]:'Original motif';const preview=document.createElement('span');preview.textContent=C.build(profile.core,{...load,face:id}).name;chips.append(chip,preview);}
   else{
    const next=C.playerBuild(profile,profile.core,{...load,[slot]:id});
    for(const key of ['atk','mass','drain','dash','guard','lock','friction','height']){const delta=next[key]-base[key];if(Math.abs(delta)<.0001)continue;const c=statChange(key,delta),chip=document.createElement('span');chip.textContent=c.label;chip.className=key==='height'||key==='friction'?'neutral':c.good?'positive':'negative';chips.append(chip);}
    if(!chips.children.length){const chip=document.createElement('span');chip.textContent=equipped?'Current part':'No stat change';chips.append(chip);}
    const intrinsic=document.createElement('small');intrinsic.className='intrinsic';intrinsic.textContent='Part specs: '+(Object.entries(part.stats).filter(([,n])=>n!==0).map(([k,n])=>statChange(k,n).label).join(' · ')||'Neutral');d.append(intrinsic);
   }
   d.append(chips,price);
   const btn=document.createElement('button');btn.type='button';btn.className=owned?'secondary':'primary';btn.dataset.part=id;btn.textContent=equipped?'Equipped':owned?'Equip':'Buy & equip';btn.disabled=equipped||(!owned&&profile.credits<part.price)||match?.state==='battle';btn.setAttribute('aria-label',(equipped?'Equipped ':owned?'Equip ':'Buy and equip ')+part.name);
   btn.onclick=()=>{if(match.state==='battle')return;const result=C.buyOrEquip(profile,slot,id);text('shopMessage',result.reason);$('shopMessage').classList.toggle('error',!result.ok);if(result.ok){save();setup();}else renderShop();};
   card.append(d,btn);return card;
  });
  $('shopItems').replaceChildren(...nodes);
 }
 function prepareJourney(stage=profile.stage){
  if(match.state==='battle'||C.journeySelection(profile.stage,stage)===null)return;
  selectedJourneyStage=stage<profile.stage?stage:null;journeyViewCycle=stage<profile.stage?C.journey(stage).cycle:null;journeyViewChapter=C.journey(stage).chapter;
  mode='duel';$('mode').value=mode;setup();tab('setup',true);
 }
 function continueJourney(){
  if(match.state!=='end'||match.result!=='win'||mode!=='duel')return;
  const next=C.nextJourneyBattle(profile.stage,matchStage);if(next===null)return;
  selectedJourneyStage=next<profile.stage?next:null;journeyViewCycle=next<profile.stage?C.journey(next).cycle:null;journeyViewChapter=C.journey(next).chapter;
  setup();$('launch').focus();
 }
 function exitJourney(){
  const replay=selectedJourneyStage!==null;
  journeyViewCycle=replay?C.journey(matchStage).cycle:null;journeyViewChapter=replay?C.journey(matchStage).chapter:null;selectedJourneyStage=null;setup();tab('journey',true);
 }
 function changeExpedition(cycle){
  const max=C.journey(profile.stage).cycle;journeyViewCycle=C.clamp(Number.isSafeInteger(cycle)?cycle:max,1,max);journeyViewChapter=journeyViewCycle===max?C.journey(profile.stage).chapter:0;renderJourney();
 }
 function renderJourney(){
  const j=C.journey(profile.stage),cycle=C.clamp(journeyViewCycle??j.cycle,1,j.cycle),chapter=C.clamp(journeyViewChapter??(cycle===j.cycle?j.chapter:0),0,C.chapterCount-1),first=(cycle-1)*C.expeditionLength+1,cleared=C.clamp(profile.stage-first,0,C.expeditionLength);
  text('journeyCycle','Expedition '+String(cycle).padStart(2,'0')+' · '+C.chapterNames[chapter]);$('chapterTabs').replaceChildren(...C.chapterNames.map((name,i)=>{const button=document.createElement('button');button.type='button';button.textContent=name;button.setAttribute('aria-pressed',String(i===chapter));button.onclick=()=>{journeyViewChapter=i;renderJourney();};return button;}));text('journeyProgress',cleared+' / '+C.expeditionLength+' tiles cleared · '+profile.wins+' victories');image('journeyCurrentArt','arena',j.arena,j.region.name);
  $('expeditionNumber').max=j.cycle;$('expeditionNumber').value=cycle;$('previousExpedition').disabled=cycle<=1;$('nextExpedition').disabled=cycle>=j.cycle;$('currentExpedition').disabled=cycle===j.cycle&&chapter===j.chapter;
  text('journeyCurrentLabel','CURRENT LOCATION · '+(j.gate?'GATEKEEPER':'TILE '+j.tile+'/'+j.length));text('journeyCurrentName',j.region.name);
  const rival=C.build(j.rival,{...C.freshLoadout(j.rival),face:j.face});text('journeyCurrentRival','Battle '+j.stage+' · '+rival.name);
  $('journeyCurrent').style.setProperty('--region-color',j.region.color);
  $('journeyMap').replaceChildren(...C.regions.filter(region=>region.chapter===chapter).map(region=>{const ri=C.regions.indexOf(region);
   const card=document.createElement('article');card.className='region-card';card.dataset.region=region.id;const regionCleared=C.clamp(cleared-region.offset,0,region.length),regionCurrent=cycle===j.cycle&&ri===j.regionIndex;card.dataset.state=regionCleared===region.length?'cleared':regionCurrent?'current':'locked';card.style.setProperty('--region-color',region.color);
   const art=document.createElement('img');art.src=V.path('arena',region.arena);art.alt='';const content=document.createElement('div');content.className='region-content';const head=document.createElement('div');head.className='region-title';const name=document.createElement('h3'),progress=document.createElement('span');name.textContent=region.name;progress.textContent=regionCleared===region.length?'CLEARED':regionCurrent?(regionCleared+'/'+region.length+' CLEARED'):'LOCKED';head.append(name,progress);const desc=document.createElement('p');desc.textContent=region.subtitle;desc.className='region-subtitle';
   const tiles=document.createElement('div');tiles.className='region-tiles';tiles.style.setProperty('--tile-count',region.length);if(region.length>5)tiles.classList.add('long-route');
   for(let i=0;i<region.length;i++){
    const stage=first+region.offset+i,state=stage<profile.stage?'cleared':stage===profile.stage?'current':'locked',gate=i===region.length-1,node=document.createElement('button'),label=document.createElement('span'),number=document.createElement('b');
    node.type='button';node.className='route-tile';node.dataset.stage=stage;node.dataset.state=state;node.dataset.gate=String(gate);node.disabled=state==='locked';node.setAttribute('aria-label','Battle '+stage+(gate?' gatekeeper':'')+' · '+state+(state==='cleared'?' · Replay':''));if(state==='current')node.setAttribute('aria-current','step');node.onclick=()=>prepareJourney(stage);
    number.textContent=state==='cleared'?String(stage):gate?'◆':String(stage);label.textContent=state==='cleared'?(gate?'✓ Gate':'✓ Replay'):gate?'Gate':state==='current'?'Next':String(stage);node.append(number,label);tiles.append(node);
   }
   const gateStage=first+region.offset+region.length-1,mission=C.missionFor(gateStage),bonus=document.createElement('button');bonus.className='mission-tile';bonus.type='button';bonus.disabled=!C.missionUnlocked(profile,gateStage);bonus.textContent=C.missionCleared(profile,gateStage)?'✓ Bonus trial cleared · Replay':bonus.disabled?'🔒 Bonus trial · clear gate first':'Bonus trial ↗  +'+mission.credits+' credits · +'+mission.points+' points';bonus.dataset.mission=gateStage;bonus.onclick=()=>{tab('gyms');gymUI.startMission(gateStage);};content.append(head,desc,tiles,bonus);card.append(art,content);return card;
  }));
 }
 const screens=['journey','setup','garage','shop','gyms','guide'];
 function tab(target,focus=false){
  if(activeTab==='gyms'&&target!=='gyms')gymUI.leave();if(activeTab==='battle'&&target!=='battle')exitImmersive();activeTab=target;document.body.dataset.screen=target;
  const battle=target==='battle';$('battlePanel').hidden=!battle;$('menuPanels').hidden=battle;
  for(const id of screens){const selected=id===target;$(id+'Tab').setAttribute('aria-selected',String(selected));$(id+'Tab').tabIndex=selected?0:-1;$(id+'Panel').hidden=!selected;}
  if(target==='gyms')gymUI.show();if(target==='shop')renderShop();if(target==='journey')renderJourney();if(focus&&!battle)$(target+'Tab').focus();
  window.scrollTo({top:0,behavior:'auto'});
 }
 for(const id of screens)$(id+'Tab').onclick=()=>tab(id);
 $('openJourney').onclick=()=>tab('journey',true);$('journeyPlay').onclick=()=>prepareJourney();
 $('previousExpedition').onclick=()=>changeExpedition(Number($('expeditionNumber').value)-1);$('nextExpedition').onclick=()=>changeExpedition(Number($('expeditionNumber').value)+1);$('currentExpedition').onclick=()=>changeExpedition(C.journey(profile.stage).cycle);$('expeditionNumber').onchange=()=>changeExpedition(Number($('expeditionNumber').value));
 $('openGyms').onclick=$('garageGyms').onclick=()=>tab('gyms',true);$('openShop').onclick=()=>tab('shop',true);$('editLoadout').onclick=()=>tab('garage',true);
 $('enterBattle').onclick=()=>{setup();tab('battle');$('launch').focus();};
 $('leaveBattle').onclick=()=>{if(mode==='duel'&&match.result==='win'){exitJourney();return;}setup();tab('setup',true);};
 document.querySelector('.workbench-nav').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=screens.indexOf(activeTab);tab(e.key==='Home'?screens[0]:e.key==='End'?screens[screens.length-1]:screens[(i+(e.key==='ArrowLeft'?screens.length-1:1))%screens.length],true);});
 $('shopSlot').onchange=()=>{text('shopMessage','');renderShop();};
 function setup(){
  matchStage=mode==='duel'?journeyStage():mode==='exhibition'?difficulty:1;
  const j=C.journey(matchStage),chosen=profile.core,own=C.playerBuild(profile,chosen,profile.loadouts[chosen]),enemyId=mode==='duel'?j.rival:rival;
  const rivalLoad=C.freshLoadout(enemyId);if(mode==='duel')rivalLoad.face=j.face;
  if(mode!=='training'&&matchStage>=12){const upgrade={attack:['trident','coreballast','striker','sprint'],defense:['fortress','dense','reinforced','anchor'],stamina:['smooth','flywheel','low','bearing'],speed:['cyclone','light','mid','sprint'],balance:['crescent','coreballast','flex','hybrid'],control:['prism','perimeter','flex','pivot'],dark:['hammer','coreballast','striker','hybrid']}[enemyId];['ring','weight','coupler','tip'].forEach((slot,i)=>rivalLoad[slot]=upgrade[i]);const b=C.build(enemyId,rivalLoad);rivalLoad.points[C.strongest(b)]=Math.min(10,Math.floor(matchStage/3));}
  if(mode!=='training'&&matchStage>=5)rivalLoad.function=({attack:'horns',defense:'shield',stamina:'gyro',speed:'wings',balance:'springs',control:'thorns',dark:'horns'})[enemyId];
  match=P.make({player:own,rival:C.build(enemyId,rivalLoad),arena:mode==='duel'?j.arena:profile.arena,mode,stage:matchStage});
  visual.reset();aim=null;pointer=null;pendingDive=null;$('aimPanel').hidden=true;clearTimeout(cutinTimer);$('cutin').classList.remove('show');$('result').hidden=true;$('battlePanel').dataset.journeyWin='false';text('reset','Reset bout');$('readyPrompt').hidden=false;
  const enemyPilot=Object.values(C.pilots).find(v=>v.core===enemyId);
  image('playerPortrait','pilot',C.pilots[profile.pilot].art,C.pilots[profile.pilot].name);image('enemyPortrait','pilot',enemyPilot.art,enemyPilot.name);image('playerTop','top',chosen,own.name);image('enemyTop','top',enemyId,match.e.b.name);
  text('playerPilot',C.pilots[profile.pilot].name);text('enemyPilot',mode==='training'?'Training dummy':'Rival · '+enemyPilot.name);text('playerName',own.name);text('enemyName',match.e.b.name);text('playerType',C.types[own.type].label);text('enemyType',C.types[match.e.b.type].label);$('playerCard').style.setProperty('--faction',own.color);
  text('arenaName',match.arena.name);text('modeName',mode==='duel'?(isReplay()?'Replay · ':'')+'Battle '+matchStage+(j.gate?' · Gatekeeper':''):C.modes[mode].label);document.querySelector('.arena-wrap').style.setProperty('--arena-color',match.arena.color);
  text('status',mode==='training'?'Train against a passive rival. Full charge at launch.':'Click, tap, drag, or use WASD / arrows to launch.');
  text('burstName',C.styles[own.burst].name);text('rawName',C.styles[own.raw].name);text('darkName',own.dark?C.styles[own.dark].name:'Locked');$('dark').hidden=false;$('darkMark').hidden=own.type!=='dark';
  for(const category of ['burst','dark','raw']){
   const cap=category[0].toUpperCase()+category.slice(1),card=$('enemy'+cap),style=match.e.b[category];
   card.hidden=!style;text('enemy'+cap+'Name',style?C.styles[style].name:'');card.dataset.active='false';card.dataset.ready='false';
  }
  $('enemyDarkMark').hidden=match.e.b.type!=='dark';
  const module=C.items.function[own.function];$('functionAction').hidden=false;$('functionArt').hidden=!module?.cost;
  if(module?.cost){image('functionArt','module',own.function,module.name);text('functionName',module.name);$('functionAction').style.setProperty('--module-color',module.color);$('functionAction').title=module.desc;}else{text('functionName','Not equipped');text('functionHint','Equip in Workshop');text('functionState','Locked');$('functionAction').disabled=true;$('functionAction').dataset.ready='false';$('functionAction').dataset.active='false';$('functionAction').classList.remove('active');$('functionAction').style.removeProperty('--module-color');$('functionAction').title='Equip a Special Ability module in the Workshop';}
  const enemyModule=C.items.function[match.e.b.function];$('enemyFunction').hidden=!enemyModule?.cost;
  if(enemyModule?.cost){image('enemyFunctionArt','module',match.e.b.function,enemyModule.name);text('enemyFunctionName',enemyModule.name);$('enemyFunction').style.setProperty('--module-color',enemyModule.color);$('enemyFunction').title=enemyModule.desc;}
  compare();renderJourney();
  $('setupFields').disabled=false;$('garageFields').disabled=false;$('abilityFields').disabled=false;$('launch').disabled=false;text('launch','Launch');renderGarage();renderShop();ui();
 }
 function updateMeter(id,bar,value){const val=C.clamp(value,0,100),width=val.toFixed(1)+'%';if($(bar).style.width!==width)$(bar).style.width=width;text(id,Math.ceil(val)+'%');}
 function rail(t,side){
  const enemy=side==='rival',meter=P.moveState(match,side);
  for(const category of ['burst','dark','raw']){
   const cap=category[0].toUpperCase()+category.slice(1),card=enemy?$('enemy'+cap):$(category==='burst'?'special':category);
   if(card.hidden)continue;
   if(!t.b[category]){card.disabled=true;card.dataset.active='false';card.dataset.ready='false';text(category+'Hint','Dark-class only');card.title='Dark Move requires a Dark-class top';continue;}
   const tier=P.tiers[category],staminaCost=P.abilityCost(match,category,side),recover=t.b[category]==='recover',cd=category==='burst'?meter.burstCD:category==='raw'?meter.rawCD:0;
   const ready=P.canUse(match,category,side),using=t.lastAction===category&&t.actionTime>0,cost=tier.charge+'ch · '+staminaCost+'st';
   let hint=cost;
   if(enemy&&mode==='training')hint='Practice only';
   else if(recover&&t.recoverTime>0)hint='Recover '+t.recoverTime.toFixed(1)+'s';else if(using)hint='Executing!';
   else if(category==='dark'&&meter.darkUsed)hint='Used this bout';
   else if(t.hp<=staminaCost)hint='Low stamina';
   else if(category==='dark'&&t.hp>tier.maxHP)hint='≤38% st · '+cost;
   else if(cd>0)hint=cd.toFixed(1)+'s cooldown';
   else if(ready)hint='Ready · '+cost;
   text(enemy?'enemy'+cap+'Hint':category+'Hint',hint);
   card.dataset.active=String(using||(recover&&t.recoverTime>0));card.dataset.ready=String(ready);
   card.title=(enemy?'Rival ':'')+tier.label+' · '+C.styles[t.b[category]].name+' · '+tier.charge+' charge, '+staminaCost+' stamina';
   if(!enemy)card.disabled=!!pendingDive||!ready;
  }
  const module=C.items.function[t.b.function],id=enemy?'enemyFunction':'functionAction',card=$(id);
  if(module?.cost){
   const ready=P.canUseFunction(match,side),using=t.functionTime>0;card.dataset.active=String(using);card.dataset.ready=String(ready);
   if(!enemy)card.disabled=!!pendingDive||!ready;
   card.classList.toggle('active',using);
   text(enemy?'enemyFunctionHint':'functionHint',module.cost+'st · '+module.cooldown+'s CD');
   text(enemy?'enemyFunctionState':'functionState',using?'Active '+t.functionTime.toFixed(1)+'s':t.functionCD>0?'Wait '+t.functionCD.toFixed(1)+'s':ready?'Ready':match.state==='ready'?'On launch':'Unavailable');
  }
 }
 function ui(){
  if(!match)return;
  text('stage',profile.stage);text('wins',profile.wins);text('credits',profile.credits);
  for(const [t,id] of [[match.p,'player'],[match.e,'enemy']]){
   updateMeter(id+'HP',id+'Bar',t.hp);updateMeter(id+'Lock',id+'LockBar',t.lock);
   const spirit=$(id+'Spirit'),dark=t.b.wheel==='dark',duration=dark?t.darkTime:t.spiritTime;
   $(id+'FocusWrap').classList.toggle('dark-focus',dark);text(id+'MeterLabel',dark?(duration>0?'Dark active':t.darkMeter>=100?(id==='player'?'Tap to awaken':'Dark ready'):'Dark meter'):'Spirit');
   if(duration>0){$(id+'SpiritBar').style.width=(duration/8*100)+'%';text(id+'Spirit',duration.toFixed(1)+'s');}else updateMeter(id+'Spirit',id+'SpiritBar',dark?t.darkMeter:t.spirit);
   spirit.closest('.fighter').classList.toggle('spirit-awake',!dark&&t.spiritTime>0);spirit.closest('.fighter').classList.toggle('dark-awake',dark&&t.darkTime>0);spirit.title=dark?'Dark Awakening: +25% attack and increased hit absorption':'Spirit focus: '+C.attributes[t.spiritStat].name;
   if(id==='player'){$('darkAwaken').hidden=!dark;$('darkAwaken').disabled=!!pendingDive||!P.canAwakenDark(match);$('playerFocusWrap').classList.toggle('dark-ready',P.canAwakenDark(match));}
   showStats(id+'Stats',t.b,P.effectiveStats(t));showEffects(t,id+'Effects');
  }
  $('darkFieldLabel').hidden=!P.darkField(match);
  updateMeter('chargeText','chargeBar',match.energy);updateMeter('enemyChargeText','enemyChargeBar',match.aiMoves.energy);
  const time=Math.floor(match.time);text('clock',Math.floor(time/60)+':'+String(time%60).padStart(2,'0'));
  rail(match.p,'player');rail(match.e,'rival');
  text('dashStatus',match.p.dashCD>0?'Dash '+match.p.dashCD.toFixed(1)+'s':'Dash ready');for(const d of document.querySelectorAll('[data-dir]'))d.disabled=!pendingDive&&(match.state==='end'||(match.state==='battle'&&(match.p.dashCD>0||match.p.hp<=4||match.p.leap>0)));
  for(const k of ['hits','peak','dashes','abilities'])text(k,Math.round(match.stats[k]));
 }
 function actionEvents(){
  const events=P.consume(match);visual.consume(events);
  for(const e of events){
   if(e.message)text('status',e.message);
   if(e.type==='ability'||e.type==='function'||e.type==='spirit'||e.type==='darkAwaken'){
    const cut=$('cutin');cut.style.setProperty('--move-color',e.color);if(e.type==='spirit'||e.type==='darkAwaken'){const pilot=e.side==='rival'?Object.values(C.pilots).find(p=>p.core===match.e.b.id):C.pilots[profile.pilot];image('cutinImage','pilot',pilot.art);text('cutinCategory',(e.side==='rival'?'RIVAL · ':'')+(e.type==='darkAwaken'?'DARK AWAKENING':'BLADER SPIRIT'));text('cutinName',e.type==='darkAwaken'?'Abyssal field':C.attributes[e.stat].name+' awakened');}else if(e.type==='ability'){const pilot=e.side==='rival'?Object.values(C.pilots).find(p=>p.core===match.e.b.id):C.pilots[profile.pilot];image('cutinImage','pilot',pilot.art);text('cutinCategory',(e.side==='rival'?'RIVAL · ':'')+e.category.toUpperCase()+' MOVE');text('cutinName',C.styles[e.style].name);}else{image('cutinImage','module',e.id);text('cutinCategory',(e.side==='rival'?'RIVAL · ':'')+'SPECIAL FUNCTION');text('cutinName',C.items.function[e.id].name);}cut.classList.remove('show');void cut.offsetWidth;cut.classList.add('show');clearTimeout(cutinTimer);cutinTimer=setTimeout(()=>cut.classList.remove('show'),1250);
   }
   if(e.type==='finish'){
    $('result').dataset.result=e.result;text('resultType',e.result==='win'?'VICTORY':e.result==='lose'?'DEFEAT':'DRAW');text('resultReason',e.reason);$('result').hidden=false;
    const replay=isReplay(),reward=C.award(profile,mode,e.result,matchStage),journeyWin=mode==='duel'&&e.result==='win';
    if(reward){save();const next=C.journey(profile.stage);const previous=C.journey(matchStage),transition=next.cycle!==previous.cycle||next.chapter!==previous.chapter; text('resultReward','+'+reward+' credits · +2 points · '+(transition?'NEW CHAPTER: '+next.chapterName+' · ': '')+(next.tile===1?'New location: '+next.region.name+' · Bonus trial unlocked':'Next tile '+next.tile+'/'+next.length));}
    else if(journeyWin){const next=C.nextJourneyBattle(profile.stage,matchStage);text('resultReward',replay?'Replay complete · no repeat rewards · Next battle '+next:'Journey complete · no additional rewards');}
    else text('resultReward',mode==='duel'?'Return stronger in the next attempt.':'Practice / exhibition · no credits');
    $('battlePanel').dataset.journeyWin=String(journeyWin);text('reset',journeyWin?'Exit to Journey':'Reset bout');
    $('launch').disabled=false;text('launch',journeyWin?'Next match':e.result==='lose'?'Retry bout':'New bout');
    text('resultContinue',journeyWin?'Next battle →':e.result==='lose'?'Retry bout':mode==='training'?'Continue practice':'New bout');text('resultExit',mode==='duel'?'Exit to Journey':'Exit to setup');$('resultContinue').focus({preventScroll:true});$('setupFields').disabled=false;$('garageFields').disabled=false;$('abilityFields').disabled=false;renderGarage();renderShop();renderJourney();
   }
  }
 }
 function start(dx=1,dy=-.15,strength=220){if(!P.start(match,dx,dy,strength))return;canvas.focus({preventScroll:true});$('readyPrompt').hidden=true;$('launch').disabled=true;$('setupFields').disabled=true;$('garageFields').disabled=true;$('abilityFields').disabled=true;renderShop();actionEvents();ui();}
 function move(dx,dy,strength){
 if(activeTab!=='battle')return;
 if(pendingDive){selectAim(pendingDive.x+dx*14,pendingDive.y+dy*14);return;}
 if(match.state==='ready')start(dx,dy,strength);else if(match.state==='battle'&&P.dash(match,dx,dy)){actionEvents();ui();}}
 $('launch').onclick=()=>{if(match.state==='end'){if(mode==='duel'&&match.result==='win')continueJourney();else setup();return;}start();};
 $('reset').onclick=()=>{if(mode==='duel'&&match.result==='win')exitJourney();else setup();};
 $('resultContinue').onclick=()=>{if(match.state==='end')$('launch').click();};
 $('resultExit').onclick=()=>{if(match.state!=='end')return;if(mode==='duel')exitJourney();else{setup();tab('setup',true);}};
 function selectAim(x,y){if(!pendingDive)return;const p=P.aimTarget(match,x,y);if(!p)return;Object.assign(pendingDive,p,{selected:true});$('confirmAim').disabled=false;canvas.dataset.aimX=p.x;canvas.dataset.aimY=p.y;text('status','Landing point set. Adjust or confirm your descent.');}
 function cancelAim(){pendingDive=null;pointer=null;$('aimPanel').hidden=true;text('status','Aim cancelled.');ui();}
 function confirmAim(){if(!pendingDive?.selected)return;const {x,y}=pendingDive;
  if(!P.validTarget(match,{x,y})){text('status','Choose a landing point inside the rim.');return;}
  const cat=pendingDive.category;pendingDive=null;pointer=null;$('aimPanel').hidden=true;
  if(P.ability(match,cat,{x,y})){actionEvents();ui();}
 }
 $('darkAwaken').onclick=()=>{if(activeTab==='battle'&&!pendingDive&&P.awakenDark(match)){actionEvents();ui();}};
 $('functionAction').onclick=()=>{if(activeTab!=='battle'||pendingDive)return;if(P.useFunction(match)){actionEvents();ui();}};
 $('cancelAim').onclick=cancelAim;$('confirmAim').onclick=()=>confirmAim();
 for(const [id,cat] of [['special','burst'],['raw','raw'],['dark','dark']])$(id).onclick=()=>{
  if(pendingDive||!P.canUse(match,cat)||activeTab!=='battle')return;
  if(match.p.b[cat]==='dive'){pendingDive={category:cat,x:match.p.x,y:match.p.y,selected:false};pointer=null;aim=null;$('confirmAim').disabled=true;delete canvas.dataset.aimX;delete canvas.dataset.aimY;$('aimPanel').hidden=false;canvas.focus({preventScroll:true});text('status','Click, tap or drag to aim (or use WASD / arrows), then confirm. Battle paused.');ui();return;}
  P.ability(match,cat);actionEvents();ui();
 };
 $('build').onchange=()=>{if(match.state!=='battle'&&C.selectWheel(profile,$('build').value)){save();setup();}};
 $('garageFace').onchange=()=>{if(match.state!=='battle'&&C.buyOrEquip(profile,'face',$('garageFace').value).ok){save();setup();}};
 for(const [id,key] of [['pilot','pilot'],['stadium','arena']])$(id).onchange=()=>{if(match.state==='battle')return;profile[key]=$(id).value;save();setup();};
 $('mode').onchange=()=>{if(match.state==='battle')return;mode=$('mode').value;selectedJourneyStage=null;setup();};$('rival').onchange=()=>{rival=$('rival').value;setup();};$('difficulty').onchange=()=>{difficulty=Number($('difficulty').value);setup();};
 for(const [id,category] of [['burstSelect','burst'],['rawSelect','raw'],['darkSelect','dark']])$(id).onchange=()=>{if(activeTab==='battle'||(category==='dark'&&profile.core!=='dark'))return;profile.loadouts[profile.core][category]=$(id).value;save();setup();};
 for(const d of document.querySelectorAll('[data-dir]'))d.onclick=()=>move(...d.dataset.dir.split(',').map(Number));
 function pos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.height];}
 function clearPointer(){aim=null;pointer=null;}
 function capturePointer(id){try{canvas.setPointerCapture(id);}catch{}}
 canvas.addEventListener('pointerdown',e=>{
  if(activeTab!=='battle'||match.state==='end'||pointer!==null||e.button!==0)return;
  e.preventDefault();canvas.focus({preventScroll:true});pointer=e.pointerId;capturePointer(pointer);
  const [x,y]=pos(e);if(pendingDive){selectAim(x,y);return;}aim={sx:x,sy:y,x,y};
 });
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer&&pendingDive)selectAim(...pos(e));else if(e.pointerId===pointer&&aim)[aim.x,aim.y]=pos(e);});
 canvas.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer)return;const [x,y]=pos(e);
  if(pendingDive){selectAim(x,y);clearPointer();return;}
  if(!aim){clearPointer();return;}
  const dx=x-aim.sx,dy=y-aim.sy,d=Math.hypot(dx,dy);clearPointer();
  if(d>=10)move(dx,dy,C.clamp(100+d*1.5,150,290));
  else {const tx=x-match.p.x,ty=y-match.p.y;if(Math.hypot(tx,ty)>2)move(tx,ty,220);}
 });
 canvas.addEventListener('pointercancel',clearPointer);
 canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)clearPointer();});
 window.addEventListener('blur',clearPointer);
 const directions={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
 const nativeFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
 function immersive(){return !!nativeFull()||document.body.dataset.immersive==='true'||document.body.dataset.arcadeFullscreen==='true';}
 function syncFullscreen(){const active=immersive(),b=$('fullscreen');b.setAttribute('aria-pressed',String(active));b.innerHTML=active?'⛶ <span>Exit fullscreen</span>':'⛶ <span>Fullscreen</span>';b.setAttribute('aria-label',active?'Exit fullscreen':'Fullscreen');}
 function exitImmersive(){delete document.body.dataset.immersive;delete document.body.dataset.arcadeFullscreen;const leave=document.exitFullscreen||document.webkitExitFullscreen;if(nativeFull()&&leave)Promise.resolve(leave.call(document)).catch(()=>{});syncFullscreen();document.dispatchEvent(new Event('arcadefullscreenchange'));}
 $('fullscreen').onclick=async()=>{
  if(immersive()){exitImmersive();return;}
  try{const el=document.documentElement,enter=el.requestFullscreen||el.webkitRequestFullscreen;if(!enter)throw Error('Unsupported');await enter.call(el);}
  catch{if(activeTab==='battle')document.body.dataset.immersive='true';}
  if(activeTab!=='battle'){exitImmersive();return;}syncFullscreen();document.dispatchEvent(new Event('arcadefullscreenchange'));canvas.focus({preventScroll:true});
 };
 document.addEventListener('fullscreenchange',syncFullscreen);document.addEventListener('webkitfullscreenchange',syncFullscreen);document.addEventListener('arcadefullscreenchange',syncFullscreen);
 window.addEventListener('keydown',e=>{
  if(activeTab!=='battle'||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  if(pendingDive&&e.key==='Escape'){e.preventDefault();cancelAim();return;}
  if(e.key==='Escape'&&document.body.dataset.immersive==='true'){e.preventDefault();exitImmersive();return;}
  if(e.target?.isContentEditable||['SELECT','INPUT','TEXTAREA'].includes(e.target?.tagName))return;
  if(pendingDive&&['Enter',' '].includes(e.key)&&e.target?.tagName!=='BUTTON'){e.preventDefault();confirmAim();return;}
  const action={q:'special',e:'dark',r:'raw',f:'functionAction'}[e.key.toLowerCase()];if(action&&!pendingDive&&!e.repeat){e.preventDefault();if(!$(action).disabled)$(action).click();return;}
  const dir=directions[e.key.toLowerCase()];if(dir&&match.state!=='end'){e.preventDefault();move(...dir);}
 });
 function frame(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;if(activeTab==='battle'){if(match.state==='battle'&&!pendingDive){P.tick(match,dt);actionEvents();ui();}visual.draw(match,dt,aim,pendingDive);}else if(activeTab==='gyms')gymUI.frame(dt);requestAnimationFrame(frame);}
 const gymUI=globalThis.SpinGymUI.create({getProfile:()=>profile,onReward:()=>{save();setup();},onExitMission:()=>tab('journey',true),onContinueMission:()=>{prepareJourney();tab('battle');$('launch').focus();}});
 setup();tab(query.get('screen')==='battle'?'battle':query.get('screen')==='journey'?'journey':query.get('screen')==='gyms'?'gyms':'setup');requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();


