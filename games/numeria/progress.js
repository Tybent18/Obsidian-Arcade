/* Numeria profile: checkpointed campaign, inventory, classes and replay-safe rewards. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module&&module.exports)module.exports=api;if(typeof root.document!=='undefined'||typeof module==='undefined')root.NumeriaProgress=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const roster=['arithmancer','geometer','algebrist','probabilist'],colors=['original','moon','ember','jade'];
const items={potion:{name:'Life potion',price:6,desc:'+35 HP'},elixir:{name:'Energy elixir',price:8,desc:'+6 energy'},focus:{name:'Focus crystal',price:5,desc:'One extra hint'}};
const equipment={staff:[{name:'Apprentice staff',price:0,bonus:0},{name:'Prime staff',price:18,bonus:3},{name:'Infinity staff',price:40,bonus:7}],armor:[{name:'Travel robe',price:0,bonus:0},{name:'Prism robe',price:18,bonus:4},{name:'Aegis mail',price:40,bonus:8}],charm:[{name:'Plain charm',price:0,bonus:0},{name:'Resonant charm',price:20,bonus:1},{name:'Star charm',price:45,bonus:2}]};
const paths={force:{name:'Force',desc:'+2 damaging spell power per rank'},aegis:{name:'Aegis',desc:'+3 shield and healing per rank'},insight:{name:'Insight',desc:'+1 energy per cast per rank'}};
const keys=['campaign','daily'],isInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function fresh(best=0){return {version:3,unlocked:1,best:isInt(best,0,Number.MAX_SAFE_INTEGER)?best:0,credits:20,points:0,hero:'arithmancer',color:'original',ultimate:0,inventory:{potion:2,elixir:1,focus:1},skills:{force:0,aegis:0,insight:0},owned:{staff:[0],armor:[0],charm:[0]},equipped:{staff:0,armor:0,charm:0},clears:{},hints:{}};}
const keyValid=k=>/^campaign:(?:[1-9]|[1-9][0-9]|100)$/.test(k)||/^daily:\d{4}-\d{2}-\d{2}:(?:[0-9]|[1-4][0-9]|50)$/.test(k);
function valid(p){return object(p)&&p.version===3&&isInt(p.unlocked,1,100)&&isInt(p.best,0,Number.MAX_SAFE_INTEGER)&&isInt(p.credits,0,999999)&&isInt(p.points,0,100)&&roster.includes(p.hero)&&colors.includes(p.color)&&isInt(p.ultimate,0,2)&&p.ultimate<=ultimateRank(p)&&object(p.inventory)&&Object.keys(items).every(k=>isInt(p.inventory[k],0,99))&&object(p.skills)&&Object.keys(paths).every(k=>isInt(p.skills[k],0,3))&&object(p.owned)&&object(p.equipped)&&Object.keys(equipment).every(k=>Array.isArray(p.owned[k])&&p.owned[k].length<=3&&p.owned[k].includes(0)&&new Set(p.owned[k]).size===p.owned[k].length&&p.owned[k].every(i=>isInt(i,0,2))&&p.owned[k].includes(p.equipped[k]))&&object(p.clears)&&Object.keys(p.clears).length<=1500&&Object.entries(p.clears).every(([k,v])=>keyValid(k)&&isInt(v,1,3))&&object(p.hints)&&Object.keys(p.hints).length<=1500&&Object.entries(p.hints).every(([k,v])=>keyValid(k)&&isInt(v,0,3));}
function compact(p){for(const field of ['clears','hints']){const daily=Object.keys(p[field]).filter(k=>k.startsWith('daily:')).sort();for(const k of daily.slice(0,Math.max(0,daily.length-1000)))delete p[field][k];}}
function ultimateRank(p){return p.clears?.['campaign:90']?2:p.clears?.['campaign:50']?1:0;}
function hintLeft(p,key){return key?Math.max(0,3-(p.hints[key]||0)):0;}
function takeHint(p,key){if(!keyValid(key))return false;if(hintLeft(p,key)>0){p.hints[key]=(p.hints[key]||0)+1;compact(p);return true;}return use(p,'focus');}
function buy(p,id){if(!items[id]||p.credits<items[id].price||p.inventory[id]>=99)return false;p.credits-=items[id].price;p.inventory[id]++;return true;}
function use(p,id){if(!items[id]||p.inventory[id]<1)return false;p.inventory[id]--;return true;}
function equip(p,slot,index){const e=equipment[slot]?.[index];if(!e)return false;if(!p.owned[slot].includes(index)){if(p.credits<e.price)return false;p.credits-=e.price;p.owned[slot].push(index);}p.equipped[slot]=index;return true;}
function upgrade(p,kind){if(!paths[kind]||p.points<1||p.skills[kind]>=3)return false;p.points--;p.skills[kind]++;return true;}
function gear(p){return Object.fromEntries(Object.keys(equipment).map(k=>[k,equipment[k][p.equipped[k]].bonus]));}
function reward(p,key,stage,medal,score){if(!keyValid(key)||!isInt(medal,1,3))return {credits:0,points:0,first:false};const old=p.clears[key]||0,isCampaign=key.startsWith('campaign:');p.clears[key]=Math.max(old,medal);p.best=Math.max(p.best,Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.floor(score))));
 if(isCampaign&&stage===p.unlocked&&stage<100)p.unlocked=stage+1;let credits=0,points=0;
 if(!old){credits=isCampaign?(stage%10===0?16:5)+medal:7+medal;points=isCampaign&&stage%5===0?1:0;p.credits=Math.min(999999,p.credits+credits);p.points=Math.min(100,p.points+points);}compact(p);return {credits,points,first:!old};}
return {roster,colors,items,equipment,paths,fresh,valid,keyValid,reward,hintLeft,takeHint,buy,use,equip,upgrade,gear,ultimateRank};
});
