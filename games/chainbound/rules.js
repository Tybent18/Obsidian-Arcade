/* Chainbound v2 combat director. A seed and floor reproduce the entire encounter. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChainboundRules=api;})(globalThis,()=>{
 'use strict';
 const VERSION=2,CAMPAIGN_LENGTH=72;
 const worlds=[
 {name:'Ignis',subtitle:'Emberfall citadel',element:0,enemy:'Cinder Knight',guardian:'Caldera Tyrant',color:'#ff8454',strike:'Magma cleave'},
 {name:'Aquaris',subtitle:'The drowned sanctuary',element:1,enemy:'Tide Leviathan',guardian:'Abyssal Emperor',color:'#59c9ff',strike:'Tidal crush'},
 {name:'Verdantia',subtitle:'The ancient wilds',element:2,enemy:'Thorn Colossus',guardian:'Rootbound Ancient',color:'#7ce6a3',strike:'Rootbreaker'},
 {name:'Tempest',subtitle:'Skyward dominion',element:4,enemy:'Storm Sentinel',guardian:'Thunder Crown',color:'#f9d473',strike:'Thunder dive'},
 {name:'Abyssia',subtitle:'The fractured beyond',element:3,enemy:'Void Sovereign',guardian:'Eclipse Devourer',color:'#c1a0ff',strike:'Void rupture'},
 {name:'Aether',subtitle:'The celestial convergence',element:0,enemy:'Astral Dragon',guardian:'Seraphic Wyrmlord',color:'#ffe2a0',strike:'Astral judgment'}];
 const elements=['fire','water','nature','void','lightning'];
 function hash(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
 function rng(seed){let s=hash(seed);return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function adjacent(a,b,size){return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<size*size&&b<size*size&&a!==b&&Math.abs(a%size-b%size)<=1&&Math.abs(Math.floor(a/size)-Math.floor(b/size))<=1;}
 function neighbors(i,size){const out=[];for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const r=Math.floor(i/size)+y,c=i%size+x;if((x||y)&&r>=0&&r<size&&c>=0&&c<size)out.push(r*size+c);}return out;}
 function validChain(board,path,size){return path.length>=2&&new Set(path).size===path.length&&path.every((i,n)=>Number.isInteger(i)&&i>=0&&i<board.length&&elements[board[i]]!==undefined&&board[i]===board[path[0]]&&(!n||adjacent(path[n-1],i,size)));}
 function findMove(board,size){for(let a=0;a<board.length;a++)for(const b of neighbors(a,size))if(board[a]===board[b]&&elements[board[a]]!==undefined)return [a,b];return null;}
 function ensureMoves(board,size){if(!findMove(board,size))board[1]=board[0];return board;}
 function shuffle(a,random){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function pathFor(size,length,random){
   let path=[];for(let r=0;r<size;r++)for(let c=0;c<size;c++)path.push(r*size+(r%2?size-1-c:c));
   const transform=Math.floor(random()*8);path=path.map(i=>{let r=Math.floor(i/size),c=i%size;if(transform&1)[r,c]=[c,r];if(transform&2)r=size-1-r;if(transform&4)c=size-1-c;return r*size+c;});
   if(random()<.5)path.reverse();const start=Math.floor(random()*(path.length-length+1));return path.slice(start,start+length);
 }
 function config(mode,seed,floor){
   floor=Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(floor)||1)));
   if(mode==='campaign')floor=Math.min(CAMPAIGN_LENGTH,floor);
   const random=rng('cb-v2|'+mode+'|'+seed+'|'+floor);
   const region=Math.floor((floor-1)/12)%worlds.length,world=worlds[region],boss=floor%12===0,size=floor<=4?5:floor<=16?6:7;
   // Smooth early curve, stronger regional guardians, and finite logarithmic scaling past the campaign.
   const growth=Math.min(floor,72)+Math.max(0,Math.log2(Math.max(1,floor/72))*25);
   const scale=1+growth*.012,heroMax=Math.round(110+growth*1.55),shieldMax=Math.round(heroMax*.60);
   const baseHealth=Math.round(90+growth*5.6+Math.pow(growth,1.25)*.72);
   const enemyMax=Math.round(boss?baseHealth*1.52+24:baseHealth);
   const attack=Math.round(5+growth*.16+Math.sqrt(growth)*.5+(boss?3:0));
   const pressure=floor<=12?0:Math.min(.36,.06+(growth-12)*.004);
   const element=Math.floor(random()*5),kind=['combo','collect','variety','support'][Math.floor(random()*4)];
   const mission=kind==='combo'?{kind,target:Math.min(6,4+Math.floor(growth/25)),reward:'energy',label:'Build any long chain'}:kind==='collect'?{kind,element,target:Math.min(12,5+Math.floor(growth/12)),reward:'fury',label:'Collect '+elements[element]+' runes'}:kind==='variety'?{kind,target:3,reward:'shield',label:'Cast three different elements'}:{kind,target:Math.min(10,5+Math.floor(growth/15)),reward:'heal',label:'Collect water or nature runes'};
   return {mode,seed:String(seed),floor,region,world,size,objective:boss?'boss':'combat',boss,enemyMax,attack,heroMax,shieldMax,scale,pressure,mission,moveLimit:null};
 }
 function chooseRune(board,i,size,random,pressure){
   let v=Math.floor(random()*5);
   if(pressure>0&&neighbors(i,size).some(n=>board[n]===v)&&random()<pressure)v=(v+1+Math.floor(random()*4))%5;
   return v;
 }
 function generate(c){
   const random=rng('cb-v2|board|'+c.mode+'|'+c.seed+'|'+c.floor);
   const board=new Array(c.size*c.size);
   for(let i=0;i<board.length;i++)board[i]=chooseRune(board,i,c.size,random,c.pressure);
   // Every opening offers attack AND defense, but later boards no longer receive long free chains.
   const first=pathFor(c.size,c.floor<=4?3:2,random);for(const i of first)board[i]=0;
   const candidates=shuffle(Array.from({length:board.length},(_,i)=>i),random);
   for(const a of candidates){if(first.includes(a))continue;const b=neighbors(a,c.size).find(i=>!first.includes(i));if(b!==undefined){board[a]=board[b]=1;break;}}
   return {board:ensureMoves(board,c.size),random};
 }
 function refill(board,chain,size,random,pressure=0){const next=board.slice();for(const i of chain)next[i]=null;for(let c=0;c<size;c++){const remaining=[];for(let r=size-1;r>=0;r--){const v=next[r*size+c];if(v!==null)remaining.push(v);}for(let r=size-1;r>=0;r--)next[r*size+c]=remaining.length?remaining.shift():chooseRune(next,r*size+c,size,random,pressure);}return ensureMoves(next,size);}
 function multiplier(n){return n>=6?2:n>=4?1.5:1;}
 function intent(c,turn,hp){
   const phase=turn%5,enraged=c.boss&&hp<=c.enemyMax/2,base=c.attack*(enraged?1.22:1);
   let kind='strike',damage=Math.round(base),guard=0,drain=0,name=enraged?'Enraged strike':'Strike';
   if((c.floor>=5||c.boss)&&phase===2){kind='guard';damage=Math.round(base*.45);guard=.40;name='Guard · 40% resistance';}
   else if(phase===3){kind='heavy';damage=Math.round(base*1.75);name=c.world.strike;}
   else if(c.floor>=25&&phase===4){kind='siphon';damage=Math.round(base*.9);drain=c.boss?3:2;name='Energy drain';}
   return {kind,damage,guard,drain,name,enraged};
 }
 function chainEffect(c,hero,type,n){const power=Math.floor(n*multiplier(n)),s=c.scale;
   const amount=[Math.floor(power*4.3*s*(hero==='vanguard'?1.35:1)),Math.round(power*(hero==='architect'?6:4)*s),Math.round(power*(hero==='mystic'?8:5)*s),Math.min(10,Math.floor(power*(hero==='architect'?1.6:1))),Math.min(10,power+(hero==='mystic'?1:0))][type];
   return {power,amount};
 }
 function ultimateEffect(c,hero){const s=c.scale;return hero==='vanguard'?{damage:Math.round(65*s),heal:0,shield:0,transform:0}:hero==='mystic'?{damage:Math.round(38*s),heal:Math.round(36*s),shield:0,transform:0}:{damage:Math.round(43*s),heal:0,shield:Math.round(27*s),transform:8};}
 function advanceMission(m,state,type,length){
   const mask=state.mask|(1<<type);
   let progress=state.progress;
   if(m.kind==='combo')progress=Math.max(progress,length);
   else if(m.kind==='collect'&&type===m.element||m.kind==='support'&&(type===1||type===2))progress+=length;
   else if(m.kind==='variety')progress=elements.reduce((sum,_,i)=>sum+((mask>>i)&1),0);
   return {mask,progress:Math.min(m.target,progress)};
 }
 function reward(c){const type=c.mission.reward;return {type,amount:type==='shield'?Math.round(25*c.scale):type==='heal'?Math.round(c.heroMax*.25):type==='energy'?4:35};}
 return Object.freeze({VERSION,worlds,elements,CAMPAIGN_LENGTH,hash,rng,adjacent,neighbors,validChain,findMove,ensureMoves,config,generate,refill,multiplier,intent,chainEffect,ultimateEffect,advanceMission,reward});
});
