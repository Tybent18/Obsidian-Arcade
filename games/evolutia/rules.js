/* Evolutia: Living Ecosystem — pure deterministic rules, no DOM or combat. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./ecosystem.js'):root.EvolutiaEcosystem,typeof module==='object'&&module.exports?require('./homestead.js'):root.EvolutiaHomestead,typeof module==='object'&&module.exports?require('./expanse.js'):root.EvolutiaExpanse);if(typeof module==='object'&&module.exports)module.exports=api;else root.EvolutiaRules=api;})(globalThis,function(E,H,T){
'use strict';
const VERSION=2, SAVE_KEY='evolutia-life-v2', clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const traits={
 aquatic:{name:'Aquatic',color:'#75d6e8',form:'Tidefin',adult:'Reefstrider',ability:'Swim against currents and descend into deeper water.'},
 aerial:{name:'Aerial',color:'#a4cfff',form:'Skyglider',adult:'Cloudwing',ability:'Glide across gaps and navigate winds.'},
 terrestrial:{name:'Terrestrial',color:'#eac08a',form:'Stonepaw',adult:'Dunewarden',ability:'Traverse unstable ground and resist harsh temperatures.'},
 botanical:{name:'Botanical',color:'#95db86',form:'Bloomcoat',adult:'Grovekeeper',ability:'Forage efficiently and cultivate sanctuary plants.'},
 sensory:{name:'Sensory',color:'#bba8f5',form:'Echofox',adult:'Gloomseer',ability:'Find hidden routes using sound and low-light senses.'},
 social:{name:'Social',color:'#f6b996',form:'Kindred',adult:'Harmonytail',ability:'Understand neighboring creatures and cooperate.'},
 cognition:{name:'Cognitive',color:'#e2c7ff',form:'Mindweaver',adult:'Lumenwright',ability:'Recognize patterns and operate ancient mechanisms.'}
};
const personalities={adventurous:'Seeks new routes and unfamiliar habitats.',cautious:'Enjoys shelter, gathering and predictable surroundings.',social:'Prefers helping and bonding with other creatures.',inventive:'Enjoys patterns, signals and clever solutions.'};
const habitats={
 meadow:{name:'Sunpetal Meadow',desc:'A sheltered birthplace full of wildflowers and gentle streams.',unlock:[],activities:['forage','wind','bond','pattern','garden']},
 forest:{name:'Elderwood Forest',desc:'Ancient roots, hidden paths and mossy nesting grounds.',unlock:[],activities:['climb','forage','echo','nest']},
 coast:{name:'Tideglass Lagoon',desc:'Shallow pools give way to luminous reef corridors.',unlock:[],activities:['swim','forage','bond','dive']},
 dunes:{name:'Amber Dunes',desc:'Heat, shifting sand and carefully guarded oases.',unlock:[['terrestrial',4]],activities:['climb','forage','pattern']},
 mountain:{name:'Frostsong Peaks',desc:'High ridges and changing winds reward steady footing.',unlock:[['terrestrial',4],['aerial',4]],activities:['climb','wind','nest']},
 cavern:{name:'Lumen Caves',desc:'Sound and crystal reflections guide the way through darkness.',unlock:[['sensory',4]],activities:['echo','pattern','swim']},
 sky:{name:'Cloudroot Isles',desc:'Floating gardens connected by currents and narrow air bridges.',unlock:[['aerial',8]],activities:['wind','climb','bond']},
 ruins:{name:'Astral Observatory',desc:'Ancient arrangements of light and stone await curious minds.',unlock:[['cognition',4],['social',4]],activities:['pattern','echo','bond','mechanism','cooperate']}
};
const activities={
 forage:{name:'Forage',trait:'botanical',personality:'cautious',kind:'choice',description:'Read clues and identify nourishing plants.',cost:10,reward:'food'},
 swim:{name:'Navigate currents',trait:'aquatic',personality:'adventurous',kind:'route',description:'Choose a safe lane through currents and rocky passages.',cost:13,reward:'food'},
 wind:{name:'Ride the breeze',trait:'aerial',personality:'adventurous',kind:'timing',description:'Catch the safe window of a moving air current.',cost:12,reward:'knowledge'},
 climb:{name:'Traverse terrain',trait:'terrestrial',personality:'cautious',kind:'route',description:'Follow sturdy footholds without stepping onto unstable terrain.',cost:12,reward:'materials'},
 echo:{name:'Listen for echoes',trait:'sensory',personality:'inventive',kind:'memory',description:'Remember the order of luminous signals.',cost:11,reward:'knowledge'},
 bond:{name:'Befriend wildlife',trait:'social',personality:'social',kind:'choice',description:'Observe another creature and choose a considerate response.',cost:9,reward:'bonds'},
 pattern:{name:'Solve nature patterns',trait:'cognition',personality:'inventive',kind:'choice',description:'Complete sequences and recognize natural patterns.',cost:11,reward:'knowledge'},
 dive:{name:'Dive to the deep reef',trait:'aquatic',personality:'adventurous',kind:'route',description:'Read depth and current readings to find a safe route.',cost:15,reward:'knowledge',requires:6},
 garden:{name:'Cultivate wild plants',trait:'botanical',personality:'cautious',kind:'choice',description:'Match the plants to the conditions they need.',cost:11,reward:'food',requires:4},
 mechanism:{name:'Decode the observatory',trait:'cognition',personality:'inventive',kind:'memory',description:'Remember longer sequences of ancient light signals.',cost:14,reward:'knowledge',requires:6},
 cooperate:{name:'Help a traveling neighbor',trait:'social',personality:'social',kind:'choice',description:'Read signals and cooperate without frightening wildlife.',cost:12,reward:'bonds',requires:6},
 nest:{name:'Gather nesting materials',trait:'terrestrial',personality:'cautious',kind:'choice',description:'Choose suitable materials for a safe, comfortable nest.',cost:10,reward:'materials'}
};
const symbols=['✦','❖','●','▲'], blank=keys=>Object.fromEntries(keys.map(k=>[k,0])), traitKeys=Object.keys(traits), personKeys=Object.keys(personalities);
function rng(seed){let s=2166136261;for(const ch of String(seed))s=Math.imul(s^ch.charCodeAt(0),16777619);return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function shuffle(r,a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function fresh(seed='living-world',name='Sprout'){
 return {positions:{},scenery:[],homestead:H.fresh(),opened:['meadow','forest','coast'],ecosystem:E.fresh(String(seed).slice(0,64)),version:VERSION,seed:String(seed).slice(0,64),name:String(name).trim().slice(0,30)||'Sprout',day:1,slot:0,generation:1,stamina:100,vitality:100,nourishment:85,mood:75,food:4,materials:0,knowledge:0,bonds:0,shelter:0,habitat:'meadow',traits:blank(traitKeys),inherited:blank(traitKeys),personality:blank(personKeys),tier:0,form:[],history:['Sprout'],completed:0,attempts:0,visits:['meadow'],discoveries:[],mastery:{},codex:['Sprout'],lineage:[],mutation:null,log:['A new Sprout has hatched. Its future comes from experience.']};
}
const int=(n,max=999999)=>Number.isSafeInteger(n)?clamp(n,0,max):0;
function sanitize(raw){
 if(!raw||raw.version!==VERSION||typeof raw.seed!=='string')return fresh();
 let s=fresh(raw.seed,typeof raw.name==='string'?raw.name:'Sprout');
 for(const k of ['food','materials','knowledge','bonds','completed','attempts'])s[k]=int(raw[k]);
 for(const k of ['stamina','vitality','nourishment','mood'])if(Number.isSafeInteger(raw[k]))s[k]=int(raw[k],100);
 s.day=Math.max(1,int(raw.day));s.slot=int(raw.slot,3);s.generation=Math.max(1,int(raw.generation));s.shelter=int(raw.shelter,3);
 for(const k of traitKeys){s.traits[k]=int(raw.traits?.[k]);s.inherited[k]=int(raw.inherited?.[k],12);}
 for(const k of personKeys)s.personality[k]=int(raw.personality?.[k]);
 s.tier=int(raw.tier,2);s.form=Array.isArray(raw.form)?[...new Set(raw.form.filter(k=>own(traits,k)))].slice(0,2):[];
 if(s.tier>0&&!s.form.length){s.tier=0;}
 const safeList=(a,max=100)=>Array.isArray(a)?a.filter(x=>typeof x==='string').map(x=>x.slice(0,160)).slice(-max):[];
 s.history=safeList(raw.history,4);if(!s.history.length)s.history=['Sprout'];
 s.visits=[...new Set(['meadow',...safeList(raw.visits).filter(k=>own(habitats,k))])];
 s.discoveries=[...new Set(safeList(raw.discoveries).filter(k=>own(habitats,k)))];
 s.codex=[...new Set(['Sprout',...safeList(raw.codex,100)])];s.log=safeList(raw.log,30);
 if(raw.mastery&&typeof raw.mastery==='object')for(const h of Object.keys(habitats))for(const a of habitats[h].activities){const k=h+':'+a;if(raw.mastery[k])s.mastery[k]=int(raw.mastery[k]);}
 s.lineage=Array.isArray(raw.lineage)?raw.lineage.filter(x=>x&&typeof x.name==='string'&&typeof x.form==='string').slice(-40).map(x=>({name:x.name.slice(0,30),form:x.form.slice(0,80),generation:Math.max(1,int(x.generation)),discoveries:int(x.discoveries,8)})):[];
 for(const h of Object.keys(habitats)){const p=raw.positions?.[h];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1){const q=T.nearest(h,p);if(q)s.positions[h]=q;}}s.scenery=[...new Set(safeList(raw.scenery).filter(id=>Object.keys(T.landmarks).some(h=>T.scenery(h).some(p=>p.id===id))))];s.homestead=H.restore(raw.homestead);s.opened=Object.keys(habitats).filter(h=>!habitats[h].unlock.length||Array.isArray(raw.opened)&&raw.opened.includes(h));s.ecosystem=E.restore(s.seed,raw.ecosystem);s.mutation=own(traits,raw.mutation)?raw.mutation:null;s.habitat=own(habitats,raw.habitat)&&unlocked(s,raw.habitat)?raw.habitat:'meadow';evolve(s);return s;
}
const total=s=>traitKeys.reduce((n,k)=>n+s.traits[k],0), effective=(s,k)=>s.traits[k]+s.inherited[k];
function ranking(s){return traitKeys.slice().sort((a,b)=>s.traits[b]-s.traits[a]||s.inherited[b]-s.inherited[a]||traitKeys.indexOf(a)-traitKeys.indexOf(b));}
function formName(s){if(!s.tier||!s.form.length)return 'Sprout';if(s.form.length===2)return traits[s.form[0]].name+'–'+traits[s.form[1]].name+' Chimera';return s.tier===1?traits[s.form[0]].form:traits[s.form[0]].adult;}
function artKey(s){return s.tier===0?'origin':s.form.length===2?'hybrid':s.form[0];}
function portraitKey(s){return s.tier!==2?artKey(s):s.form.length===2&&s.form.includes('botanical')&&s.form.includes('aerial')?'adult-grovewing':'adult-'+artKey(s);}
function dominantPersonality(s){return personKeys.some(k=>s.personality[k])?personKeys.slice().sort((a,b)=>s.personality[b]-s.personality[a]||personKeys.indexOf(a)-personKeys.indexOf(b))[0]:null;}
function message(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,30);}
function evolve(s){const r=ranking(s);while(s.tier<2&&total(s)>=(s.tier===0?8:24)){
 s.tier++;s.form=s.tier===2&&s.traits[r[1]]>=6&&s.traits[r[0]]-s.traits[r[1]]<=3?r.slice(0,2):[r[0]];const form=formName(s);
 s.history.push(form);if(!s.codex.includes(form))s.codex.push(form);s.vitality=clamp(s.vitality+15,0,100);s.stamina=clamp(s.stamina+20,0,100);message(s,'Metamorphosis! '+form+' emerged from your experiences.');
 }remember(s);return s;
}
const phases=['Dawn','Daylight','Dusk','Night'], seasons=['Bloom','Suncrest','Harvest','Frost'];
function weather(s,h=s.habitat){const r=rng(s.seed+'|'+s.day+'|'+h),types=h==='dunes'?['Dry heat','Clear','Sand gusts']:h==='mountain'?['Frost','Clear','Crosswinds']:h==='sky'?['Crosswinds','Clear','Cloud mist']:h==='coast'?['High tide','Clear','Sea breeze']:h==='cavern'?['Still air','Dripping water','Crystal fog']:['Clear','Light rain','Golden haze'];return pick(r,types);}
function time(s){return {phase:phases[s.slot],season:seasons[Math.floor((s.day-1)/12)%4],weather:weather(s)};}
function advance(s){s.slot++;if(s.slot===4){s.slot=0;s.day++;s.nourishment=clamp(s.nourishment-3,0,100);}if(s.nourishment===0)s.vitality=clamp(s.vitality-5,0,100);if(s.vitality===0){s.habitat='meadow';s.vitality=35;s.stamina=30;s.nourishment=35;message(s,'A sanctuary keeper carried your exhausted companion home. Rest and recover.');}E.tick(s,weather);}
function unlocked(s,h){return own(habitats,h)&&(!habitats[h].unlock.length||s.opened?.includes(h)||habitats[h].unlock.some(([k,n])=>effective(s,k)>=n));}
function remember(s){s.opened=Object.keys(habitats).filter(h=>unlocked(s,h));}
function requirement(h){return habitats[h].unlock.map(([k,n])=>traits[k].name+' '+n).join(' or ');}
function travel(s,h){if(!unlocked(s,h))return false;remember(s);s.habitat=h;if(!s.visits.includes(h)){s.visits.push(h);message(s,'Discovered '+habitats[h].name+'.');}return true;}
function cross(s,h){const gate=H.crossing(s.habitat,h);return gate&&travel(s,h)?H.arrival(gate.direction):null;}
function cost(s,a){let v=activities[a].cost;const w=weather(s);if(['Dry heat','Frost','Crosswinds','High tide','Sand gusts'].includes(w))v+=2;if(E.health(E.world(s).habitats[s.habitat])<45)v+=2;if(s.mood<35)v+=2;if(s.vitality<30)v+=2;return Math.max(5,v-Math.min(5,Math.floor(effective(s,activities[a].trait)/4)));}
function available(s,a){return own(activities,a)&&habitats[s.habitat].activities.includes(a)&&(a!=='forage'||E.world(s).habitats[s.habitat].flora>=15)&&effective(s,activities[a].trait)>=(activities[a].requires||0)&&s.stamina>=cost(s,a)&&s.nourishment>=5;}
const choices={
 forage:[['A plant has plump ripe fruit. Which is ready?',['Ripe fruit','Bitter leaf','Dry husk'],0],['The safe berry has a smooth mint-colored leaf. Which patch?',['Spiny scarlet leaves','Smooth mint leaves','Black mottled stems'],1],['You need a fresh water-rich snack. Which plant?',['Dry reed','Pale dust root','Juicy waterfruit'],2],['A bud is still growing. What should you collect?',['Fallen ripe seed','Unopened bud','Entire living stem'],0]],
 bond:[['A shy creature steps back. What helps it feel secure?',['Rush forward','Give it space','Chase it'],1],['A neighbor offers a small fruit. What do you do?',['Share a snack','Take its entire basket','Ignore its signal'],0],['A creature is struggling to carry a twig. What helps?',['Pull it away','Make a loud display','Offer to help'],2],['A sleepy creature curls up. What do you do?',['Shake it awake','Let it rest','Follow it closely'],1]],
 nest:[['A storm is approaching. Which nest material adds insulation?',['Sharp stone','Soft dry moss','Wet leaf'],1],['Choose a flexible material that can weave a nest.',['Brittle crystal','Loose sand','Willow fiber'],2],['Choose a stable foundation.',['Broad rooted branch','Slippery reed','Loose pebble'],0],['Choose an absorbent lining.',['Wet clay','Dry seed fluff','Sharp shell'],1]]
};
choices.cooperate=choices.bond;choices.garden=[['A seedling is wilting in dry soil. What helps?',['Water the roots','Remove its roots','Add dry sand'],0],['A shade-loving fern needs a place to grow. Where?',['High exposed rock','Under the canopy','Direct midday sun'],1],['A flowering plant has outgrown its tiny pot. What helps?',['Remove its leaves','Keep it cramped','Give roots more soil'],2],['A healthy young seed is ready to plant. What soil works best?',['Loose moist soil','Bare stone','Salt crust'],0]];
const patterns=[['1, 2, 4, 8, …',['12','16','10'],1],['Leaf, star, leaf, star, …',['Leaf','Star','Moon'],0],['2, 5, 8, 11, …',['13','15','14'],2],['▲ ● ● ▲ ● ● …',['▲','●','✦'],0],['3, 6, 9, …',['10','12','13'],1],['✦ ❖ ▲ ✦ ❖ …',['❖','▲','✦'],1]];
function choiceRound(r,row){const [prompt,opts,answer]=row;const shuffled=shuffle(r,opts.map((label,i)=>({label,correct:i===answer})));return {prompt,options:shuffled.map(x=>x.label),answer:shuffled.findIndex(x=>x.correct)};}
function challenge(s,a){if(!available(s,a))return null;const activity=activities[a],r=rng(s.seed+'|'+s.generation+'|'+s.habitat+'|'+a+'|'+s.attempts),rank=Math.min(3,s.mastery[s.habitat+':'+a]||0),rounds=[],pool=activity.kind==='choice'?shuffle(r,a==='pattern'?patterns:choices[a]):[];
 for(let i=0;i<3;i++){
 if(activity.kind==='choice')rounds.push(choiceRound(r,pool[i]));
 else if(activity.kind==='route'){const safe=Math.floor(r()*3),water=a==='swim'||a==='dive';if(rank>0||a==='dive'){const low=1+Math.floor(r()*3),high=low+2;const options=Array.from({length:3},(_,k)=>{const hazard=k===safe?low:high+Math.floor(r()*3);const support=k===safe?high:k===((safe+1)%3)?high+1:low;return water?'Current '+hazard+' · Depth '+support:'Instability '+hazard+' · Grip '+support;});rounds.push({prompt:water?'Choose current ≤ '+low+' and depth ≥ '+high+'.':'Choose instability ≤ '+low+' and grip ≥ '+high+'.',options,answer:safe});}else{const labels=water?['Strong undertow','Gentle current','Sharp coral']:['Loose gravel','Firm ledge','Cracked rock'];const options=labels.filter((_,k)=>k!==1);options.splice(safe,0,labels[1]);rounds.push({prompt:water?'Read the lanes. Swim through the gentle current.':'Inspect the footholds. Choose the firm ledge.',options,answer:safe});}}
 else if(activity.kind==='memory'){const length=(a==='mechanism'?4:3)+Math.min(2,rank);rounds.push({prompt:'Remember the sequence, then repeat it.',sequence:Array.from({length},()=>Math.floor(r()*symbols.length))});}
 else {const center=.24+r()*.52,width=Math.max(.15,.27-rank*.025+Math.min(.1,effective(s,'aerial')*.004));rounds.push({prompt:'Catch the breeze when the marker crosses the glowing window.',center,width,period:1800-rank*150});}
 }
 return {id:s.generation+'-'+s.attempts+'-'+s.habitat+'-'+a,habitat:s.habitat,activity:a,kind:activity.kind,cost:cost(s,a),rounds,rank};
}
function correct(c,index,input){const r=c.rounds[index];if(!r)return false;if(c.kind==='memory')return Array.isArray(input)&&input.length===r.sequence.length&&input.every((v,i)=>v===r.sequence[i]);if(c.kind==='timing')return Number.isFinite(input)&&Math.abs(input-r.center)<=r.width/2;return Number.isInteger(input)&&input===r.answer;}
function complete(s,c,answers){if(!c||!Array.isArray(answers)||answers.length!==3||s.habitat!==c.habitat||!available(s,c.activity))return null;const expected=challenge(s,c.activity);if(!expected||c.id!==expected.id)return null;
 const a=activities[c.activity],hits=answers.reduce((n,x,i)=>n+Number(correct(expected,i,x)),0),success=hits>=2;const oldPerson=dominantPersonality(s),key=c.habitat+':'+c.activity;
 s.attempts++;s.stamina=clamp(s.stamina-expected.cost,0,100);s.nourishment=clamp(s.nourishment-5,0,100);
 if(success){const imprints=hits===3?3:2;s.completed++;s.traits[a.trait]=int(s.traits[a.trait]+imprints);s.personality[a.personality]++;s.mastery[key]=(s.mastery[key]||0)+1;E.activityImpact(s,c.activity);if(c.activity==='forage')H.collect(s,c.habitat);
 if(!s.discoveries.includes(c.habitat))s.discoveries.push(c.habitat);
 const amount=a.reward==='food'?2+(hits===3?1:0)+(effective(s,'botanical')>=8?1:0):a.reward==='materials'?2:1;s[a.reward]=int(s[a.reward]+amount);s.mood=clamp(s.mood+(oldPerson===a.personality?8:5),0,100);message(s,a.name+' completed ('+hits+'/3) · +'+imprints+' '+traits[a.trait].name+' imprints, +'+amount+' '+a.reward+'.');evolve(s);
 }else{s.vitality=clamp(s.vitality-(4+(3-hits)*2),0,100);s.mood=clamp(s.mood-5,0,100);message(s,a.name+' was difficult ('+hits+'/3). Your creature learned safely from the setback; rest and try again.');}
 advance(s);return {hits,success,imprints:success?(hits===3?3:2):0};
}
function care(s,action){if(action==='feed'){if(s.food<1)return false;s.food--;s.nourishment=clamp(s.nourishment+35,0,100);s.vitality=clamp(s.vitality+10,0,100);s.stamina=clamp(s.stamina+8,0,100);message(s,'Shared a nourishing meal.');}
 else if(action==='rest'){s.stamina=clamp(s.stamina+28+s.shelter*8+(E.placed(s,'perch')?8:0),0,100);s.vitality=clamp(s.vitality+14+s.shelter*4,0,100);s.nourishment=clamp(s.nourishment-2,0,100);message(s,'Rested in the sanctuary.');}
 else if(action==='play'){if(s.stamina<5||s.nourishment<5)return false;s.stamina-=5;s.nourishment-=4;s.mood=clamp(s.mood+20+(E.placed(s,'lantern')?8:0),0,100);s.personality.social++;message(s,'Spent time playing together.');}
 else if(action==='build'){const price=3+s.shelter*2;if(s.materials<price||s.shelter===3)return false;s.materials-=price;s.shelter++;message(s,'Improved the sanctuary to level '+s.shelter+'.');}
 else if(action==='gather'){H.home(s).ingredients.berries=Math.min(999999,H.home(s).ingredients.berries+1);s.food=clamp(s.food+1,0,999999);s.mood=clamp(s.mood+1,0,100);message(s,'Collected a fallen fruit near camp (no imprint).');}
 else return false;advance(s);return true;}
function preferred(s){const p=dominantPersonality(s),options=habitats[s.habitat].activities.filter(a=>available(s,a));return options.find(a=>activities[a].personality===p)||options[0]||null;}
function canInherit(s){return s.tier===2&&s.discoveries.length>=3&&s.shelter>=1&&H.capacity(s)>0;}
function offspring(s,name){if(!canInherit(s))return null;const next=fresh(s.seed,name),r=ranking(s),random=rng(s.seed+'|lineage|'+s.generation);
 next.generation=s.generation+1;next.day=s.day+1;next.inherited[r[0]]=Math.min(6,Math.floor(effective(s,r[0])/4));next.inherited[r[1]]=Math.min(3,Math.floor(effective(s,r[1])/5));if(random()<.2){const k=pick(random,traitKeys.filter(k=>!next.inherited[k]));next.inherited[k]++;next.mutation=k;}
 next.lineage=[...s.lineage,{name:s.name,form:formName(s),generation:s.generation,discoveries:s.discoveries.length}].slice(-40);next.codex=s.codex.slice();next.shelter=s.shelter;next.food=Math.max(4,s.food);next.materials=s.materials;next.knowledge=s.knowledge;next.ecosystem=E.restore(s.seed,s.ecosystem);next.scenery=s.scenery.slice();next.positions=JSON.parse(JSON.stringify(s.positions));next.opened=Object.keys(habitats).filter(h=>unlocked(s,h)||unlocked(next,h));H.inheritLegacy(s,next);
 message(next,'Generation '+next.generation+' hatched. Inherited traits open paths but do not count toward metamorphosis.');if(next.mutation)message(next,'A rare inherited variation: '+traits[next.mutation].name+'.');return next;
}
function worldAction(s,id,action){const result=E.interact(s,s.habitat,id,action,weather);if(!result)return null;if(action==='harvest'){H.collect(s);result.message+=' Collected berries and '+H.ingredients[H.regional[s.habitat]].toLowerCase()+'.';}if(result.trait){s.traits[result.trait]=int(s.traits[result.trait]+1);const person={aquatic:'adventurous',aerial:'adventurous',terrestrial:'cautious',botanical:'cautious',sensory:'inventive',social:'social',cognition:'inventive'}[result.trait];s.personality[person]=int(s.personality[person]+1);if(result.trait==='social')s.bonds=int(s.bonds+1);result.message+=' +1 '+traits[result.trait].name+' imprint.';evolve(s);}if((action==='observe'||action==='rare')&&!s.discoveries.includes(s.habitat))s.discoveries.push(s.habitat);message(s,result.message);if(result.advances)advance(s);return result;}
function discoverScenery(s,id){const p=T.scenery(s.habitat).find(x=>x.id===id);if(!p||s.scenery.includes(id))return null;s.scenery.push(id);s.knowledge=int(s.knowledge+1);message(s,"Discovered "+p.name+" · +1 Knowledge.");return p;}
function wait(s){advance(s);message(s,'Watched the habitat as time passed.');}
return Object.freeze({worldAction,discoverScenery,wait,remember,cross,VERSION,SAVE_KEY,traits,personalities,habitats,activities,symbols,traitKeys,personKeys,fresh,sanitize,rng,total,effective,ranking,formName,artKey,portraitKey,dominantPersonality,evolve,time,weather,unlocked,requirement,travel,cost,available,challenge,correct,complete,care,preferred,canInherit,offspring});
});

