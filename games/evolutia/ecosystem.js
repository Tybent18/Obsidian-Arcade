/* Persistent non-combat ecology. Pure state transitions shared with the browser and tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EvolutiaEcosystem=api;})(globalThis,function(){
'use strict';
const VERSION=1,MAX_WILDLIFE=7,MAX_RESOURCE=999999,keys=['meadow','forest','coast','dunes','mountain','cavern','sky','ruins'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),integer=(n,lo,hi,fallback=lo)=>Number.isSafeInteger(n)?clamp(n,lo,hi):fallback;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function rng(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const personas={social:'Sociable',cautious:'Shy',adventurous:'Adventurous',inventive:'Curious'};
const species={
 leafling:{name:'Leafling',sprite:'botanical',trait:'botanical',home:'meadow'},
 sunflutter:{name:'Sunflutter',sprite:'aerial',trait:'aerial',home:'meadow'},
 barktail:{name:'Barktail',sprite:'terrestrial',trait:'terrestrial',home:'forest'},
 duskleaf:{name:'Duskleaf',sprite:'sensory',trait:'sensory',home:'forest'},
 tidekip:{name:'Tidekip',sprite:'aquatic',trait:'aquatic',home:'coast'},
 pearltail:{name:'Pearltail',sprite:'social',trait:'social',home:'coast'},
 dunefox:{name:'Dunefox',sprite:'terrestrial',trait:'terrestrial',home:'dunes'},
 sandseer:{name:'Sandseer',sprite:'cognition',trait:'cognition',home:'dunes'},
 frostwing:{name:'Frostwing',sprite:'aerial',trait:'aerial',home:'mountain'},
 snowpaw:{name:'Snowpaw',sprite:'terrestrial',trait:'terrestrial',home:'mountain'},
 echolet:{name:'Echolet',sprite:'sensory',trait:'sensory',home:'cavern'},
 glintfish:{name:'Glintfish',sprite:'aquatic',trait:'aquatic',home:'cavern'},
 cloudkit:{name:'Cloudkit',sprite:'aerial',trait:'aerial',home:'sky'},
 skyfriend:{name:'Skyfriend',sprite:'social',trait:'social',home:'sky'},
 runefox:{name:'Runefox',sprite:'cognition',trait:'cognition',home:'ruins'},
 lanternling:{name:'Lanternling',sprite:'social',trait:'social',home:'ruins'}
};
const biomes={meadow:[70,72,'leafling','sunflutter'],forest:[78,72,'barktail','duskleaf'],coast:[62,82,'tidekip','pearltail'],dunes:[43,43,'dunefox','sandseer'],mountain:[56,68,'frostwing','snowpaw'],cavern:[62,70,'echolet','glintfish'],sky:[68,62,'cloudkit','skyfriend'],ruins:[54,61,'runefox','lanternling']};
const names=['Aster','Bramble','Clover','Dawn','Ember','Fern','Glimmer','Hazel','Indigo','Juno','Kite','Lumi','Moss','Nim','Opal','Pip','Quill','Ripple','Sable','Tansy','Umber','Vesper','Wren','Yarrow','Zephyr'];
const rareSpecies={
 moonveil:{name:'Moonveil',sprite:'moonveil',trait:'sensory',habitats:['cavern'],hint:'Night in a flourishing Lumen Caves (health 65+).',condition:(s,b)=>s.slot===3&&health(b)>=65},
 reefstar:{name:'Reefstar',sprite:'reefstar',trait:'aquatic',habitats:['coast'],hint:'High tide at Tideglass Lagoon with water 75+.',condition:(s,b,w)=>w==='High tide'&&b.water>=75},
 bloomhart:{name:'Bloomhart',sprite:'bloomhart',trait:'botanical',habitats:['meadow','forest'],hint:'Dawn in meadow or forest with vegetation 85+.',condition:(s,b)=>s.slot===0&&b.flora>=85},
 sunshard:{name:'Sunshard',sprite:'sunshard',trait:'cognition',habitats:['mountain','ruins'],hint:'Dusk on the Peaks or Observatory (health 70+).',condition:(s,b)=>s.slot===2&&health(b)>=70}
};
const furnishings={
 garden:{name:'Bloom garden',icon:'garden',price:3,desc:'Produces 1 food at dawn; supports nearby meadow vegetation.'},
 pond:{name:'Moonwater pond',icon:'pond',price:4,desc:'Supports meadow water at dawn.'},
 perch:{name:'Canopy perch',icon:'perch',price:3,desc:'+8 stamina restored when resting.'},
 lantern:{name:'Glow lantern',icon:'lantern',price:3,desc:'+8 mood when playing together.'},
 guest:{name:'Guest nook',icon:'guest',price:5,desc:'Raises sanctuary visitor capacity from one to three.'},
 mosaic:{name:'Star mosaic',icon:'mosaic',price:2,desc:'A decorative pattern of polished stone.'}
};
const spots=[{id:'berries',name:'Wild food patch',action:'harvest',x:.22,y:.63},{id:'spring',name:'Water source',action:'water',x:.76,y:.37},{id:'seedling',name:'Restoration plot',action:'restore',x:.75,y:.77},{id:'branches',name:'Fallen materials',action:'gather',x:.29,y:.28}];
const slotPositions=[{x:.26,y:.62},{x:.50,y:.62},{x:.73,y:.62},{x:.29,y:.40},{x:.50,y:.40},{x:.71,y:.40}];
function animal(seed,h,i,type,parents=[],born=0){const r=rng(seed+'|'+h+'|'+i),p=pick(r,Object.keys(personas));return {id:h+'-'+i,name:pick(r,names)+' '+(i+1),species:type,personality:p,born,parents:parents.slice(),observed:false,trust:0,energy:70+Math.floor(r()*26),lastGreet:0,lastHelp:0,lastStudy:0,invited:false};}
function fresh(seed){const habitats={};for(const h of keys){const [flora,water,a,b]=biomes[h];habitats[h]={flora,water,animals:[animal(seed,h,0,a),animal(seed,h,1,a),animal(seed,h,2,b)],pairs:{},nextId:3,lastBirth:0,used:{},visits:0};}return {version:VERSION,habitats,rare:{},owned:[],layout:Array(6).fill(null),events:[],actions:0};}
function pairKey(a,b){return [a,b].sort().join('|');}
function cleanAnimal(raw,h,index,seed){if(!raw||typeof raw.id!=='string'||!new RegExp('^'+h+'-[0-9]{1,5}$').test(raw.id)||!own(species,raw.species)||species[raw.species].home!==h)return null;const a=animal(seed,h,index,raw.species);
 return {...a,id:raw.id,name:typeof raw.name==='string'?raw.name.slice(0,36):a.name,personality:own(personas,raw.personality)?raw.personality:a.personality,born:integer(raw.born,0,MAX_RESOURCE),parents:Array.isArray(raw.parents)?raw.parents.filter(x=>typeof x==='string'&&new RegExp('^'+h+'-[0-9]{1,5}$').test(x)).slice(0,2):[],observed:raw.observed===true,trust:integer(raw.trust,0,10),energy:integer(raw.energy,0,100,80),lastGreet:integer(raw.lastGreet,0,MAX_RESOURCE),lastHelp:integer(raw.lastHelp,0,MAX_RESOURCE),lastStudy:integer(raw.lastStudy,0,MAX_RESOURCE),invited:raw.invited===true&&integer(raw.trust,0,10)>=4};}
function restore(seed,raw){const w=fresh(seed);if(!raw||raw.version!==VERSION)return w;
 for(const h of keys){const b=w.habitats[h],old=raw.habitats?.[h];if(!old)continue;b.flora=integer(old.flora,0,100,b.flora);b.water=integer(old.water,0,100,b.water);b.visits=integer(old.visits,0,MAX_RESOURCE);
  if(Array.isArray(old.animals)){const seen=new Set(),list=old.animals.map((a,i)=>cleanAnimal(a,h,i,seed)).filter(a=>a&&!seen.has(a.id)&&seen.add(a.id)).slice(0,MAX_WILDLIFE);if(list.length>=2)b.animals=list;}
  const ids=new Set(b.animals.map(a=>a.id));for(const a of b.animals)a.parents=a.parents.filter(x=>ids.has(x)&&x!==a.id);
  b.nextId=Math.max(...b.animals.map(a=>Number(a.id.split('-').pop())+1),integer(old.nextId,3,99999));b.lastBirth=integer(old.lastBirth,0,MAX_RESOURCE);
  for(const a of b.animals)for(const c of b.animals)if(a.id<c.id){const k=pairKey(a.id,c.id);if(old.pairs?.[k])b.pairs[k]=integer(old.pairs[k],0,10);}
  for(const spot of spots)if(old.used?.[spot.id])b.used[spot.id]=integer(old.used[spot.id],0,MAX_RESOURCE);
 }
 for(const k of Object.keys(rareSpecies))if(raw.rare?.[k]){const r=raw.rare[k];w.rare[k]={day:integer(r.day,1,MAX_RESOURCE,1),habitat:rareSpecies[k].habitats.includes(r.habitat)?r.habitat:rareSpecies[k].habitats[0]};}
 if(Array.isArray(raw.owned))w.owned=[...new Set(raw.owned.filter(k=>own(furnishings,k)))];
 if(Array.isArray(raw.layout)){const placed=new Set();w.layout=w.layout.map((_,i)=>{const k=raw.layout[i];return w.owned.includes(k)&&!placed.has(k)&&placed.add(k)?k:null;});}
 const maxVisitors=w.layout.includes('guest')?3:1;let count=0;for(const h of keys)for(const a of w.habitats[h].animals){if(a.invited&&++count>maxVisitors)a.invited=false;}
 w.events=Array.isArray(raw.events)?raw.events.filter(e=>typeof e==='string').map(e=>e.slice(0,180)).slice(0,25):[];w.actions=integer(raw.actions,0,MAX_RESOURCE);return w;
}
function world(s){if(!s.ecosystem||s.ecosystem.version!==VERSION)s.ecosystem=fresh(s.seed);return s.ecosystem;}
const health=b=>Math.round((b.flora+b.water)/2);
const placed=(s,k)=>world(s).layout.includes(k);
function event(s,text){const w=world(s);w.events.unshift(text);w.events=w.events.slice(0,25);}
function change(b,k,amount){b[k]=clamp(b[k]+amount,0,100);}
function friends(s){return keys.flatMap(h=>world(s).habitats[h].animals.filter(a=>a.trust>=4).map(a=>({habitat:h,...a})));}
function visitors(s){return friends(s).filter(a=>a.invited);}
function relationship(a){return a.trust>=8?'Close friend':a.trust>=4?'Friend':a.trust>=1?'Acquaintance':a.observed?'Observed':'Stranger';}
function behavior(s,h,a){const b=world(s).habitats[h];if(a.energy<28||s.slot===3&&a.personality==='cautious')return 'Resting';if(a.parents.length&&s.day-a.born<3)return 'Following family';if(a.personality==='social'||a.trust>=8)return 'Socializing';if(a.personality==='inventive')return 'Investigating';return health(b)<55||a.personality==='cautious'?'Foraging':'Exploring';}
function group(s,h,a){const b=world(s).habitats[h];if(a.parents.length&&s.day-a.born<3)return a.parents[0];const list=b.animals.filter(x=>x.id!==a.id&&(b.pairs[pairKey(a.id,x.id)]||0)>=5).sort((x,y)=>x.id.localeCompare(y.id));return list[0]?.id||null;}
function tick(s,weather){const w=world(s),dawn=s.slot===0;
 for(const h of keys){const b=w.habitats[h],v=weather?weather(s,h):'Clear';for(const a of b.animals){const act=behavior(s,h,a);a.energy=clamp(a.energy+(act==='Resting'?13:act==='Foraging'?4:-3),0,100);}
  for(let i=0;i<b.animals.length;i++)for(let j=i+1;j<b.animals.length;j++){const a=b.animals[i],c=b.animals[j],k=pairKey(a.id,c.id),old=b.pairs[k]||0;if(a.species===c.species||a.personality==='social'||c.personality==='social'){const n=clamp(old+(health(b)>=55&&a.energy>=25&&c.energy>=25?1:-1),0,10);if(n)b.pairs[k]=n;else delete b.pairs[k];}}
  if(dawn){const season=Math.floor((s.day-1)/12)%4,wet=/rain|tide|dripping|mist/i.test(v),dry=/heat|gust|frost/i.test(v);
   change(b,'water',wet?4:dry?-3:season===1?-1:1);
   change(b,'flora',b.water>=55?(season===3?1:3):b.water<40?-2:1);if(b.animals.length>=6&&b.flora<65)change(b,'flora',-1);
   if(h==='meadow'){if(placed(s,'garden')){s.food=clamp(s.food+1,0,MAX_RESOURCE);change(b,'flora',2);}if(placed(s,'pond'))change(b,'water',3);}
   if(health(b)>=66&&b.animals.length<MAX_WILDLIFE&&s.day-b.lastBirth>=4&&b.nextId<99999){let pair=null;for(let i=0;i<b.animals.length&&!pair;i++)for(let j=i+1;j<b.animals.length&&!pair;j++){const a=b.animals[i],c=b.animals[j];if(a.species===c.species&&!a.parents.includes(c.id)&&!c.parents.includes(a.id)&&!a.parents.some(p=>c.parents.includes(p))&&s.day-a.born>=3&&s.day-c.born>=3&&(b.pairs[pairKey(a.id,c.id)]||0)>=6)pair=[a,c];}
    if(pair){const baby=animal(s.seed,h,b.nextId++,pair[0].species,pair.map(a=>a.id),s.day);b.animals.push(baby);b.lastBirth=s.day;event(s,baby.name+' hatched in '+h+'; parents '+pair.map(a=>a.name).join(' & ')+'.');}}
  }
 }
}
function rareAvailable(s,h,weather){const b=world(s).habitats[h];if(!b)return [];return Object.entries(rareSpecies).filter(([k,r])=>!world(s).rare[k]&&r.habitats.includes(h)&&r.condition(s,b,weather?weather(s,h):'Clear')).map(([id,r])=>({id,...r}));}
function findAnimal(s,h,id){return world(s).habitats[h]?.animals.find(a=>a.id===id)||null;}
function actionOptions(s,h,id,weather){const b=world(s).habitats[h];if(!b||h!==s.habitat)return [];const tired=s.stamina<4||s.nourishment<5;const spot=spots.find(p=>p.id===id);
 if(spot){let why=b.used[id]===s.day?'Available again tomorrow':tired?'Needs rest or food':'';
  if(!why&&id==='berries'&&b.flora<20)why='Too little vegetation';
  if(!why&&id==='seedling'&&s.materials<1)why='Requires 1 material';
  if(!why&&id==='seedling'&&b.flora>=100)why='Vegetation is already thriving';
  if(!why&&id==='spring'&&b.water>=100)why='Water is already pristine';
  return [{key:spot.action,label:{harvest:'Gather food',water:'Clear the water source',restore:'Plant and restore',gather:'Gather fallen wood'}[spot.action],cost:{harvest:'4 stamina · +2 food · +1 Botanical · –10 vegetation',water:'4 stamina · +12 water · +1 Aquatic',restore:'4 stamina · 1 material · +15 vegetation · +1 Botanical',gather:'4 stamina · +2 materials · +1 Terrestrial'}[spot.action],why}];
 }
 if(rareAvailable(s,h,weather).some(r=>r.id===id))return [{key:'rare',label:'Observe rare species',cost:'4 stamina · record species and +1 imprint',why:tired?'Needs rest or food':''}];
 const a=findAnimal(s,h,id);if(!a)return [];const rare=visitors(s).length>=(placed(s,'guest')?3:1);
 return [{key:'observe',label:'Study behavior',cost:'4 stamina · +1 knowledge · +1 Sensory',why:a.observed?'Already studied':tired?'Needs rest or food':''},
 {key:'greet',label:'Greet gently',cost:'4 stamina · +1 Social · improve trust',why:a.lastGreet===s.day?'Already greeted today':tired?'Needs rest or food':''},
 {key:'help',label:'Share food',cost:'4 stamina · 1 food · +1 Social · improve trust',why:a.lastHelp===s.day?'Already shared today':s.food<1?'Requires 1 food':tired?'Needs rest or food':''},
 a.invited?{key:'dismiss',label:'Let return home',cost:'Remove sanctuary invitation',why:''}:{key:'invite',label:'Invite to sanctuary',cost:'A friend can visit your sanctuary',why:a.trust<4?'Requires friendship':s.shelter<1?'Build a shelter first':rare?'Visitor capacity full':''}];
}
function interact(s,h,id,action,weather){
 const opt=actionOptions(s,h,id,weather).find(o=>o.key===action);if(!opt||opt.why)return null;const w=world(s),b=w.habitats[h],spot=spots.find(p=>p.id===id);let message='',trait=null;
 if(spot){b.used[id]=s.day;if(action==='harvest'){s.food=clamp(s.food+2,0,MAX_RESOURCE);change(b,'flora',-10);trait='botanical';message='Gathered 2 food. Vegetation fell by 10.';}
 else if(action==='water'){change(b,'water',12);trait='aquatic';message='Cleared the spring. Water quality improved.';}
 else if(action==='restore'){s.materials--;change(b,'flora',15);trait='botanical';message='Planted a new patch. Vegetation improved.';}
 else{s.materials=clamp(s.materials+2,0,MAX_RESOURCE);trait='terrestrial';message='Gathered 2 fallen materials.';}
 }else if(action==='rare'){const r=rareSpecies[id];w.rare[id]={day:s.day,habitat:h};s.knowledge=clamp(s.knowledge+2,0,MAX_RESOURCE);trait=r.trait;message='Rare discovery: '+r.name+'! Its species is now recorded in your field journal.';if(!s.codex.includes(r.name))s.codex.push(r.name);}
 else {const a=findAnimal(s,h,id),p=a.personality;if(action==='observe'){a.observed=true;a.lastStudy=s.day;trait='sensory';s.knowledge=clamp(s.knowledge+1,0,MAX_RESOURCE);message='Studied '+a.name+' ('+personas[p]+').';if(!s.codex.includes(species[a.species].name))s.codex.push(species[a.species].name);}
 else if(action==='greet'){a.lastGreet=s.day;a.trust=clamp(a.trust+(p==='social'?2:1),0,10);trait='social';message=a.name+' accepted your greeting. '+relationship(a)+'.';}
 else if(action==='help'){a.lastHelp=s.day;s.food--;a.trust=clamp(a.trust+(p==='cautious'?3:2),0,10);a.energy=clamp(a.energy+12,0,100);trait='social';message=a.name+' enjoyed the snack. '+relationship(a)+'.';}
 else if(action==='invite'){a.invited=true;message=a.name+' is now a sanctuary visitor.';}
 else{a.invited=false;message=a.name+' returned home.';}}
 const advances=action!=='invite'&&action!=='dismiss';if(advances){s.stamina=clamp(s.stamina-4,0,100);s.nourishment=clamp(s.nourishment-2,0,100);w.actions=clamp(w.actions+1,0,MAX_RESOURCE);}
 event(s,message);return {message,trait,advances};
}
function activityImpact(s,a){const b=world(s).habitats[s.habitat];if(a==='forage')change(b,'flora',-3);else if(a==='garden'){change(b,'flora',6);change(b,'water',2);}else if(a==='nest')change(b,'flora',-1);}
function purchase(s,k){const w=world(s);if(!own(furnishings,k)||w.owned.includes(k)||s.materials<furnishings[k].price)return false;s.materials-=furnishings[k].price;w.owned.push(k);const empty=w.layout.indexOf(null);if(empty>=0)w.layout[empty]=k;event(s,'Built '+furnishings[k].name+' at the sanctuary.');return true;}
function dismiss(s,h,id){const a=findAnimal(s,h,id);if(!a||!a.invited)return false;a.invited=false;event(s,a.name+' returned home.');return true;}
function arrange(s,k,slot){const w=world(s);if(!w.owned.includes(k)||!Number.isInteger(slot)||slot< -1||slot>=w.layout.length)return false;
 const before=w.layout.indexOf(k),old=slot>=0?w.layout[slot]:null;if(before>=0)w.layout[before]=old===k?null:old;if(slot>=0)w.layout[slot]=k;
 if(k==='guest'&&slot===-1||old==='guest'&&before<0){const list=visitors(s);for(const a of list.slice(1))findAnimal(s,a.habitat,a.id).invited=false;}return true;}
return Object.freeze({VERSION,MAX_WILDLIFE,keys,personas,species,rareSpecies,furnishings,spots,slotPositions,fresh,restore,world,health,placed,relationship,friends,visitors,behavior,group,tick,rareAvailable,findAnimal,actionOptions,interact,activityImpact,purchase,dismiss,arrange});
});
