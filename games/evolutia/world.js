/* Animated 2.5D habitat UI. Simulation decisions and reward validation live in ecosystem.js/rules.js. */
(function(root){'use strict';
function create(api){
 const R=root.EvolutiaRules,E=root.EvolutiaEcosystem,$=id=>document.getElementById(id);
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sprite=k=>'visuals/sprite-'+k+'.webp',prop=k=>'visuals/prop-'+k+'.webp',field=k=>'visuals/field-'+k+'.webp';
 const spotArt={berries:'berries',spring:'spring',seedling:'garden',branches:'branches'},spotText={berries:'Food · harvesting affects vegetation',spring:'Water · clean the source',seedling:'Restoration · plant more life',branches:'Materials · gather fallen branches'};
 let s=null,active=false,habitat='',objects=new Map(),selected=null,near=false,raf=0,last=0,keys=new Set(),player={x:.50,y:.72,tx:.50,ty:.72},storedPositions={},selectedFurnishing=null;
 const stage=$('worldStage'),panel=$('worldPanel'),playerEl=$('worldPlayer'),objectList=$('worldObjects');
 const imageTag=(src,alt='')=>'<img src="'+src+'" alt="'+esc(alt)+'">';
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),bound=(v,min,max)=>Math.max(min,Math.min(max,v));
 const place=(el,p)=>{el.style.left=(p.x*100).toFixed(3)+'%';el.style.top=(p.y*100).toFixed(3)+'%';el.style.zIndex=String(Math.round(p.y*90)+2);};
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;keys.clear();playerEl.classList.remove('walking');}
 function move(p,tx,ty,dt,speed,stopAt=0){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d<=stopAt+.001)return false;const step=Math.min(d-stopAt,dt*speed);p.x=bound(p.x+dx/d*step,.15,.85);p.y=bound(p.y+dy/d*step,.23,.81);if(Math.abs(dx)>.008)p.el?.setAttribute('data-direction',dx<0?'left':'right');return step>0;}
 function begin(){if(!raf){last=0;raf=requestAnimationFrame(frame);}}
 function choose(id){if(!objects.has(id))return;selected=id;near=false;const o=objects.get(id);player.tx=o.x;player.ty=o.y;keys.clear();$('worldDestination').hidden=true;renderDetail();markSelected();setNear(distance(player,o)<.125);}
 function clear(){selected=null;near=false;markSelected();renderDetail();}
 function markSelected(){for(const [id,o] of objects){o.el.classList.toggle('selected',id===selected);o.el.setAttribute('aria-pressed',String(id===selected));}for(const b of $('worldTargets').querySelectorAll('button')){b.classList.toggle('selected',b.dataset.target===selected);b.setAttribute('aria-pressed',String(b.dataset.target===selected));}}
 function setNear(value){if(near===value&&$('worldProximity')?.dataset.ready===String(value))return;near=value;const d=$('worldProximity');if(d){d.dataset.ready=String(value);d.className=value?'near':'far';d.textContent=value?'Within reach · choose an interaction':'Approaching…';}for(const b of $('worldActions').querySelectorAll('button'))b.disabled=!value||b.dataset.blocked==='true';}
 function target(pos){clear();player.tx=bound(pos.x,.15,.85);player.ty=bound(pos.y,.23,.81);const marker=$('worldDestination');marker.style.left=player.tx*100+'%';marker.style.top=player.ty*100+'%';marker.hidden=false;}
 stage.addEventListener('click',e=>{if(e.target.closest('[data-world-id]'))return;const rect=stage.getBoundingClientRect();target({x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height});});
 const movements={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
 stage.addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(!movements[k]||e.target!==stage)return;e.preventDefault();if(selected)clear();keys.add(k);$('worldDestination').hidden=true;});
 stage.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(movements[k]){e.preventDefault();keys.delete(k);player.tx=player.x;player.ty=player.y;}});
 stage.addEventListener('blur',()=>{keys.clear();});
 $('worldTargets').onclick=e=>{const b=e.target.closest('[data-target]');if(b)choose(b.dataset.target);};
 objectList.onclick=e=>{const b=e.target.closest('[data-world-id]');if(b){e.stopPropagation();choose(b.dataset.worldId);}};
 $('worldActions').onclick=e=>{const b=e.target.closest('[data-world-action]');const o=objects.get(selected);if(!b||b.disabled||!o||distance(player,o)>=.145)return;api.action(selected,b.dataset.worldAction);};
 $('worldHabitat').onchange=e=>api.travel(e.target.value);
 $('worldWait').onclick=()=>api.wait();$('worldActivities').onclick=()=>api.tab('explore');$('worldHome').onclick=()=>api.tab('sanctuary');$('enterWorld').onclick=()=>api.tab('world');
 function newPosition(item,i){if(item.kind==='resource')return{x:item.x,y:item.y,tx:item.x,ty:item.y};
  const r=R.rng(s.seed+'|scene|'+habitat+'|'+item.id);const x=.28+r()*.43,y=.35+r()*.40;return{x,y,tx:x,ty:y,cycle:0,next:0,dir:'right'};
 }
 function createObject(item,i,previous){const p=previous&&previous.kind===item.kind?{x:previous.x,y:previous.y,tx:previous.tx,ty:previous.ty,cycle:previous.cycle,next:previous.next}:newPosition(item,i);
  const el=document.createElement('button');el.className='world-entity '+item.kind+(item.used?' used':'');el.type='button';el.dataset.worldId=item.id;el.setAttribute('aria-label',item.name);el.setAttribute('aria-pressed','false');
  el.innerHTML=imageTag(item.src)+'<span class="world-name">'+esc(item.name)+'</span>'+(item.kind==='rare'?'<span class="activity-mark">✦</span>':item.kind==='resource'?'<span class="activity-mark">'+(item.used?'✓':'•')+'</span>':'');
  if(item.kind==='wildlife'&&item.juvenile){el.style.width='clamp(40px,6.5vw,62px)';el.style.height='clamp(40px,6.5vw,62px)';}
  const o={...item,...p,el};place(el,o);return o;
 }
 function items(){const b=E.world(s).habitats[habitat];
  return [...E.spots.map(p=>({...p,kind:'resource',src:prop(spotArt[p.id]),subtitle:spotText[p.id],used:b.used[p.id]===s.day})),
   ...b.animals.map(a=>({kind:'wildlife',id:a.id,name:a.name,src:sprite(E.species[a.species].sprite),subtitle:E.behavior(s,habitat,a)+' · '+E.relationship(a),a,juvenile:a.parents.length>0&&s.day-a.born<3})),
   ...E.rareAvailable(s,habitat,R.weather).map(r=>({kind:'rare',id:r.id,name:r.name,src:sprite(r.sprite),subtitle:'Rare sighting · conditions aligned',rare:r}))];
 }
 function refreshWorld(){if(!active)return;
  const h=s.habitat,b=E.world(s).habitats[h],change=h!==habitat;
  if(change){if(habitat)storedPositions[habitat]={x:player.x,y:player.y};habitat=h;selected=null;near=false;objects.clear();const p=storedPositions[h]||{x:.5,y:.72};player={...p,tx:p.x,ty:p.y};$('worldDestination').hidden=true;}
  player.el=playerEl;$('worldTitle').textContent=R.habitats[h].name;const t=R.time(s);
  $('worldClimate').textContent='Day '+s.day+' · '+t.phase+' · '+t.season+' season';
  $('worldHabitat').innerHTML=Object.entries(R.habitats).map(([key,info])=>'<option value="'+key+'" '+(key===h?'selected ':'')+(R.unlocked(s,key)?'':'disabled')+'>'+esc(info.name)+(R.unlocked(s,key)?'':' · locked')+'</option>').join('');
  $('worldMetrics').innerHTML=[['Vegetation',b.flora,'#a0d87d'],['Water',b.water,'#84cce5'],['Habitat health',E.health(b),'#e8d48e']].map(([label,value,c])=>'<div class="world-metric"><div><span>'+label+'</span><b>'+value+'%</b></div><div class="meter" style="--fill:'+c+'"><i style="width:'+value+'%"></i></div></div>').join('');
  $('worldVitals').innerHTML=[['Vitality',s.vitality+'%'],['Stamina',s.stamina+'%'],['Nourishment',s.nourishment+'%'],['Mood',s.mood+'%'],['Food',s.food],['Materials',s.materials]].map(([label,value])=>'<span><small>'+label+'</small> <b>'+value+'</b></span>').join('');
  const bg=$('worldBackground');if(bg.getAttribute('src')!==field(h))bg.src=field(h);bg.alt=R.habitats[h].name+' walkable terrain';
  $('worldLight').dataset.phase=t.phase;$('worldLight').dataset.health=E.health(b)<50?'poor':'healthy';$('worldWeatherBadge').textContent=t.weather+' · '+b.animals.length+' residents';
  const form=s.tier===0?'origin':s.form[0]||'origin';if($('worldPlayerArt').getAttribute('src')!==sprite(form))$('worldPlayerArt').src=sprite(form);
  $('worldPlayerArt').alt=R.formName(s);$('worldPlayerName').textContent=s.name;playerEl.dataset.tier=s.tier;place(playerEl,player);
  const next=new Map();for(const [i,item] of items().entries())next.set(item.id,createObject(item,i,objects.get(item.id)));objects=next;objectList.replaceChildren(...Array.from(objects.values()).map(o=>o.el));if(selected&&!objects.has(selected)){selected=null;near=false;}
  $('worldTargets').innerHTML=Array.from(objects.values()).sort((a,b)=>(a.kind==='rare'?0:a.kind==='wildlife'?1:2)-(b.kind==='rare'?0:b.kind==='wildlife'?1:2)).map(o=>'<button class="'+(o.kind==='rare'?'rare-target':'')+'" data-target="'+o.id+'" aria-pressed="false">'+imageTag(o.src)+'<div><b>'+esc(o.name)+'</b><small>'+esc(o.subtitle)+'</small></div></button>').join('');
  $('worldCount').textContent=b.animals.length+' residents';markSelected();renderDetail();begin();
 }
 function renderDetail(){const o=objects.get(selected),container=$('worldEncounter');if(!o){container.innerHTML='<p>Select a resident or resource, then walk over to interact.</p>';$('worldActions').replaceChildren();return;}
  const a=o.a,b=E.world(s).habitats[habitat];let extra=o.subtitle;
  if(a){const kind=E.species[a.species];const related=a.parents.map(id=>b.animals.find(n=>n.id===id)?.name).filter(Boolean);extra=kind.name+' · '+E.personas[a.personality]+' · '+E.behavior(s,habitat,a)+' · '+E.relationship(a)+' ('+a.trust+'/10 trust)'+(related.length?' · Family: '+related.join(' & '):'');}
  container.innerHTML='<b>'+esc(o.name)+'</b><p>'+esc(extra)+'</p><p id="worldProximity" class="far">Approaching…</p>';
  $('worldActions').innerHTML=E.actionOptions(s,habitat,o.id,R.weather).map(opt=>'<button data-world-action="'+opt.key+'" data-blocked="'+Boolean(opt.why)+'" disabled><b>'+esc(opt.label)+'</b><small>'+esc(opt.why||opt.cost)+'</small></button>').join('');
  setNear(distance(player,o)<.125);
 }
 function ai(o,now,dt){if(o.kind==='resource')return;
  if(o.id===selected&&distance(player,o)<.18){o.el.classList.remove('walking');return;}
  if(!Number.isFinite(o.next)||now>=o.next){const r=R.rng(s.seed+'|motion|'+habitat+'|'+o.id+'|'+(o.cycle=(o.cycle||0)+1));const act=o.a?E.behavior(s,habitat,o.a):'Exploring',group=o.a?E.group(s,habitat,o.a):null;
   const leader=group?objects.get(group):null;
   if(act==='Resting'){o.tx=o.x;o.ty=o.y;}
   else if(leader&&(o.juvenile||leader.id<o.id)){o.tx=bound(leader.x+.09*(r()-.5),.15,.87);o.ty=bound(leader.y+.09*(r()-.5),.25,.87);}
   else if(act==='Foraging'){o.tx=.22+.10*r();o.ty=.60+.11*r();}
   else if(act==='Investigating'){o.tx=.62+.17*r();o.ty=.32+.14*r();}
   else{o.tx=.17+.66*r();o.ty=.25+.54*r();}
   o.next=now+1800+r()*3500;
  }
  const walking=move(o,o.tx,o.ty,dt,o.kind==='rare'?.10:o.juvenile?.13:.075,.012);o.el.classList.toggle('walking',walking);place(o.el,o);
 }
 function frame(now){raf=0;if(!active||panel.hidden)return;const dt=last?Math.min(.06,(now-last)/1000):0;last=now;
  for(const o of objects.values())ai(o,now,dt);
  const o=objects.get(selected);
  if(o){player.tx=o.x;player.ty=o.y;}else if(keys.size){let dx=0,dy=0;for(const k of keys){dx+=movements[k][0];dy+=movements[k][1];}if(dx||dy){player.tx=bound(player.x+dx*.22,.15,.85);player.ty=bound(player.y+dy*.22,.23,.81);}}
  const walking=move(player,player.tx,player.ty,dt,.56,o?.kind==='resource'?.09:o?.kind==='rare'?.09:o?.kind==='wildlife'?.085:0);playerEl.classList.toggle('walking',walking);place(playerEl,player);
  if(o)setNear(distance(player,o)<.125);else if(!walking)$('worldDestination').hidden=true;
  raf=requestAnimationFrame(frame);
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
  $('rareGuide').innerHTML=Object.entries(E.rareSpecies).map(([k,r])=>'<article class="rare-card '+(!w.rare[k]?'locked':'')+'">'+imageTag(sprite(r.sprite),w.rare[k]?r.name:'Undiscovered species')+'<div><b>'+esc(w.rare[k]?r.name:'Unknown · '+r.name)+'</b><p>'+esc(w.rare[k]?'Discovered on day '+w.rare[k].day+' in '+R.habitats[w.rare[k].habitat].name:r.hint)+'</p></div></article>').join('');
  $('wildlifeJournal').innerHTML=E.keys.filter(h=>R.unlocked(s,h)).map(h=>{const b=w.habitats[h],known=b.animals.filter(a=>a.observed||a.trust),families=b.animals.filter(a=>a.parents.length);
   return '<article><strong>'+esc(R.habitats[h].name)+' · '+b.animals.length+' residents · '+E.health(b)+'% health</strong><p>'+esc(known.length?known.map(a=>a.name+' ('+E.relationship(a)+')').join(' · '):'No residents studied yet')+'</p>'+(families.length?'<p class="family">'+esc(families.map(a=>a.name+' · child of '+a.parents.map(id=>b.animals.find(x=>x.id===id)?.name||'Unknown').join(' & ')).join(' | '))+'</p>':'')+'</article>';}).join('');
  $('ecosystemNews').innerHTML=w.events.length?w.events.slice(0,20).map(e=>'<div>'+esc(e)+'</div>').join(''):'<div>No field events yet.</div>';
 }
 function sync(state,visible){s=state;active=visible;if(visible)refreshWorld();else stop();home();journal();}
 return Object.freeze({sync});
}
root.EvolutiaWorldUI={create};
})(globalThis);
