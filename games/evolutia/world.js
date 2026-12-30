/* Animated 2.5D habitat UI. Simulation decisions and reward validation live in ecosystem.js/rules.js. */
(function(root){'use strict';
function create(api){
 const R=root.EvolutiaRules,E=root.EvolutiaEcosystem,H=root.EvolutiaHomestead,T=root.EvolutiaExpanse,C=root.EvolutiaCamera,$=id=>document.getElementById(id);
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const terrain=k=>'visuals/terrain-'+k+'.webp',scenic=k=>'visuals/scenic-'+k+'.webp',station=k=>'visuals/station-'+k+'.webp';
 const sprite=k=>'visuals/sprite-'+k+'.webp',prop=k=>'visuals/prop-'+k+'.webp',field=k=>'visuals/field-'+k+'.webp';
 const spotArt={berries:'berries',spring:'spring',seedling:'garden',branches:'branches'},spotText={berries:'Food · harvesting affects vegetation',spring:'Water · clean the source',seedling:'Restoration · plant more life',branches:'Materials · gather fallen branches'};
 let s=null,active=false,habitat='',objects=new Map(),selected=null,near=false,raf=0,last=0,keys=new Set(),player={x:.50,y:.72,tx:.50,ty:.72},storedPositions={},selectedFurnishing=null,menuOpen=false,facility=null,cameraMode='follow',pendingArrival=null,toastTimer=0,joy={x:0,y:0,id:null},preloaded=new Map(),mealTarget=null,lastBorder=0,route=[],routeGoal=null,lastPlan=0,areaTimer=0,regionNodes=new Map(),edges={},cameraCache='',lastSaved=0,lastSavedPoint=null,viewWidth=0,viewHeight=0,lastTransform='',visibleRegionKey='';
 const stage=$('worldStage'),panel=$('worldPanel'),playerEl=$('worldPlayer'),objectList=$('worldObjects'),surface=$('worldSurface'),menu=$('worldMenu'),facilityPanel=$('worldFacility');
 const imageTag=(src,alt='')=>'<img src="'+src+'" alt="'+esc(alt)+'">';
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),bound=(v,min,max)=>Math.max(min,Math.min(max,v));
 const place=(el,p)=>{el.style.left=(p.x*100).toFixed(3)+'%';el.style.top=(p.y*100).toFixed(3)+'%';el.style.zIndex=String(Math.round(p.y*90)+2);};
 function createRegion(h){
  const el=document.createElement('div');el.className='terrain-region';el.dataset.region=h;el.style.background=T.colors[h];
  const ground=document.createElement('div');ground.className='ground-tiles';
  el.append(ground);
  for(const g of H.neighbors(h)){const blend=document.createElement('div');blend.className='biome-blend '+g.direction;blend.style.backgroundImage='url('+terrain(g.to)+')';blend.style.setProperty('--neighbor-tone',T.colors[g.to]);el.append(blend);}
  // Vector paths stay crisp without allocating a full-region bitmap.
  const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
  const paths=svg('svg');paths.setAttribute('class','terrain-trails');paths.setAttribute('viewBox','0 0 1 1');
  paths.setAttribute('fill','none');paths.setAttribute('stroke-linecap','round');paths.setAttribute('aria-hidden','true');
  const trail=(from,to,curve,width)=>{
   for(const [color,factor] of [['rgba(58,40,22,.10)',1.65],['rgba(237,210,157,.29)',1],['rgba(246,225,182,.09)',.48]]){
    const path=svg('path');path.setAttribute('d',`M${from.x} ${from.y} Q${curve.x} ${curve.y} ${to.x} ${to.y}`);
    path.setAttribute('stroke',color);path.setAttribute('stroke-width',width*factor);paths.append(path);
   }
  };
   const hub={x:.50,y:.54};for(const g of H.neighbors(h)){const q=T.gatePoint(g);trail(hub,q,{x:(hub.x+q.x)/2+(g.direction==='north'||g.direction==='south'?.038:0),y:(hub.y+q.y)/2+(g.direction==='east'||g.direction==='west'?-.035:0)},.04);}
   for(const p of T.scenery(h))trail(hub,{x:p.x,y:p.y+.035},{x:p.x,y:hub.y},.022);
   for(const p of H.landmarks)trail(hub,{x:p.x,y:p.y+.04},{x:p.x,y:hub.y},.023);
  el.append(paths);
  for(const p of [...T.decorations(h),...T.scenery(h)]){const im=document.createElement('img');im.className='scenery-prop'+(p.id?' named-vista':'');im.src=scenic(p.art);im.alt='';im.draggable=false;im.style.left=p.x*100+'%';im.style.top=p.y*100+'%';im.style.width=p.size*100+'%';im.style.height=p.size*100+'%';im.style.zIndex=String(Math.floor(p.y*90)+3);if(p.flip)im.style.transform='translate(-50%,-82%) scaleX(-1)';el.append(im);}
  // A few drifting motes give the painted landscape depth without adding false wildlife.
  for(let i=0;i<12;i++){const mote=document.createElement('i');mote.className='terrain-mote';mote.style.left=((i*29+17)%91+4)+'%';mote.style.top=((i*37+11)%87+5)+'%';mote.style.animationDelay=(-i*.69)+'s';el.append(mote);}
  return el;
 }
 // Mirrored 440px textures. Rebuild only at density thresholds, never on pan.
 function sizeGround(size){
  const count=Math.max(3,Math.min(13,Math.ceil(size*Math.min(2,window.devicePixelRatio||1)/440)));
  for(const region of $('worldTerrain').children){
   const ground=region.firstElementChild;
   if(ground.childElementCount===count*count)continue;
   ground.style.gridTemplateColumns=ground.style.gridTemplateRows='repeat('+count+',1fr)';
   const tiles=document.createDocumentFragment();
   for(let y=0;y<count;y++)for(let x=0;x<count;x++){
    const tile=document.createElement('img');tile.src=terrain(region.dataset.region);tile.alt='';tile.draggable=false;
    tile.style.width=tile.style.height='calc(100% + 1px)';
    tile.style.transform='scale('+(x%2?-1:1)+','+(y%2?-1:1)+')';tiles.append(tile);
   }
   ground.replaceChildren(tiles);
  }
 }
 function paintTerrain(){const world=$('worldTerrain'),near=T.adjacent(habitat),children=[];visibleRegionKey='';lastTransform='';edges=Object.fromEntries(H.neighbors(habitat).map(g=>[g.direction,true]));
  for(const a of near){if(!regionNodes.has(a.id))regionNodes.set(a.id,createRegion(a.id));const el=regionNodes.get(a.id);el.style.left=a.x*100+'%';el.style.top=a.y*100+'%';el.classList.toggle('current',a.id===habitat);children.push(el);}world.replaceChildren(...children);cameraCache='';
 }
 function camera(){if(!viewWidth||!viewHeight){viewWidth=stage.clientWidth;viewHeight=stage.clientHeight;}const r={width:viewWidth,height:viewHeight},v=C.regionLayout(r.width,r.height,player,cameraMode,T.SCALE,edges),key=v.size+'|'+r.width+'|'+r.height+'|'+cameraMode;
  if(key!==cameraCache){cameraCache=key;sizeGround(v.size);surface.style.width=v.size+'px';surface.style.height=v.size+'px';panel.style.setProperty('--entity-size',Math.max(42,Math.min(79,Math.min(r.width,r.height)*.103))*(cameraMode==='fit'?.52:1)+'px');}
  const transform='translate('+v.x.toFixed(2)+'px,'+v.y.toFixed(2)+'px)';if(transform!==lastTransform){lastTransform=transform;surface.style.transform=transform;
   const light=$('worldLight');Object.assign(light.style,{left:cameraMode==='fit'?'0px':(-v.x)+'px',top:cameraMode==='fit'?'0px':(-v.y)+'px',width:(cameraMode==='fit'?v.size:r.width)+'px',height:(cameraMode==='fit'?v.size:r.height)+'px',right:'auto',bottom:'auto'});
   const visible=T.adjacent(habitat).filter(a=>a.id===habitat||cameraMode!=='fit'&&a.x*v.size+v.x<r.width+60&&(a.x+1)*v.size+v.x> -60&&a.y*v.size+v.y<r.height+60&&(a.y+1)*v.size+v.y> -60).map(a=>a.id);const regionKey=visible.join('|');if(regionKey!==visibleRegionKey){visibleRegionKey=regionKey;for(const [id,node] of regionNodes)node.classList.toggle('offscreen',!visible.includes(id));}
   $('worldMiniPlayer').style.left=player.x*100+'%';$('worldMiniPlayer').style.top=player.y*100+'%';}
 }
 function announceArea(){const el=$('worldAreaIntro');$('worldAreaName').textContent=R.habitats[habitat].name;el.hidden=false;el.classList.remove('show');void el.offsetHeight;el.classList.add('show');clearTimeout(areaTimer);areaTimer=setTimeout(()=>{el.hidden=true;el.classList.remove('show');},2650);}
 function updateSceneryCount(){const found=T.scenery(habitat).filter(p=>s.scenery.includes(p.id)).length;$('worldScenicCount').textContent=found+' / 3 scenic landmarks discovered';}
 function setRoute(pos){route=T.route(habitat,player,pos);routeGoal={...pos};lastPlan=performance.now();const q=route[0]||player;player.tx=q.x;player.ty=q.y;return route.length>0;}
 function cancelRoute(){route=[];routeGoal=null;player.tx=player.x;player.ty=player.y;}
 function notify(message){if(!active||!message)return;const el=$('worldToast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200);}
 function resetJoy(){joy={x:0,y:0,id:null};$('worldStick').style.transform='';}
 function checkpoint(force=false){if(!s||!habitat||!api.position)return;const now=performance.now();if(force||(now-lastSaved>1600&&(!lastSavedPoint||distance(lastSavedPoint,player)>.012))){api.position(habitat,player);lastSaved=now;lastSavedPoint={x:player.x,y:player.y};}}
 function stop(){if(active)checkpoint(true);resetJoy();if(raf)cancelAnimationFrame(raf);raf=0;last=0;keys.clear();playerEl.classList.remove('walking');for(const o of objects.values())o.el.classList.remove('walking');}
 function move(p,tx,ty,dt,speed,stopAt=0){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d<=stopAt+.0006)return false;const total=Math.min(d-stopAt,dt*speed),steps=Math.max(1,Math.ceil(total/.008));let nx=p.x,ny=p.y;
  for(let i=0;i<steps;i++){const x=T.clamp(nx+dx/d*total/steps),y=T.clamp(ny+dy/d*total/steps);
   if(T.canStand(habitat,{x,y})){nx=x;ny=y;}else if(T.canStand(habitat,{x,y:ny}))nx=x;else if(T.canStand(habitat,{x:nx,y}))ny=y;else break;}
  if(Math.abs(nx-p.x)>.0002)p.el?.setAttribute('data-direction',nx<p.x?'left':'right');const moved=Math.hypot(nx-p.x,ny-p.y)>.00001;p.x=nx;p.y=ny;return moved;
 }
 function begin(){if(!raf&&active&&!menuOpen&&!facility){last=0;raf=requestAnimationFrame(frame);}}
 function choose(id){if(!objects.has(id))return;if(menuOpen)modal(null);selected=id;near=false;const o=objects.get(id);setRoute(o);keys.clear();resetJoy();$('worldDestination').hidden=true;renderDetail();markSelected();setNear(distance(player,o)<T.REACH);if(o.kind==='vista'){if(s.scenery.includes(id))notify(o.name+' · already discovered');else if(distance(player,o)>=.074)notify('Walking to '+o.name+' · discover by approaching');}else if(distance(player,o)>=T.REACH&&!o.locked)notify('Walking to '+o.name+(o.kind==='gate'?' · cross the border':' · actions appear when nearby'));}
 function clear(){selected=null;near=false;cancelRoute();markSelected();renderDetail();}
 function markSelected(){for(const [id,o] of objects){o.el.classList.toggle('selected',id===selected);o.el.setAttribute('aria-pressed',String(id===selected));}for(const b of $('worldTargets').querySelectorAll('button')){b.classList.toggle('selected',b.dataset.target===selected);b.setAttribute('aria-pressed',String(b.dataset.target===selected));}}
 function setNear(value){const o=objects.get(selected);if(o?.kind==='vista'){near=value;$('worldEncounterPanel').hidden=true;return;}if(near===value&&$('worldProximity')?.dataset.ready===String(value))return;near=value;const locked=o?.kind==='gate'&&o.locked,actions=[...$('worldActions').querySelectorAll('button')];$('worldEncounterPanel').hidden=!o||(!value&&!locked);const d=$('worldProximity');if(d){d.dataset.ready=String(value);d.className=value&&!locked?'near':'far';d.textContent=locked?'Border locked · '+R.requirement(o.to):!value?'Approaching…':actions.some(b=>b.dataset.blocked!=='true')?'Within reach · choose an interaction':'No action available right now';}for(const b of actions)b.disabled=!value||b.dataset.blocked==='true';}
 function target(pos){clear();const q=T.nearest(habitat,pos);if(!q||!setRoute(q))return;const marker=$('worldDestination');marker.style.left=q.x*100+'%';marker.style.top=q.y*100+'%';marker.hidden=false;}
 function toggleCamera(){cameraMode=cameraMode==='follow'?'fit':'follow';panel.dataset.camera=cameraMode;for(const id of ['worldMapToggle','worldViewToggle'])$(id).setAttribute('aria-pressed',String(cameraMode==='fit'));$('worldMiniLabel').textContent=cameraMode==='fit'?'Follow':'Map';$('worldViewToggle').textContent=cameraMode==='fit'?'Follow creature':'Show whole map';camera();}
 function modal(kind,landmark=null){menuOpen=kind==='menu';facility=kind==='facility'?landmark:null;const open=Boolean(menuOpen||facility);
  menu.hidden=!menuOpen;facilityPanel.hidden=!facility;$('worldMenuShade').hidden=!open;panel.dataset.menu=open?'open':'closed';$('worldMenuToggle').setAttribute('aria-expanded',String(menuOpen));for(const id of ['worldStage','worldHud','worldControls','worldEncounterPanel'])$(id).inert=open;
  if(open){stop();if(facility){$('facilityStatus').textContent='';renderFacility();$('facilityClose').focus({preventScroll:true});}else $('worldMenuClose').focus({preventScroll:true});}
  else{if(active){stage.focus({preventScroll:true});begin();}}
 }
 function openLandmark(o){if(!active||o?.kind!=='landmark'||distance(player,o)>=T.REACH+.009)return;modal('facility',o.id);}
 function transit(g){if(!g||!R.unlocked(s,g.to))return false;pendingArrival=T.transfer(player,g.direction);const next=g.to;if(!api.cross(next)){pendingArrival=null;return false;}lastBorder=performance.now();return true;}
 function doAction(b){const o=objects.get(selected);if(!b||b.disabled||!o||distance(player,o)>=T.REACH+.009)return;if(o.kind==='landmark')openLandmark(o);else if(o.kind==='gate')setRoute(o);else if(o.kind==='vista')api.discover(o.id);else api.action(selected,b.dataset.worldAction);}
 // The world contains a DOM tile mosaic, sprites and labels. Keep native selection
 // and image dragging from painting the field blue during repeated mouse/touch input.
 for(const type of ['selectstart','dragstart'])stage.addEventListener(type,e=>e.preventDefault());
 stage.addEventListener('click',e=>{if(e.target.closest('[data-world-id]')||menuOpen||facility)return;const rect=surface.getBoundingClientRect();const raw={x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height};if(raw.x<0||raw.x>1||raw.y<0||raw.y>1){const direction=raw.x<0?'west':raw.x>1?'east':raw.y<0?'north':'south',g=H.neighbors(habitat).find(x=>x.direction===direction);if(g)choose(g.id);return;}target(C.toWorld(rect,e.clientX,e.clientY));});
 const movements={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
 document.addEventListener('keydown',e=>{if(!active)return;const k=e.key.length===1?e.key.toLowerCase():e.key,editing=['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName);
  if(k==='Escape'||k==='m'&&!editing){e.preventDefault();modal(facility||menuOpen?null:'menu');return;}
  if(menuOpen||facility){if(k==='Tab'){const focusables=[...(facility?facilityPanel:menu).querySelectorAll('button:not(:disabled),select:not(:disabled),a[href],input:not(:disabled)')].filter(el=>el.getClientRects().length);if(focusables.length&&e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus();}else if(focusables.length&&!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus();}}return;}
  if(k==='e'&&!editing){e.preventDefault();const o=objects.get(selected);if(o)doAction($('worldActions').querySelector('button:not(:disabled)'));else{const closest=[...objects.values()].filter(o=>distance(player,o)<T.REACH+.008).sort((a,b)=>distance(player,a)-distance(player,b))[0];if(closest){choose(closest.id);if(closest.kind==='landmark')openLandmark(closest);}}return;}
  if(!movements[k]||editing)return;e.preventDefault();if(selected)clear();else cancelRoute();keys.add(k);$('worldDestination').hidden=true;
 });
 document.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(active&&movements[k]&&keys.delete(k)&&!keys.size){player.tx=player.x;player.ty=player.y;}});
 window.addEventListener('blur',()=>{keys.clear();resetJoy();cancelRoute();});window.addEventListener('resize',()=>{viewWidth=viewHeight=0;cameraCache='';lastTransform='';visibleRegionKey='';if(active)camera();});
 $('worldTargets').onclick=e=>{const b=e.target.closest('[data-target]');if(b)choose(b.dataset.target);};
 objectList.onclick=e=>{const b=e.target.closest('[data-world-id]');if(b){e.stopPropagation();choose(b.dataset.worldId);}};
 $('worldActions').onclick=e=>doAction(e.target.closest('[data-world-action]'));
 $('worldHabitat').onchange=e=>{const gate=H.crossing(habitat,e.target.value);if(gate)choose(gate.id);};
 $('worldWait').onclick=()=>{api.wait();modal(null);};$('worldActivities').onclick=()=>api.tab('explore');$('worldHome').onclick=()=>api.tab('sanctuary');$('enterWorld').onclick=()=>api.tab('world');
 for(const [id,tab] of [['worldGenome','genome'],['worldLineage','lineage'],['worldJournal','journal'],['worldGuide','guide']])$(id).onclick=()=>api.tab(tab);
 $('worldMenuToggle').onclick=()=>modal('menu');$('worldResume').onclick=$('worldMenuClose').onclick=$('worldMenuShade').onclick=$('facilityClose').onclick=()=>modal(null);
 $('worldMapToggle').onclick=$('worldViewToggle').onclick=toggleCamera;$('worldContextClose').onclick=()=>{clear();player.tx=player.x;player.ty=player.y;};
 const fullElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
 $('worldFullscreen').onclick=async()=>{modal(null);try{
  if(fullElement()){const leave=document.exitFullscreen||document.webkitExitFullscreen;await leave.call(document);}
  else if(document.body.dataset.arcadeFullscreen==='true'){delete document.body.dataset.arcadeFullscreen;document.dispatchEvent(new Event('arcadefullscreenchange'));}
  else {const enter=panel.requestFullscreen||panel.webkitRequestFullscreen;if(!enter)throw Error('Unavailable');await enter.call(panel);}
 }catch{notify('Full viewport is active. Native fullscreen is unavailable on this browser.');}};
 function fullChanged(){$('worldFullscreenLabel').textContent=fullElement()||document.body.dataset.arcadeFullscreen==='true'?'Exit full screen':'Full screen';viewWidth=viewHeight=0;cameraCache='';lastTransform='';visibleRegionKey='';if(active)camera();}
 document.addEventListener('fullscreenchange',fullChanged);document.addEventListener('webkitfullscreenchange',fullChanged);document.addEventListener('arcadefullscreenchange',fullChanged);
 const joystick=$('worldJoystick');
 function joystickMove(e){const r=joystick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=r.width*.30,len=Math.hypot(dx,dy),scale=len>max?max/len:1;joy.x=dx*scale/max;joy.y=dy*scale/max;$('worldStick').style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';}
 joystick.addEventListener('pointerdown',e=>{if(!active||menuOpen||facility||joy.id!==null)return;e.preventDefault();if(selected)clear();else cancelRoute();keys.clear();joy.id=e.pointerId;joystick.setPointerCapture?.(e.pointerId);joystickMove(e);$('worldDestination').hidden=true;});
 joystick.addEventListener('pointermove',e=>{if(joy.id===e.pointerId)joystickMove(e);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(type,e=>{if(joy.id===e.pointerId){resetJoy();player.tx=player.x;player.ty=player.y;}});
 function atlas(){const box=$('worldAtlas');box.innerHTML=Object.entries(H.map).map(([h,[x,y]])=>{const open=R.unlocked(s,h),gate=H.crossing(habitat,h);return '<button type="button" style="grid-column:'+(x+1)+';grid-row:'+(y+3)+'" class="atlas-tile '+(h===habitat?'current':!open?'locked':'')+'" '+(gate?'data-route="'+gate.id+'"':'disabled')+' aria-label="'+esc(R.habitats[h].name+(open?'':' locked, '+R.requirement(h)))+'"><img src="visuals/habitat-'+h+'.webp" alt=""><span>'+esc(R.habitats[h].name.split(' ')[0])+(h===habitat?' •':!open?' 🔒':'')+'</span></button>';}).join('');
 $('worldUnlockCount').textContent=Object.keys(H.map).filter(h=>R.unlocked(s,h)).length+' / 8 open';}
 $('worldAtlas').onclick=e=>{const b=e.target.closest('[data-route]');if(b)choose(b.dataset.route);};
 function renderFacility(){if(!facility)return;const w=H.home(s),info=H.landmarks.find(x=>x.id===facility),all=H.roster(s),body=$('facilityBody'),name=id=>all.find(c=>c.id===id)?.name||'Unknown';
  $('facilityHabitat').textContent=R.habitats[habitat].name;$('facilityTitle').textContent=info.name;let html='<p class="hint">'+esc(info.desc)+'</p>';
  if(facility==='kitchen'){const recipient=all.find(c=>c.id===mealTarget)||all[0];mealTarget=recipient.id;html+='<h3>Ingredients</h3><div class="ingredient-grid">'+Object.entries(H.ingredients).map(([k,n])=>'<span>'+esc(n)+' <b>'+w.ingredients[k]+'</b></span>').join('')+'</div><h3>Recipe book</h3><label class="meal-recipient">Feed companion<select id="mealRecipient">'+all.map(c=>'<option value="'+c.id+'" '+(c.id===mealTarget?'selected':'')+'>'+esc(c.name)+(c.id===w.active?' · Active':'')+'</option>').join('')+'</select></label><div class="facility-list">'+Object.entries(H.recipes).map(([k,r])=>'<article><div><b>'+esc(r.name)+'</b><small>'+Object.entries(r.needs).map(([i,n])=>n+' '+esc(H.ingredients[i])).join(' · ')+'</small><small class="benefit">'+Object.entries(r.effects).map(([i,n])=>'+'+n+' '+i).join(' · ')+'</small><small>Prepared: '+w.meals[k]+'</small></div><div class="facility-buttons"><button data-facility-action="cook" data-value="'+k+'" '+(H.canCook(s,k)?'':'disabled')+'>Cook</button><button data-facility-action="serve" data-value="'+k+'" '+(w.meals[k]>0&&Object.keys(r.effects).some(i=>recipient[i]<100)?'':'disabled')+'>Feed '+esc(recipient.name)+'</button></div></article>').join('')+'</div>';}
  if(facility==='lodge'){html+='<h3>Companions · '+all.length+' / '+H.LIMIT+'</h3><div class="facility-list">'+all.map(c=>'<article class="companion-card"><img src="visuals/creature-'+R.portraitKey(c)+'.webp" alt=""><div><b>'+esc(c.name)+(c.id===w.active?' · Active':'')+'</b><small>'+esc(R.formName(c))+' · '+R.total(c)+' imprints · Generation '+c.generation+'</small><small>Stamina '+c.stamina+'% · Food '+c.nourishment+'% · Mood '+c.mood+'%</small></div><button data-facility-action="switch" data-value="'+c.id+'" '+(c.id===w.active?'disabled':'')+'>'+(c.id===w.active?'Exploring':'Play as')+'</button></article>').join('')+'</div><div class="facility-buttons horizontal"><button data-facility-action="rest">Rest active creature</button><button data-facility-action="feed" '+(s.food?'':'disabled')+'>Feed active · 1 food</button></div><h3>Bonded wildlife</h3><p class="hint">Earn 4 trust to welcome a companion linked to a resident. Wild residents stay in their natural habitat.</p><div class="facility-list">'+(E.friends(s).length?E.friends(s).map(a=>'<article><div><b>'+esc(a.name)+'</b><small>'+esc(E.species[a.species].name)+' · '+esc(R.habitats[a.habitat].name)+' · '+a.trust+'/10 trust</small></div><button data-facility-action="welcome" data-value="'+a.id+'" '+(w.sources[a.id]||H.capacity(s)<1?'disabled':'')+'>'+(w.sources[a.id]?'Welcomed':'Welcome')+'</button></article>').join(''):'<p class="hint">No bonded friends yet. In Menu → Nearby life, select a resident. Greet gently and share food until its trust is 4/10, then return here to Welcome it.</p>')+'</div>';}
  if(facility==='hatchery'){html+='<h3>Incubating eggs · '+w.eggs.length+' / '+H.EGG_LIMIT+'</h3><p class="hint">Eggs develop as the world advances through meaningful actions or waiting. No real-time timer.</p><div class="facility-list">'+(w.eggs.length?w.eggs.map(e=>{const remain=H.remaining(s,e);return '<article><span class="egg-symbol" aria-hidden="true">◉</span><div><b>'+esc(e.name)+' egg</b><small>Parents: '+esc(e.parents.map(name).join(' & '))+'</small><div class="meter"><i style="width:'+Math.max(0,Math.min(100,(1-remain/H.INCUBATION)*100))+'%"></i></div><small>'+(remain?remain+' time phases remaining':'Ready to hatch')+'</small></div><button data-facility-action="hatch" data-value="'+e.id+'" '+(remain?'disabled':'')+'>Hatch</button></article>';}).join(''):'<p class="hint">No eggs yet. Visit a breeding grove with two mature companions.</p>')+'</div><button class="wide" data-facility-action="wait">Wait one time phase</button>';}
  if(facility==='grove'){const mature=all.filter(c=>c.tier===2),options=mature.map(c=>'<option value="'+c.id+'">'+esc(c.name)+' · '+esc(R.formName(c))+'</option>').join('');html+='<p class="hint">Pair two unrelated mature companions. An egg costs 3 food and takes '+H.INCUBATION+' time phases to hatch. Both parents remain in your lodge.</p><div class="breed-form"><label>First parent<select id="parentA"><option value="">Choose mature companion</option>'+options+'</select></label><label>Second parent<select id="parentB"><option value="">Choose mature companion</option>'+options+'</select></label><label>Hatchling name<input id="eggName" maxlength="30" value="Sprout"></label><p id="breedReason" class="hint"></p><button class="primary wide" id="breedButton" data-facility-action="breed" disabled>Begin incubation · 3 food</button></div><h3>Mature companions: '+mature.length+'</h3><p class="hint">Train each companion through exploration or activities to 24 earned imprints. Need another companion? Make a friend (4/10 trust), then Welcome them at the Companion Lodge.</p>';}
  body.innerHTML=html;if(facility==='kitchen')$('mealRecipient').onchange=e=>{mealTarget=e.target.value;renderFacility();};if(facility==='grove'){const update=()=>{const why=H.breedingReason(s,$('parentA').value,$('parentB').value);$('breedReason').textContent=why||'Compatible parents · ready to begin';$('breedButton').disabled=Boolean(why);};$('parentA').onchange=$('parentB').onchange=update;update();}
 }
 $('facilityBody').onclick=e=>{const b=e.target.closest('[data-facility-action]'),o=objects.get(facility);if(!b||b.disabled||!active||!facility||!o||distance(player,o)>=T.REACH+.009)return;const action=b.dataset.facilityAction,args=action==='breed'?[$('parentA').value,$('parentB').value,$('eggName').value]:[b.dataset.value,mealTarget];const result=api.facility(facility,action,args);if(result){$('facilityStatus').textContent=result;renderFacility();}};
 function newPosition(item,i){if(['resource','gate','landmark','vista'].includes(item.kind))return{x:item.x,y:item.y,tx:item.x,ty:item.y};
  const r=R.rng(s.seed+'|scene|'+habitat+'|'+item.id);const q=T.nearest(habitat,{x:.16+r()*.68,y:.17+r()*.66})||{x:.5,y:.54};return{...q,tx:q.x,ty:q.y,cycle:0,next:0,dir:'right'};
 }
 function createObject(item,i,previous){const p=previous&&previous.kind===item.kind?{x:previous.x,y:previous.y,tx:previous.tx,ty:previous.ty,cycle:previous.cycle,next:previous.next}:newPosition(item,i);
  const el=document.createElement('button');el.className='world-entity '+item.kind+(item.used?' used':'');el.type='button';el.dataset.worldId=item.id;el.setAttribute('aria-label',item.name);el.setAttribute('aria-pressed','false');
  el.innerHTML=(item.kind==='gate'?imageTag(scenic('marker'))+'<span class="gate-symbol">'+(item.locked?'🔒':{north:'↑',east:'→',south:'↓',west:'←'}[item.direction])+'</span>':item.kind==='vista'?'':imageTag(item.src))+'<span class="world-name">'+esc(item.name)+'</span>'+(item.kind==='rare'?'<span class="activity-mark">✦</span>':item.kind==='resource'?'<span class="activity-mark">'+(item.used?'✓':'•')+'</span>':'');
  if(item.kind==='wildlife'&&item.juvenile){el.style.width='clamp(40px,6.5vw,62px)';el.style.height='clamp(40px,6.5vw,62px)';}
  if(item.kind==='wildlife'||item.kind==='rare'){el.dataset.gait=T.gait(item.src.replace(/^.*sprite-|\.webp$/g,''));el.style.setProperty('--motion-offset',(-i*.071)+'s');}if(item.kind==='gate'){el.dataset.direction=item.direction;el.classList.toggle('locked',item.locked);}if(item.kind==='landmark')el.classList.add('landmark-'+item.id);if(item.kind==='vista'&&s.scenery.includes(item.id))el.classList.add('discovered');const o={...item,...p,el};place(el,o);return o;
 }
 function items(){const b=E.world(s).habitats[habitat];
  return [...H.neighbors(habitat).map(g=>({...g,...T.gatePoint(g,!R.unlocked(s,g.to)),kind:'gate',name:R.habitats[g.to].name,src:'visuals/habitat-'+g.to+'.webp',locked:!R.unlocked(s,g.to),subtitle:R.unlocked(s,g.to)?'Open border · walk through':'Locked · '+R.requirement(g.to)})),...H.landmarks.map(p=>({...p,kind:'landmark',src:station(p.id),subtitle:p.desc})),...T.scenery(habitat).map(p=>({...p,kind:'vista',src:scenic(p.art),subtitle:s.scenery.includes(p.id)?'Scenic landmark · Discovered':'Scenic landmark · Explore to discover'})),...E.spots.map(p=>({...p,...T.resources[p.id],kind:'resource',src:prop(spotArt[p.id]),subtitle:spotText[p.id],used:b.used[p.id]===s.day})),
   ...b.animals.map(a=>({kind:'wildlife',id:a.id,name:a.name,src:sprite(E.species[a.species].sprite),subtitle:E.behavior(s,habitat,a)+' · '+E.relationship(a),a,juvenile:a.parents.length>0&&s.day-a.born<3})),
   ...E.rareAvailable(s,habitat,R.weather).map(r=>({kind:'rare',id:r.id,name:r.name,src:sprite(r.sprite),subtitle:'Rare sighting · conditions aligned',rare:r}))];
 }
 function renderTargets(){
  $('worldTargets').innerHTML=Array.from(objects.values()).filter(o=>o.kind!=='vista'||s.scenery.includes(o.id)).sort((a,b)=>(a.kind==='rare'?0:a.kind==='wildlife'?1:2)-(b.kind==='rare'?0:b.kind==='wildlife'?1:2)).map(o=>'<button class="'+(o.kind==='rare'?'rare-target':'')+'" data-target="'+o.id+'" aria-pressed="false">'+imageTag(o.src)+'<div><b>'+esc(o.name)+'</b><small>'+esc(o.subtitle)+'</small></div></button>').join('');
  markSelected();
 }
 function refreshWorld(){if(!active)return;
  const h=s.habitat,b=E.world(s).habitats[h],change=h!==habitat;
  if(change){if(facility)modal(null);if(habitat){storedPositions[habitat]={x:player.x,y:player.y};checkpoint(true);}habitat=h;selected=null;near=false;objects.clear();const p=pendingArrival||storedPositions[h]||s.positions?.[h]||{x:.5,y:.72};pendingArrival=null;player={...p,tx:p.x,ty:p.y};cancelRoute();paintTerrain();announceArea();checkpoint(true);$('worldDestination').hidden=true;}
  player.el=playerEl;updateSceneryCount();$('worldTitle').textContent=R.habitats[h].name;const t=R.time(s);
  $('worldClimate').textContent='Day '+s.day+' · '+t.phase+' · '+t.season+' season';
  $('worldHabitat').innerHTML='<option value="">Choose neighboring habitat</option>'+H.neighbors(h).map(g=>'<option value="'+g.to+'">'+esc(R.habitats[g.to].name)+(R.unlocked(s,g.to)?'':' · locked')+'</option>').join('');atlas();
  for(const g of H.neighbors(h))if(!preloaded.has(g.to)){const im=new Image();im.src=field(g.to);preloaded.set(g.to,im);}
  $('worldMetrics').innerHTML=[['Vegetation',b.flora,'#a0d87d'],['Water',b.water,'#84cce5'],['Habitat health',E.health(b),'#e8d48e']].map(([label,value,c])=>'<div class="world-metric"><div><span>'+label+'</span><b>'+value+'%</b></div><div class="meter" style="--fill:'+c+'"><i style="width:'+value+'%"></i></div></div>').join('');
  $('worldVitals').innerHTML=[['Vitality',s.vitality+'%'],['Stamina',s.stamina+'%'],['Nourishment',s.nourishment+'%'],['Mood',s.mood+'%'],['Food',s.food],['Materials',s.materials]].map(([label,value])=>'<span><small>'+label+'</small> <b>'+value+'</b></span>').join('');
  const bg=$('worldBackground');if(bg.getAttribute('src')!==field(h))bg.src=field(h);bg.alt=R.habitats[h].name+' walkable terrain';$('worldMiniMapArt').src=terrain(h);stage.style.setProperty('--field-image','url('+terrain(h)+')');
  $('worldLight').dataset.phase=t.phase;$('worldLight').dataset.health=E.health(b)<50?'poor':'healthy';$('worldWeatherBadge').textContent=t.weather+' · '+b.animals.length+' residents';
  const form=s.tier===0?'origin':s.form[0]||'origin';if($('worldPlayerArt').getAttribute('src')!==sprite(form))$('worldPlayerArt').src=sprite(form);
  $('worldPlayerArt').alt=R.formName(s);$('worldPlayerName').textContent=s.name;playerEl.dataset.tier=s.tier;playerEl.dataset.gait=T.gait(form);place(playerEl,player);camera();
  const next=new Map();for(const [i,item] of items().entries())next.set(item.id,createObject(item,i,objects.get(item.id)));objects=next;objectList.replaceChildren(...Array.from(objects.values()).map(o=>o.el));if(selected&&!objects.has(selected)){selected=null;near=false;}
  renderTargets();
  $('worldCount').textContent=b.animals.length+' residents';renderDetail();if(facility)renderFacility();begin();
 }
 function renderDetail(){const o=objects.get(selected),container=$('worldEncounter'); $('worldEncounterPanel').hidden=!o||o.kind==='vista';if(!o||o.kind==='vista'){container.replaceChildren();$('worldActions').replaceChildren();return;}
  const a=o.a,b=E.world(s).habitats[habitat];let extra=o.subtitle;
  if(a){const kind=E.species[a.species];const related=a.parents.map(id=>b.animals.find(n=>n.id===id)?.name).filter(Boolean);extra=kind.name+' · '+E.personas[a.personality]+' · '+E.behavior(s,habitat,a)+' · '+E.relationship(a)+' ('+a.trust+'/10 trust)'+(related.length?' · Family: '+related.join(' & '):'');}
  container.innerHTML='<b>'+esc(o.name)+'</b><p>'+esc(extra)+'</p><p id="worldProximity" class="far">Approaching…</p>';
  const options=o.kind==='vista'?[]:o.kind==='landmark'?[{key:'open',label:'Enter '+o.name,cost:o.desc}]:o.kind==='gate'?[{key:'cross',label:o.locked?'Border locked':'Enter '+o.name,cost:'Follow the trail into the next habitat',why:o.locked?R.requirement(o.to):''}]:E.actionOptions(s,habitat,o.id,R.weather);$('worldActions').innerHTML=options.map(opt=>'<button data-world-action="'+opt.key+'" data-blocked="'+Boolean(opt.why)+'" disabled><b>'+esc(opt.label)+'</b><small>'+esc(opt.why||opt.cost)+'</small></button>').join('');
  setNear(distance(player,o)<T.REACH);
 }
 function ai(o,now,dt){if(['resource','gate','landmark','vista'].includes(o.kind))return;
  if(o.id===selected&&distance(player,o)<T.REACH+.018){o.el.classList.remove('walking');return;}
  if(!Number.isFinite(o.next)||now>=o.next){const r=R.rng(s.seed+'|motion|'+habitat+'|'+o.id+'|'+(o.cycle=(o.cycle||0)+1));const act=o.a?E.behavior(s,habitat,o.a):'Exploring',group=o.a?E.group(s,habitat,o.a):null;
   const leader=group?objects.get(group):null;
   if(act==='Resting'){o.tx=o.x;o.ty=o.y;}
   else if(leader&&(o.juvenile||leader.id<o.id)){o.tx=bound(leader.x+.09*(r()-.5),.15,.87);o.ty=bound(leader.y+.09*(r()-.5),.25,.87);}
   else if(act==='Foraging'){o.tx=T.resources.berries.x+.08*(r()-.5);o.ty=T.resources.berries.y+.07*(r()-.5);}
   else if(act==='Investigating'){o.tx=.60+.19*r();o.ty=.22+.20*r();}
   else{o.tx=.11+.78*r();o.ty=.12+.76*r();}
   const q=T.nearest(habitat,{x:o.tx,y:o.ty});if(q){o.tx=q.x;o.ty=q.y;}o.next=now+1800+r()*3500;
  }
  const walking=move(o,o.tx,o.ty,dt,o.kind==='rare'?.072:o.juvenile?.080:.055,.008);o.el.classList.toggle('walking',walking);place(o.el,o);
 }
 function frame(now){raf=0;if(!active||panel.hidden||menuOpen||facility)return;const dt=last?Math.min(.35,(now-last)/1000):0;last=now;
  for(const o of objects.values())ai(o,now,dt);
  const o=objects.get(selected);let dx=joy.x,dy=joy.y;for(const k of keys){dx+=movements[k][0];dy+=movements[k][1];}
  const manual=Boolean(dx||dy);if(manual){const d=Math.max(1,Math.hypot(dx,dy));player.tx=T.clamp(player.x+dx/d*.11);player.ty=T.clamp(player.y+dy/d*.11);}
  else if(o&&distance(player,o)>T.REACH*.81&&(!route.length||(['wildlife','rare'].includes(o.kind)&&routeGoal&&distance(routeGoal,o)>.027))&&now-lastPlan>280)setRoute(o);
  if(!manual&&route.length){const q=route[0];player.tx=q.x;player.ty=q.y;if(distance(player,q)<.0018){route.shift();const next=route[0]||player;player.tx=next.x;player.ty=next.y;}}
  if(o&&['wildlife','rare'].includes(o.kind)&&distance(player,o)<T.STOP){cancelRoute();}
  const walking=move(player,player.tx,player.ty,dt,T.SPEED);playerEl.classList.toggle('walking',walking);playerEl.dataset.moving=String(walking);place(playerEl,player);camera();if(walking)checkpoint();
  for(const v of objects.values()){const close=distance(player,v)<.074;v.el.classList.toggle('nearby',close);if(v.kind==='vista'&&close&&!s.scenery.includes(v.id)&&api.discover(v.id)){v.subtitle='Scenic landmark · Discovered';v.el.classList.add('discovered');updateSceneryCount();renderTargets();}}
  if(o)setNear(distance(player,o)<T.REACH);else if(!walking&&!route.length)$('worldDestination').hidden=true;
  // Gates are crossed only by reaching their actual shared edge. Adjacent
  // terrain is already on screen, so the coordinate shift leaves the camera
  // and the creature in the same global position.
  const border=T.gateAt(habitat,player);
  if(border&&(now-lastBorder>240||lastBorder===0)){
   const g=objects.get(border.id),outward=border.direction==='east'?dx>0:border.direction==='west'?dx<0:border.direction==='north'?dy<0:dy>0;
   if(g&&(g.id===selected||outward||(!o&&routeGoal&&distance(routeGoal,T.gatePoint(border))<.08))){if(!g.locked){if(transit(g)){begin();return;}}else{lastBorder=now;choose(g.id);notify('Locked: '+R.requirement(g.to));}}
  }
  if(!raf)raf=requestAnimationFrame(frame);
 }
 function home(){const w=E.world(s);if(selectedFurnishing&&!w.owned.includes(selectedFurnishing))selectedFurnishing=null;
  $('homeSummary').textContent=w.layout.filter(Boolean).length+' / 6 placed';
  $('homeSlots').innerHTML=E.slotPositions.map((p,i)=>{const k=w.layout[i];return '<button class="home-slot '+(k?'occupied':'')+(k&&k===selectedFurnishing?' selected':'')+'" data-slot="'+i+'" style="left:'+p.x*100+'%;top:'+p.y*100+'%" aria-label="'+(k?esc(furnishingsName(k)):'Empty garden position '+(i+1))+'">'+(k?imageTag(prop(E.furnishings[k].icon))+'<span>'+esc(furnishingsName(k))+'</span>':'+')+'</button>';}).join('');
  $('furnishingList').innerHTML=Object.entries(E.furnishings).map(([k,f])=>{const own=w.owned.includes(k),selected=k===selectedFurnishing;return '<article class="furnishing '+(selected?'selected':'')+'">'+imageTag(prop(f.icon))+'<div><b>'+esc(f.name)+'</b><p>'+esc(f.desc)+'</p></div><button '+(own?'data-select-furnishing':'data-buy-furnishing')+'="'+k+'" '+(!own&&s.materials<f.price?'disabled':'')+'>'+(!own?'Build · '+f.price+' materials':selected?'Selected · choose a position':w.layout.includes(k)?'Move':'Place from storage')+'</button></article>';}).join('');
  $('stowFurnishing').disabled=!selectedFurnishing||!w.layout.includes(selectedFurnishing);
  const list=E.visitors(s);$('visitorSummary').textContent=list.length+' / '+(E.placed(s,'guest')?3:1)+' visitors. Befriend residents, then invite them from the living habitat once you have a shelter.';
  $('visitorList').innerHTML=list.map(a=>'<span>'+esc(a.name)+' · '+E.relationship(a)+' <button class="quiet" data-dismiss-visitor="'+a.id+'" data-visitor-habitat="'+a.habitat+'">Return home</button></span>').join('');
  $('homeVisitors').innerHTML=list.map((a,i)=>'<div class="home-visitor" style="left:'+(35+i*16)+'%;top:83%;z-index:77">'+imageTag(sprite(E.species[a.species].sprite))+'<b>'+esc(a.name)+'</b></div>').join('');
 }
 const furnishingsName=k=>E.furnishings[k].name;
 $('furnishingList').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.buyFurnishing){selectedFurnishing=b.dataset.buyFurnishing;api.purchase(selectedFurnishing);}else if(b.dataset.selectFurnishing){selectedFurnishing=b.dataset.selectFurnishing;home();}};
 $('homeSlots').onclick=e=>{const b=e.target.closest('[data-slot]');if(!b)return;const k=E.world(s).layout[Number(b.dataset.slot)];if(!selectedFurnishing&&k){selectedFurnishing=k;home();return;}if(selectedFurnishing)api.arrange(selectedFurnishing,Number(b.dataset.slot));};
 $('stowFurnishing').onclick=()=>{if(selectedFurnishing)api.arrange(selectedFurnishing,-1);};
 $('visitorList').onclick=e=>{const b=e.target.closest('[data-dismiss-visitor]');if(b)api.dismiss(b.dataset.visitorHabitat,b.dataset.dismissVisitor);};
 function journal(){const w=E.world(s);
  $('scenicJournal').innerHTML=Object.keys(T.landmarks).filter(h=>R.unlocked(s,h)).map(h=>{const visited=T.scenery(h).filter(p=>s.scenery.includes(p.id));return '<article><strong>'+esc(R.habitats[h].name)+' · '+visited.length+'/3</strong><p>'+esc(visited.length?visited.map(p=>p.name).join(' · '):'No scenic landmarks discovered yet')+'</p></article>';}).join('');
  $('rareGuide').innerHTML=Object.entries(E.rareSpecies).map(([k,r])=>'<article class="rare-card '+(!w.rare[k]?'locked':'')+'">'+imageTag(sprite(r.sprite),w.rare[k]?r.name:'Undiscovered species')+'<div><b>'+esc(w.rare[k]?r.name:'Unknown · '+r.name)+'</b><p>'+esc(w.rare[k]?'Discovered on day '+w.rare[k].day+' in '+R.habitats[w.rare[k].habitat].name:r.hint)+'</p></div></article>').join('');
  $('wildlifeJournal').innerHTML=E.keys.filter(h=>R.unlocked(s,h)).map(h=>{const b=w.habitats[h],known=b.animals.filter(a=>a.observed||a.trust),families=b.animals.filter(a=>a.parents.length);
   return '<article><strong>'+esc(R.habitats[h].name)+' · '+b.animals.length+' residents · '+E.health(b)+'% health</strong><p>'+esc(known.length?known.map(a=>a.name+' ('+E.relationship(a)+')').join(' · '):'No residents studied yet')+'</p>'+(families.length?'<p class="family">'+esc(families.map(a=>a.name+' · child of '+a.parents.map(id=>b.animals.find(x=>x.id===id)?.name||'Unknown').join(' & ')).join(' | '))+'</p>':'')+'</article>';}).join('');
  $('ecosystemNews').innerHTML=w.events.length?w.events.slice(0,20).map(e=>'<div>'+esc(e)+'</div>').join(''):'<div>No field events yet.</div>';
 }
 function sync(state,visible){const entered=visible&&!active,leaving=active&&!visible;if(leaving&&s===state)checkpoint(true);if(s&&s!==state){storedPositions={};habitat='';selected=null;near=false;objects.clear();pendingArrival=null;cancelRoute();lastSavedPoint=null;}s=state;active=visible;document.body.classList.toggle('world-view',visible);if(visible){if(entered){viewWidth=viewHeight=0;cameraCache='';lastTransform='';visibleRegionKey='';modal(null);panel.dataset.camera=cameraMode;}refreshWorld();if(entered&&$('worldAreaIntro').hidden)announceArea();}else{if(leaving){clearTimeout(areaTimer);$('worldAreaIntro').hidden=true;modal(null);if(fullElement()===panel){const leave=document.exitFullscreen||document.webkitExitFullscreen;if(leave)Promise.resolve(leave.call(document)).catch(()=>{});}}stop();}home();journal();}
 return Object.freeze({sync,notify,navigate:id=>{if(active&&objects.has(id))choose(id);}});
}
root.EvolutiaWorldUI={create};
})(globalThis);
