/* Connected habitats, food crafting, playable companions and incubating eggs.
 * Pure, save-compatible transitions. A single creature is directly controlled.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EvolutiaHomestead=api;})(globalThis,function(){
'use strict';
const VERSION=1,MAX=999999,LIMIT=40,EGG_LIMIT=6,INCUBATION=8;
const traitKeys=['aquatic','aerial','terrestrial','botanical','sensory','social','cognition'],personKeys=['adventurous','cautious','social','inventive'];
const map={sky:[1,-2],mountain:[1,-1],meadow:[0,0],forest:[1,0],cavern:[2,0],coast:[0,1],dunes:[1,1],ruins:[2,1]};
const sides={north:[0,-1,.50,.08],east:[1,0,.93,.52],south:[0,1,.50,.92],west:[-1,0,.07,.52]};
const opposite={north:'south',east:'west',south:'north',west:'east'};
const landmarks=[
 {id:'kitchen',name:'Wildwood Kitchen',icon:'berries',x:.35,y:.49,desc:'Combine gathered ingredients into nourishing meals.'},
 {id:'lodge',name:'Companion Lodge',icon:'guest',x:.66,y:.47,desc:'Meet your companions, welcome friends, and select who to play.'},
 {id:'hatchery',name:'Hatchery',icon:'lantern',x:.38,y:.76,desc:'Check eggs and hatch your new companions.'},
 {id:'grove',name:'Breeding Grove',icon:'garden',x:.65,y:.68,desc:'Pair two mature, unrelated companions to raise an egg.'}
];
const ingredients={berries:'Wild berries',leaves:'Tender leaves',seeds:'Sun seeds',kelp:'Tide kelp',roots:'Sweet roots',mushrooms:'Glow mushrooms',nectar:'Cloud nectar',fruit:'Starfruit'};
const regional={meadow:'leaves',forest:'mushrooms',coast:'kelp',dunes:'roots',mountain:'seeds',cavern:'mushrooms',sky:'nectar',ruins:'fruit'};
const recipes={
 salad:{name:'Sunpetal salad',needs:{berries:2,leaves:1},effects:{nourishment:50,mood:12}},
 skewer:{name:'Forager skewers',needs:{berries:2,mushrooms:1},effects:{nourishment:35,stamina:22}},
 broth:{name:'Tideglass broth',needs:{berries:1,kelp:2},effects:{nourishment:35,vitality:25}},
 rootcake:{name:'Amber rootcakes',needs:{berries:1,roots:2},effects:{nourishment:45,stamina:20}},
 crunch:{name:'Frostseed crunch',needs:{berries:1,seeds:2},effects:{nourishment:30,stamina:30}},
 nectar:{name:'Cloudroot nectar',needs:{berries:1,nectar:2},effects:{nourishment:30,mood:35}},
 parfait:{name:'Astral parfait',needs:{berries:2,fruit:2},effects:{nourishment:50,vitality:20,mood:20}}
};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),num=(v,max=MAX)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0,copy=v=>JSON.parse(JSON.stringify(v)),blank=keys=>Object.fromEntries(keys.map(k=>[k,0]));
const list=(v,keys)=>Array.isArray(v)?[...new Set(v.filter(k=>keys.includes(k)))]:[];
const idOK=v=>typeof v==='string'&&/^c[1-9][0-9]{0,5}$/.test(v);
const cleanName=(v,fallback)=>typeof v==='string'&&v.trim()?v.trim().slice(0,30):fallback;
const cleanCounts=(v,keys,max=MAX)=>Object.fromEntries(keys.map(k=>[k,num(v?.[k],max)]));
const clock=s=>(s.day-1)*4+s.slot;
function neighbors(h){if(!own(map,h))return [];const [x,y]=map[h];return Object.entries(sides).flatMap(([direction,[dx,dy,px,py]])=>{const to=Object.keys(map).find(k=>map[k][0]===x+dx&&map[k][1]===y+dy);return to?[{id:'gate-'+direction,direction,to,x:px,y:py}]:[];});}
function arrival(direction){const [dx,dy,x,y]=sides[opposite[direction]]||sides.west;return {x:x-dx*.065,y:y-dy*.065};}
function crossing(h,to){return neighbors(h).find(g=>g.to===to)||null;}
function fresh(){return {version:VERSION,active:'c1',next:2,creatures:[],eggs:[],parents:{},sources:{},ingredients:{...blank(Object.keys(ingredients)),berries:2,leaves:1},meals:blank(Object.keys(recipes))};}
function cleanCreature(raw,id){
 if(!raw||!idOK(id))return null;
 const tier=num(raw.tier,2),form=list(raw.form,traitKeys).slice(0,2),safeList=(v,max)=>Array.isArray(v)?v.filter(x=>typeof x==='string').map(x=>x.slice(0,160)).slice(-max):[];
 const out={id,name:cleanName(raw.name,'Sprout'),generation:Math.max(1,num(raw.generation)),tier:form.length?tier:0,form:tier?form:[],traits:cleanCounts(raw.traits,traitKeys),inherited:cleanCounts(raw.inherited,traitKeys,12),personality:cleanCounts(raw.personality,personKeys),mutation:traitKeys.includes(raw.mutation)?raw.mutation:null,history:safeList(raw.history,4),discoveries:list(raw.discoveries,Object.keys(map)),mastery:{},completed:num(raw.completed),attempts:num(raw.attempts)};
 for(const k of ['stamina','vitality','nourishment','mood'])out[k]=Number.isSafeInteger(raw[k])?num(raw[k],100):85;
 if(!out.history.length)out.history=['Sprout'];
 if(raw.mastery&&typeof raw.mastery==='object')for(const [key,value] of Object.entries(raw.mastery).slice(0,100))if(/^(meadow|forest|coast|dunes|mountain|cavern|sky|ruins):[a-z]+$/.test(key))out.mastery[key]=num(value);
 return out;
}
function restore(raw){
 const w=fresh();if(!raw||raw.version!==VERSION)return w;
 w.active=idOK(raw.active)?raw.active:'c1';const seen=new Set([w.active]);w.creatures=Array.isArray(raw.creatures)?raw.creatures.map(x=>cleanCreature(x,x?.id)).filter(c=>c&&!seen.has(c.id)&&seen.add(c.id)).slice(0,LIMIT-1):[];
 const ids=new Set([w.active,...w.creatures.map(c=>c.id)]);
 w.eggs=Array.isArray(raw.eggs)?raw.eggs.filter(x=>x&&idOK(x.id)&&!seen.has(x.id)&&seen.add(x.id)&&Array.isArray(x.parents)&&x.parents.length===2&&x.parents[0]!==x.parents[1]&&x.parents.every(p=>ids.has(p))).slice(0,Math.min(EGG_LIMIT,LIMIT-ids.size)).map(x=>({id:x.id,name:cleanName(x.name,'Sprout'),parents:x.parents.slice(),readyAt:num(x.readyAt,MAX*4+8),inherited:cleanCounts(x.inherited,traitKeys,6),generation:Math.max(1,num(x.generation))})):[];
 w.next=Math.min(MAX,Math.max(2,num(raw.next),...Array.from(seen,id=>Number(id.slice(1))+1)));
 for(const id of ids){const p=raw.parents?.[id];if(Array.isArray(p))w.parents[id]=[...new Set(p.filter(x=>ids.has(x)&&x!==id))].slice(0,2);}
 if(raw.sources&&typeof raw.sources==='object')for(const [key,id] of Object.entries(raw.sources))if(/^(meadow|forest|coast|dunes|mountain|cavern|sky|ruins)-[0-9]{1,5}$/.test(key)&&ids.has(id))w.sources[key]=id;
 w.ingredients=cleanCounts(raw.ingredients,Object.keys(ingredients));w.meals=cleanCounts(raw.meals,Object.keys(recipes));return w;
}
function home(s){return s.homestead||(s.homestead=fresh());}
function snapshot(s){return cleanCreature(s,home(s).active);}
function roster(s){return [snapshot(s),...home(s).creatures];}
function capacity(s){const w=home(s);return LIMIT-1-w.creatures.length-w.eggs.length;}
function newID(w){if(w.next>MAX-1)return null;return 'c'+w.next++;}
function collect(s,h=s.habitat){const w=home(s);for(const k of ['berries',regional[h]])if(k)w.ingredients[k]=num(w.ingredients[k]+(k==='berries'?2:1));}
function canCook(s,key){return own(recipes,key)&&home(s).meals[key]<MAX&&Object.entries(recipes[key].needs).every(([k,v])=>home(s).ingredients[k]>=v);}
function cook(s,key){if(!canCook(s,key))return false;const w=home(s);for(const [k,v] of Object.entries(recipes[key].needs))w.ingredients[k]-=v;w.meals[key]++;return true;}
function serve(s,key,id=home(s).active){const w=home(s),r=own(recipes,key)?recipes[key]:null,c=id===w.active?s:w.creatures.find(c=>c.id===id);if(!r||!c||w.meals[key]<1||!Object.entries(r.effects).some(([k])=>c[k]<100))return false;w.meals[key]--;for(const [k,v] of Object.entries(r.effects))c[k]=num(c[k]+v,100);return true;}
function switchTo(s,id){const w=home(s),i=w.creatures.findIndex(x=>x.id===id);if(i<0)return false;const next=w.creatures[i];w.creatures[i]=snapshot(s);w.active=id;for(const [k,v] of Object.entries(next))if(k!=='id')s[k]=copy(v);return true;}
function hatchling(id,name,inherited,generation){return cleanCreature({name,inherited,generation,stamina:100,vitality:100,nourishment:85,mood:75},id);}
function welcome(s,animal,trait){const w=home(s);if(!animal||animal.trust<4||!traitKeys.includes(trait)||own(w.sources,animal.id)||capacity(s)<1)return false;const id=newID(w);if(!id)return false;w.creatures.push(cleanCreature({...hatchling(id,animal.name,{[trait]:2},1),tier:1,form:[trait],traits:{[trait]:8},history:['Sprout','Adapted companion']},id));w.sources[animal.id]=id;return true;}
function relatives(w,a,b){const ancestors=id=>{const found=new Set(),todo=[id];while(todo.length){const x=todo.pop();if(found.has(x))continue;found.add(x);todo.push(...(w.parents[x]||[]));}return found;};const aa=ancestors(a);return [...ancestors(b)].some(id=>aa.has(id));}
function breedingReason(s,a,b){const w=home(s),all=roster(s),p=all.find(c=>c.id===a),q=all.find(c=>c.id===b);
 if(capacity(s)<1||w.eggs.length>=EGG_LIMIT)return 'Hatchery or lodge is full';
 if(!p||!q||a===b)return 'Choose two different companions';
 if(p.tier!==2||q.tier!==2)return 'Both companions must be mature';
 if(relatives(w,a,b))return 'Choose unrelated companions';
 if(w.eggs.some(e=>e.parents.includes(a)||e.parents.includes(b)))return 'A parent already has an incubating egg';
 if(s.food<3)return 'Requires 3 food';
 return '';
}
function breed(s,a,b,name='Sprout'){if(breedingReason(s,a,b))return null;const w=home(s),all=roster(s),p=all.find(c=>c.id===a),q=all.find(c=>c.id===b),id=newID(w);if(!id)return null;
 const inherited=blank(traitKeys);for(const c of [p,q]){const k=traitKeys.slice().sort((a,b)=>c.traits[b]+c.inherited[b]-c.traits[a]-c.inherited[a])[0];inherited[k]=Math.min(6,inherited[k]+Math.min(3,Math.floor((c.traits[k]+c.inherited[k])/4)));}
 const egg={id,name:cleanName(name,'Sprout'),parents:[a,b],readyAt:clock(s)+INCUBATION,inherited,generation:Math.max(p.generation,q.generation)+1};w.eggs.push(egg);s.food-=3;return egg;
}
function remaining(s,egg){return Math.max(0,egg.readyAt-clock(s));}
function hatch(s,id){const w=home(s),i=w.eggs.findIndex(e=>e.id===id);if(i<0||remaining(s,w.eggs[i])>0)return null;const egg=w.eggs[i],c=hatchling(egg.id,egg.name,egg.inherited,egg.generation);w.creatures.push(c);w.parents[c.id]=egg.parents.slice();w.eggs.splice(i,1);return c;}
function inheritLegacy(s,next){const w=restore(home(s));if(capacity(s)<1)return false;const id=newID(w);if(!id)return false;w.creatures.push(snapshot(s));w.parents[id]=[w.active];w.active=id;next.homestead=w;return true;}
return Object.freeze({VERSION,LIMIT,EGG_LIMIT,INCUBATION,map,sides,landmarks,ingredients,regional,recipes,neighbors,arrival,crossing,fresh,restore,home,roster,capacity,collect,canCook,cook,serve,switchTo,welcome,breedingReason,breed,remaining,hatch,inheritLegacy});
});
