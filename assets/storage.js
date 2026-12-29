'use strict';
globalThis.ObsidianStorage=(()=>{
 const tour=new URLSearchParams(location.search).get('tour')==='1';
 const keys={preferences:'obsidian-preferences-v2',favorites:'obsidian-favorites-v1',history:'obsidian-history-v1',numeriaBest:'numeria-best-v1',chainboundProgress:'chainbound-progress-v1',chainboundProgressV2:'chainbound-progress-v2',evolutiaLife:'evolutia-life-v2',paradoxMedals:'paradox-medals-v2'};
 const valid={
 [keys.preferences]:v=>v!==null&&typeof v==='object'&&!Array.isArray(v),
 [keys.favorites]:v=>Array.isArray(v)&&v.every(x=>typeof x==='string'),
 [keys.history]:v=>Array.isArray(v)&&v.every(x=>x&&typeof x.slug==='string'&&Number.isSafeInteger(x.count)&&x.count>0&&Number.isFinite(x.last)),
 [keys.numeriaBest]:v=>Number.isSafeInteger(v)&&v>=0,
 [keys.chainboundProgress]:v=>v&&Number.isSafeInteger(v.unlocked)&&v.unlocked>=1&&Number.isSafeInteger(v.best)&&v.best>=0,
 [keys.chainboundProgressV2]:v=>v&&Number.isSafeInteger(v.unlocked)&&v.unlocked>=1&&Number.isSafeInteger(v.best)&&v.best>=0,
 [keys.evolutiaLife]:v=>v&&v.version===2&&typeof v.seed==='string',
 [keys.paradoxMedals]:v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length<=1000&&Object.entries(v).every(([key,r])=>/^(campaign:\d+|daily:.+|seeded:.+)$/.test(key)&&r&&Number.isInteger(r.medal)&&r.medal>=1&&r.medal<=3&&Number.isSafeInteger(r.moves)&&r.moves>0)
 };
 function read(key,fallback){if(tour||!valid[key])return fallback;try{let raw=localStorage.getItem(key);if(raw===null&&key===keys.preferences){raw=localStorage.getItem('obsidian-preferences-v1');if(raw!==null){const old=JSON.parse(raw);if(valid[key](old)){write(key,old);return old;}}}if(raw===null)return fallback;const value=JSON.parse(raw);return valid[key](value)?value:fallback;}catch{return fallback;}}
 function write(key,value){if(tour||!valid[key]?.(value))return false;try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
 function reset(){if(tour)return false;try{for(const key of [...Object.values(keys),'obsidian-preferences-v1'])localStorage.removeItem(key);return true;}catch{return false;}}
 return Object.freeze({keys,read,write,reset,tour});
})();

