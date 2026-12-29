/* Persistent economy; all rewards are idempotent, and assistance is not refunded on rewind. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ParadoxProgress=api;})(globalThis,function(){
'use strict';
const costs=Object.freeze({anchor:5,ward:5,pulse:6,compass:4}),powers=Object.keys(costs),HINTS=3;
const validKey=k=>/^campaign:(?:0|[1-9]\d{0,2})$/.test(k)||/^daily:\d{4}-\d{2}-\d{2}:(?:[0-9]|[1-4]\d|50)$/.test(k)||/^seeded:.{1,64}$/.test(k);
function fresh(legacy={}){
 const medals={};for(const [k,v] of Object.entries(legacy||{}))if(/^campaign:(?:[0-9]|1\d|20)$/.test(k)&&v?.medal>=1&&v.medal<=3&&Number.isSafeInteger(v.moves)&&v.moves>0)medals[k]={medal:v.medal,moves:v.moves};
 return {version:3,credits:12,inventory:{anchor:2,ward:2,pulse:1,compass:1},medals,hints:{},lastLevel:0};
}
function valid(p){
 return !!p&&p.version===3&&Number.isSafeInteger(p.credits)&&p.credits>=0&&p.credits<=999999&&p.inventory&&powers.every(k=>Number.isSafeInteger(p.inventory[k])&&p.inventory[k]>=0&&p.inventory[k]<=99)&&Number.isInteger(p.lastLevel)&&p.lastLevel>=0&&p.lastLevel<1000&&p.medals&&typeof p.medals==='object'&&!Array.isArray(p.medals)&&Object.keys(p.medals).length<=2500&&Object.entries(p.medals).every(([k,r])=>validKey(k)&&r&&Number.isInteger(r.medal)&&r.medal>=1&&r.medal<=3&&Number.isSafeInteger(r.moves)&&r.moves>0)&&p.hints&&typeof p.hints==='object'&&!Array.isArray(p.hints)&&Object.keys(p.hints).length<=2500&&Object.entries(p.hints).every(([k,v])=>validKey(k)&&Number.isInteger(v)&&v>=0&&v<=HINTS);
}
function prune(table){const keys=Object.keys(table);if(keys.length<=2400)return;const removable=[...keys.filter(k=>k.startsWith('seeded:')),...keys.filter(k=>k.startsWith('daily:')).sort()];let size=keys.length;for(const k of removable){delete table[k];if(--size<=2200)break;}}
function hintsLeft(p,key){return Math.max(0,HINTS-(p.hints[key]||0));}
function useHint(p,key){
 if(hintsLeft(p,key)){p.hints[key]=(p.hints[key]||0)+1;prune(p.hints);return 'free';}
 if(use(p,'compass'))return 'compass';return null;
}
function buy(p,id){if(!Object.hasOwn(costs,id)||p.credits<costs[id]||p.inventory[id]>=99)return false;p.credits-=costs[id];p.inventory[id]++;return true;}
function use(p,id){if(!Object.hasOwn(costs,id)||!p.inventory[id])return false;p.inventory[id]--;return true;}
function medal(moves,par,hints,rewinds,powerUses){return !hints&&!rewinds&&!powerUses&&moves===par?3:!hints&&!powerUses&&moves<=par+3&&rewinds<=1?2:1;}
function sentinel(n,shards){return n%10===0?{hp:Math.max(1,shards),max:Math.max(1,shards),period:n>=501?2:3,clock:0,stun:0,hitMask:0,hits:0,stolen:0}:null;}
function pulse(b){if(!b||b.hp<=0)return false;b.hp=Math.max(0,b.hp-1);b.stun=2;return true;}
function encounterTurn(b,mask,ward,p){
 if(!b||b.hp<=0)return {message:'',wardUsed:false};
 let gained=mask&~b.hitMask;b.hitMask|=mask;let damage=0;while(gained){damage+=gained&1;gained>>>=1;}
 b.hp=Math.max(0,b.hp-damage);
 if(!b.hp)return {message:' Sentinel defeated!',wardUsed:false};
 if(b.stun){b.stun--;return {message:' Sentinel stunned.',wardUsed:false};}
 b.clock++;if(b.clock<b.period)return {message:damage?' Sentinel damaged.':'',wardUsed:false};
 b.clock=0;if(ward)return {message:' Ward blocked the Sentinel attack!',wardUsed:true};
 b.hits++;if(p.credits>0){p.credits--;b.stolen++;return {message:' Sentinel struck: −1 crystal.',wardUsed:false};}
 return {message:' Sentinel struck: encounter bonus reduced.',wardUsed:false};
}
function reward(p,key,m,moves,{mode,n,boss}){
 const old=p.medals[key],first=!old;
 if(first||m>old.medal||m===old.medal&&moves<old.moves)p.medals[key]={medal:m,moves};prune(p.medals);
 let crystals=0,bonus=0,power=null;
 if(first&&mode==='campaign'){
  crystals=2;
  if(n%10===0){crystals+=10;power=powers[(n/10-1)%powers.length];p.inventory[power]=Math.min(99,p.inventory[power]+1);if(boss&&boss.hp===0){bonus=Math.max(2,8-boss.hits*2);crystals+=bonus;}}
 }else if(first&&mode==='daily')crystals=5;
 p.credits=Math.min(999999,p.credits+crystals);
 return {first,crystals,bonus,power};
}
return Object.freeze({costs,powers,HINTS,fresh,valid,validKey,hintsLeft,useHint,buy,use,medal,sentinel,pulse,encounterTurn,reward});
});
