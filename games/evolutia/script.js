(function(){'use strict';function init(){
 const R=globalThis.EvolutiaRules,E=globalThis.EvolutiaEcosystem,H=globalThis.EvolutiaHomestead,$=id=>document.getElementById(id),tour=new URLSearchParams(location.search).get('tour')==='1'||globalThis.ObsidianStorage?.tour;
 const asset=(kind,k)=>'visuals/'+kind+'-'+k+'.webp',esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
 const icons={aquatic:'≈',aerial:'➶',terrestrial:'◆',botanical:'❀',sensory:'◈',social:'♡',cognition:'✧'};
 const careNames={feed:'Meal shared.',rest:'Rest complete.',play:'Time spent together.',build:'Shelter improved.',gather:'Fruit collected.'};
 let guideDestination="world",guideTarget=null;
 let state=load(),tab='sanctuary',active=null,answers=[],round=0,locked=false,studied=false,sequence=[],timingStart=0,raf=0,pos=0;
 const field=globalThis.EvolutiaWorldUI.create({
  tab:setTab,
  cross:h=>{const p=R.cross(state,h);if(!p)return false;render();$('status').textContent='Entered '+R.habitats[h].name+'.';return true;},
  facility:facilityAction,
  position:(h,p)=>{if(R.unlocked(state,h)){state.positions[h]={x:p.x,y:p.y};save();}},
  discover:id=>{const p=R.discoverScenery(state,id);if(!p)return false;save();renderJournal();status('Discovered '+p.name+' · +1 Knowledge');return true;},
  action:(id,action)=>{const result=R.worldAction(state,id,action);if(result){render();status(result.message);}},
  wait:()=>{R.wait(state);render();status('Time passed. '+R.time(state).phase+' · Day '+state.day+'.');},
  purchase:k=>{if(E.purchase(state,k)){render();status('Built '+E.furnishings[k].name+'.');}},
  arrange:(k,slot)=>{if(E.arrange(state,k,slot)){render();status(slot<0?'Furnishing stored.':'Sanctuary layout changed.');}},
  dismiss:(h,id)=>{if(E.dismiss(state,h,id)){render();status('Visitor returned home.');}}
 });
 function load(){if(tour)return R.fresh();try{const raw=localStorage.getItem(R.SAVE_KEY);return raw?R.sanitize(JSON.parse(raw)):R.fresh();}catch{return R.fresh();}}
 function save(){if(tour)return;try{localStorage.setItem(R.SAVE_KEY,JSON.stringify(state));}catch{ /* Play remains available in restricted storage contexts. */}}
 function status(msg){$('status').textContent=msg;if(tab==='world')field.notify(msg);}
 function facilityAction(place,action,args){const [key,b,name]=args;let msg='';
  if(place==='kitchen'&&action==='cook'&&H.cook(state,key))msg='Prepared '+H.recipes[key].name+'.';
  if(place==='kitchen'&&action==='serve'&&H.serve(state,key,b))msg=(H.roster(state).find(c=>c.id===b)?.name||state.name)+' enjoyed '+H.recipes[key].name+'.';
  if(place==='lodge'&&action==='switch'){R.remember(state);if(H.switchTo(state,key)){R.remember(state);msg='Now exploring with '+state.name+'.';}}
  if(place==='lodge'&&action==='welcome'){const a=E.friends(state).find(c=>c.id===key);if(a&&H.welcome(state,a,E.species[a.species].trait))msg=a.name+' is now in your companion lodge.';}
  if(place==='lodge'&&['rest','feed'].includes(action)&&R.care(state,action))msg=careNames[action];
  if(place==='hatchery'&&action==='wait'){R.wait(state);msg='Time passed · '+R.time(state).phase+' · Day '+state.day+'.';}
  if(place==='hatchery'&&action==='hatch'){const c=H.hatch(state,key);if(c)msg=c.name+' hatched! Find your new companion in the lodge.';}
  if(place==='grove'&&action==='breed'){const egg=H.breed(state,key,b,name);if(egg)msg=egg.name+' egg is incubating in the hatchery.';}
  if(!msg)return 'This action is not available right now.';state.log.unshift(msg);state.log=state.log.slice(0,30);render();status(msg);return msg;
 }
 function updateImage(el,src,alt){if(el.getAttribute('src')!==src)el.src=src;el.alt=alt;}
 function markupMeter(name,n,color){return '<div class="need"><div><span>'+name+'</span><b>'+n+'%</b></div><div class="meter" style="--fill:'+color+'"><i style="width:'+n+'%"></i></div></div>';}
 function render(){
 const form=R.formName(state),person=R.dominantPersonality(state),t=R.time(state),n=R.total(state),target=state.tier===0?8:24;
 $('time').innerHTML='<b>Day '+state.day+' · '+t.phase+'</b><span>'+t.season+' season · '+esc(t.weather)+'</span>';
 $('formTag').textContent=['HATCHLING','ADAPTED','MATURE'][state.tier];$('formName').textContent=form;$('companionName').textContent='Generation '+state.generation;$('creatureName').textContent=state.name;
 $('portrait').dataset.tier=state.tier;updateImage($('creatureArt'),asset('creature',R.portraitKey(state)),form);
 $('personality').textContent=person?person[0].toUpperCase()+person.slice(1)+' · '+R.personalities[person]:'Curious hatchling · its personality will develop through experience.';
 $('needs').innerHTML=markupMeter('Vitality',state.vitality,'#8bd2a0')+markupMeter('Stamina',state.stamina,'#80b7ed')+markupMeter('Nourishment',state.nourishment,'#e6bd75')+markupMeter('Mood',state.mood,'#d4a7e9');
 $('evoTitle').textContent=state.tier===2?'Maturity reached':'Next metamorphosis';$('imprintCount').textContent=state.tier===2?n+' imprints':n+' / '+target;
 $('evoProgress').style.width=Math.min(100,n/target*100)+'%';$('evoHint').textContent=state.tier===2?'Keep discovering new habitats or build your family tree.':n?'Leading adaptation: '+R.traits[R.ranking(state)[0]].name:'Experience shapes your first form.';
 $('resources').innerHTML=[['🍐','Food',state.food],['🪵','Materials',state.materials],['✧','Knowledge',state.knowledge],['♡','Bonds',state.bonds]].map(([i,label,v])=>'<div><span>'+i+' '+label+'</span><b>'+v+'</b></div>').join('');
 $('shelterStatus').textContent=['A simple resting nook','A woven shelter','A sheltered den','A thriving sanctuary'][state.shelter]+' · Level '+state.shelter+'/3';
 $('buildCost').textContent=state.shelter===3?'Fully improved':(3+state.shelter*2)+' materials · stronger rest';
 $('build').disabled=state.shelter===3||state.materials<3+state.shelter*2;document.querySelector('[data-care="feed"]').disabled=state.food<1;document.querySelector('[data-care="play"]').disabled=state.stamina<5||state.nourishment<5;
 const pref=R.preferred(state);$('suggestionTitle').textContent=pref?state.name+' wants to '+R.activities[pref].name.toLowerCase()+'.':state.name+' needs a break.';
 $('suggestionText').textContent=pref?'Explore '+R.habitats[state.habitat].name+' and follow its curiosity.':'Feed or rest your companion before exploring again.';
 renderExplore();renderGenome();renderLineage();renderJournal();renderGuide();field.sync(state,tab==='world');save();
 }
 function renderExplore(){
 $('discoveryCount').textContent=state.discoveries.length+' / '+Object.keys(R.habitats).length+' studied';
 $('habitatList').innerHTML=Object.entries(R.habitats).map(([k,h])=>{const open=R.unlocked(state,k),selected=k===state.habitat;return '<button class="habitat-card'+(selected?' selected':'')+'" data-habitat="'+k+'" '+(open?'':'disabled')+' aria-pressed="'+selected+'"><img src="'+asset('habitat',k)+'" alt=""><span><b>'+h.name+'</b><small>'+(!open?'🔒 '+R.requirement(k):state.discoveries.includes(k)?'✓ Studied':state.visits.includes(k)?'Visited':'Open to explore')+'</small></span></button>';}).join('');
 const h=R.habitats[state.habitat];updateImage($('habitatArt'),asset('habitat',state.habitat),h.name);$('habitatName').textContent=h.name;$('habitatDesc').textContent=h.desc;$('habitatWeather').textContent=R.weather(state)+' · '+R.time(state).phase;
 $('activityList').innerHTML=h.activities.map(k=>{const a=R.activities[k],t=R.traits[a.trait],m=state.mastery[state.habitat+':'+k]||0;return '<button class="activity" data-activity="'+k+'" '+(R.available(state,k)?'':'disabled')+'><span class="activity-icon" style="--tone:'+t.color+'">'+icons[a.trait]+'</span><span><b>'+a.name+'</b><small>'+a.description+'</small><small class="activity-meta">'+t.name+' · '+(a.requires&&R.effective(state,a.trait)<a.requires?'🔒 '+a.requires+' '+t.name+' needed':k==='forage'&&E.world(state).habitats[state.habitat].flora<15?'Restore vegetation before foraging':R.cost(state,k)+' stamina')+(m?' · '+m+' completed':'')+'</small></span><span class="chevron">›</span></button>';}).join('');
 $('followPreference').disabled=!R.preferred(state);$('exploreHint').textContent=state.nourishment<5?'Your creature needs food. Return to the sanctuary.':state.stamina<10?'Rest at the sanctuary if you cannot begin an activity.':'Each successful activity earns resources and imprints. No creature battles.';
 }
 function renderGenome(){
 const n=R.total(state);$('traitList').innerHTML=Object.entries(R.traits).map(([k,t])=>'<article class="trait-card"><img src="'+asset('creature',k)+'" alt="'+t.name+' form"><div><div class="heading-line"><h3>'+icons[k]+' '+t.name+'</h3><b>'+state.traits[k]+(state.inherited[k]?' + '+state.inherited[k]+' inherited':'')+'</b></div><div class="meter" style="--fill:'+t.color+'"><i style="width:'+Math.min(100,R.effective(state,k)/12*100)+'%"></i></div><p>'+t.ability+'</p><small>'+t.form+' → '+t.adult+'</small></div></article>').join('');
 $('history').innerHTML=state.history.map((x,i)=>'<span>'+(i?'<span class="arrow">→</span> ':'')+esc(x)+'</span>').join('');
 }
 function renderLineage(){
 $('generationNumber').textContent='Generation '+state.generation;
 $('ancestors').innerHTML=[...state.lineage,{name:state.name,form:R.formName(state),generation:state.generation,discoveries:state.discoveries.length}].map((x,i)=>'<div class="ancestor"><span>GEN '+x.generation+'</span><b>'+esc(x.name)+'</b><small>'+esc(x.form)+' · '+x.discoveries+' habitats'+(i===state.lineage.length?' · current':'')+'</small></div>').join('');
 const requirements=[['Mature form',state.tier===2],['Study 3 habitats',state.discoveries.length>=3],['Build a shelter',state.shelter>=1]];
 $('inheritance').innerHTML='<div><b>Next-generation readiness</b><ul>'+requirements.map(([label,ok])=>'<li class="'+(ok?'done':'')+'">'+(ok?'✓ ':'○ ')+label+'</li>').join('')+'</ul></div><div><b>Inherited adaptations</b><p>'+R.traitKeys.filter(k=>state.inherited[k]).map(k=>R.traits[k].name+' +'+state.inherited[k]).join(' · ')+'</p>'+(state.mutation?'<p>Rare variation: '+R.traits[state.mutation].name+'</p>':'')+'</div>';
 $('offspring').disabled=!R.canInherit(state);
 }
 function renderGuide(){
 const roster=H.roster(state),home=H.home(state),mature=roster.filter(c=>c.tier===2),friends=E.friends(state),newFriends=friends.filter(a=>!home.sources[a.id]),opens=Object.keys(R.habitats).filter(h=>R.unlocked(state,h)).length;
 const stats=[['Companions',roster.length+' / '+H.LIMIT],['Mature',String(mature.length)],['Habitats',opens+' / 8']];
 $('guideProgress').innerHTML=stats.map(([k,n])=>'<div><span>'+k+'</span><b>'+n+'</b></div>').join('');
 $('guideWelcome').hidden=state.completed>0||E.world(state).actions>0||roster.length>1;
 const trust=Math.max(0,...E.keys.flatMap(h=>E.world(state).habitats[h].animals.map(a=>a.trust)));
 $('guideFriendProgress').textContent='Closest friendship: '+trust+'/10 trust · '+newFriends.length+' ready to welcome · '+roster.length+' companions.';
 $('guideBreedingProgress').textContent=mature.length+' mature companion'+(mature.length===1?'':'s')+' · '+state.food+' food · '+home.eggs.length+' incubating egg'+(home.eggs.length===1?'':'s')+'.';
 const next=home.eggs.length?['Visit the Hatchery',home.eggs.some(e=>H.remaining(state,e)===0)?'An egg is ready to hatch. Visit the Hatchery and welcome your new companion.':'Your egg is incubating. Advance time or complete activities, then visit the Hatchery.','world','Find the hatchery','hatchery']:
 newFriends.length&&roster.length<2?['Welcome your first friend','A resident has reached 4/10 trust. Visit the Companion Lodge and select Welcome.','world','Find the lodge','lodge']:
 roster.length<2?['Make a friend in the wild','Choose a named resident from Menu → Nearby life. Greet gently and share food until you reach 4/10 trust.','world','Explore the world']:
 state.tier<2?['Grow '+state.name+' through activities',R.total(state)+' / 24 earned imprints. Complete activities or interact with nature to reach maturity.','explore','Open activities']:
 mature.length<2?['Train a second companion','Go to the Companion Lodge, select Play as for another creature, and earn 24 imprints with it.','world','Find the lodge','lodge']:
 mature.some((a,i)=>mature.slice(i+1).some(b=>!H.breedingReason(state,a.id,b.id)))?['Raise a family','Visit the Breeding Grove with two unrelated mature companions and begin incubation.','world','Find the breeding grove','grove']:
 mature.length>=2&&state.food<3?['Gather food for breeding','An egg costs 3 food. Gather ripe food or complete Forage activities.','explore','Open activities']:
 mature.length>=2&&!mature.some((a,i)=>mature.slice(i+1).some(b=>H.breedingReason(state,a.id,b.id)!=='Choose unrelated companions'))?['Welcome an unrelated companion','Parents must be unrelated. Befriend a different resident, welcome it and train it to maturity.','world','Return to world']:
 opens<8?['Discover new habitats','Look at the unlock tracker below and train the traits that open your next destination.','explore','Open activities']:
 ['Explore, care and discover','Visit a new landmark, welcome more companions, or raise a new generation.','world','Return to world'];
 $('guideNextTitle').textContent=next[0];$('guideNextText').textContent=next[1];guideDestination=next[2];guideTarget=next[4]||null;$('guideNextButton').textContent=next[3];
 $('guideUnlocks').innerHTML=Object.entries(R.habitats).map(([key,h])=>{
 const open=R.unlocked(state,key);const requirements=h.unlock.map(([k,n])=>{const current=R.effective(state,k);return R.traits[k].name+' '+Math.min(current,n)+'/'+n;}).join(' or ');
 return '<article class="guide-habitat '+(open?'open':'locked')+'"><img src="'+asset('habitat',key)+'" alt=""><div><b>'+esc(h.name)+'</b><small>'+esc(open?'Unlocked':requirements)+'</small></div><span>'+ (open?'Open':'Locked')+'</span></article>';
 }).join('');
 }
 function renderJournal(){
 $('journalStats').textContent=state.completed+' activities completed';
 const milestones=[['First steps',state.completed>=1],['First metamorphosis',state.tier>=1],['Experienced traveler',state.discoveries.length>=3],['Mature companion',state.tier===2],['Home builder',state.shelter>=1],['World explorer',state.discoveries.length===8],['New generation',state.generation>=2]];
 $('milestones').innerHTML=milestones.map(([x,ok])=>'<span class="'+(ok?'earned':'')+'">'+(ok?'✓ ':'○ ')+x+'</span>').join('');
 $('codex').innerHTML=state.codex.map(x=>'<span>'+esc(x)+'</span>').join('');
 $('log').replaceChildren(...state.log.map(x=>{const d=document.createElement('div');d.textContent=x;return d;}));
 }
 function setTab(name){if(active&&name!=='explore')return;tab=name;for(const b of document.querySelectorAll('[data-tab]')){const selected=b.dataset.tab===name;b.setAttribute('aria-selected',String(selected));$(b.dataset.tab+'Panel').hidden=!selected;}if(name==='world'){$('game').dataset.world='active';window.scrollTo(0,0);}else delete $('game').dataset.world;field.sync(state,name==='world');if(name==='guide')$('guidePanel').scrollIntoView({block:'start'});}
 function stopTiming(){if(raf)cancelAnimationFrame(raf);raf=0;}
 function beginActivity(a){if(active)return;active=R.challenge(state,a);if(!active){status('This activity is not available right now.');return;}answers=[];round=0;status('');$('game').dataset.challenge='active';setTab('explore');$('exploreHub').hidden=true;$('challenge').hidden=false;window.scrollTo(0,0);document.querySelectorAll('[data-tab]').forEach(b=>b.disabled=b.dataset.tab!=='explore');renderRound();}
 function renderRound(){
 stopTiming();locked=false;studied=false;sequence=[];const a=R.activities[active.activity],r=active.rounds[round],h=R.habitats[active.habitat];
 updateImage($('challengeArt'),asset('habitat',active.habitat),h.name);$('challengeHabitat').textContent=h.name+' · '+R.traits[a.trait].name;$('challengeTitle').textContent=a.name;$('challengeDescription').textContent=a.description;
 $('roundLabel').textContent='Round '+(round+1)+' / 3';$('roundScore').textContent=answers.filter((x,i)=>R.correct(active,i,x)).length+' correct';$('roundDots').innerHTML=[0,1,2].map(i=>'<i class="'+(i<round?(R.correct(active,i,answers[i])?'good':'miss'):i===round?'current':'')+'"></i>').join('');
 $('challengeFeedback').textContent='';$('nextRound').hidden=true;$('nextRound').textContent=round===2?'Finish activity':'Next challenge →';$('cancelChallenge').textContent='Return to habitat';
 const body=$('challengeBody');body.innerHTML='<h3>'+esc(r.prompt)+'</h3>';
 if(active.kind==='choice'||active.kind==='route'){body.innerHTML+='<div class="choices '+(active.kind==='route'?'lanes':'')+'">'+r.options.map((label,i)=>'<button data-answer="'+i+'"><span>'+(active.kind==='route'?['↖','↑','↗'][i]:['A','B','C'][i])+'</span>'+esc(label)+'</button>').join('')+'</div>';}
 else if(active.kind==='memory'){body.innerHTML+='<div class="memory-sequence" id="memorySequence">'+r.sequence.map(v=>'<span>'+R.symbols[v]+'</span>').join('')+'</div><button class="primary wide" id="memoryReady">I remember — hide symbols</button><div id="memoryInputs" class="memory-inputs" hidden>'+R.symbols.map((v,i)=>'<button data-symbol="'+i+'" aria-label="Symbol '+(i+1)+'">'+v+'</button>').join('')+'</div><p id="memoryEntry"></p>';}
 else {body.innerHTML+='<div class="wind-track" id="windTrack" role="img" aria-label="Moving marker and target window"><i class="wind-zone" style="left:'+((r.center-r.width/2)*100)+'%;width:'+r.width*100+'%"></i><i id="windMarker" class="wind-marker"></i></div><button id="catchWind" class="primary wide">Catch the current</button><p class="hint">Time the marker inside the green window.</p>';timingStart=performance.now();const tick=now=>{if(!active||locked)return;const x=((now-timingStart)/r.period)%2;pos=x<1?x:2-x;$('windMarker').style.left=pos*100+'%';raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);}
 }
 function answer(input){if(!active||locked)return;locked=true;stopTiming();answers.push(input);const ok=R.correct(active,round,input);$('challengeFeedback').textContent=ok?'✓ Your creature navigated successfully.':'Not quite. Adaptation takes practice.';$('challengeFeedback').className='challenge-feedback '+(ok?'good':'miss');$('challengeBody').querySelectorAll('button').forEach(b=>b.disabled=true);$('nextRound').hidden=false;}
 function endActivity(){stopTiming();active=null;answers=[];delete $('game').dataset.challenge;$('exploreHub').hidden=false;$('challenge').hidden=true;document.querySelectorAll('[data-tab]').forEach(b=>b.disabled=false);render();}
 function finishRound(){if(!active||!locked)return;if(round<2){round++;renderRound();return;}const result=R.complete(state,active,answers);endActivity();status(result?(result.success?'Activity complete · +'+result.imprints+' imprints ('+result.hits+'/3).':'Activity incomplete · '+result.hits+'/3 correct. Rest and try again.'):'Activity was not valid.');}
 $('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b)setTab(b.dataset.tab);};$('careActions').onclick=e=>{const b=e.target.closest('[data-care]');if(b&&R.care(state,b.dataset.care)){render();status(careNames[b.dataset.care]);}};
 $('sanctuaryGuide').onclick=()=>{setTab('guide');$('guidePanel').scrollIntoView({block:'start'});};$('guideExplore').onclick=()=>setTab('world');$('guideActivities').onclick=()=>{setTab('explore');$('activityList').scrollIntoView({block:'start'});};$('guideNextButton').onclick=()=>{setTab(guideDestination);if(guideDestination==='explore')$('activityList').scrollIntoView({block:'start'});else if(guideTarget)field.navigate(guideTarget);};
 $('exploreNow').onclick=()=>setTab('world');$('habitatList').onclick=e=>{const b=e.target.closest('[data-habitat]');if(b&&R.travel(state,b.dataset.habitat)){render();status('Exploring '+R.habitats[state.habitat].name+'.');}};
 $('activityList').onclick=e=>{const b=e.target.closest('[data-activity]');if(b)beginActivity(b.dataset.activity);};$('followPreference').onclick=()=>{const a=R.preferred(state);if(a)beginActivity(a);};
 $('challengeBody').onclick=e=>{const b=e.target.closest('button');if(!b||!active||locked)return;if(b.hasAttribute('data-answer'))answer(Number(b.dataset.answer));else if(b.id==='catchWind')answer(pos);else if(b.id==='memoryReady'){studied=true;$('memorySequence').textContent='Listen carefully…';b.hidden=true;$('memoryInputs').hidden=false;}else if(studied&&b.hasAttribute('data-symbol')){sequence.push(Number(b.dataset.symbol));$('memoryEntry').textContent=sequence.map(i=>R.symbols[i]).join('  ');if(sequence.length===active.rounds[round].sequence.length)answer(sequence.slice());}};
 $('nextRound').onclick=finishRound;$('cancelChallenge').onclick=()=>{endActivity();status('Activity left. No stamina or imprints changed.');};
 $('nameButton').onclick=()=>{const name=window.prompt('Name your companion',state.name);if(name!==null&&name.trim()){state.name=name.trim().slice(0,30);render();}};
 $('offspring').onclick=()=>{if(!R.canInherit(state))return;const name=window.prompt('Name the new hatchling (your current companion joins the family tree)','Sprout');if(name===null)return;const next=R.offspring(state,name);if(next){state=next;render();setTab('lineage');status('Welcome generation '+state.generation+'!');}};
 $('reset').onclick=()=>{if(window.confirm('Start a completely new lineage? Your current Evolutia progress will be replaced.')){state=R.fresh();setTab('sanctuary');render();status('A new lineage begins.');}};
 render();setTab('sanctuary');
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();

