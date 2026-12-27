/* Chainbound rules v1. Seed and floor reproduce the entire initial encounter. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChainboundRules=api;})(globalThis,()=>{
 'use strict';
 const worlds=[
 {name:'Ignis',subtitle:'Emberfall citadel',element:0,enemy:'Cinder Knight',color:'#ff8454'},
 {name:'Aquaris',subtitle:'The drowned sanctuary',element:1,enemy:'Tide Leviathan',color:'#59c9ff'},
 {name:'Verdantia',subtitle:'The ancient wilds',element:2,enemy:'Thorn Colossus',color:'#7ce6a3'},
 {name:'Tempest',subtitle:'Skyward dominion',element:4,enemy:'Storm Sentinel',color:'#f9d473'},
 {name:'Abyssia',subtitle:'The fractured beyond',element:3,enemy:'Void Sovereign',color:'#c1a0ff'},
 {name:'Aether',subtitle:'The celestial convergence',element:0,enemy:'Astral Dragon',color:'#ffe2a0'}];
 const elements=['fire','water','nature','void','lightning'];
 const CAMPAIGN_LENGTH=72;
 function hash(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
 function rng(seed){let s=hash(seed);return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function adjacent(a,b,size){return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<size*size&&b<size*size&&a!==b&&Math.abs(a%size-b%size)<=1&&Math.abs(Math.floor(a/size)-Math.floor(b/size))<=1;}
 function neighbors(i,size){const out=[];for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const r=Math.floor(i/size)+y,c=i%size+x;if((x||y)&&r>=0&&r<size&&c>=0&&c<size)out.push(r*size+c);}return out;}
 function validChain(board,path,size){return path.length>=2&&new Set(path).size===path.length&&path.every((i,n)=>Number.isInteger(i)&&i>=0&&i<board.length&&elements[board[i]]!==undefined&&board[i]===board[path[0]]&&(!n||adjacent(path[n-1],i,size)));}
 function findMove(board,size){for(let a=0;a<board.length;a++)for(const b of neighbors(a,size))if(board[a]===board[b]&&elements[board[a]]!==undefined)return [a,b];return null;}
 function ensureMoves(board,size){if(!findMove(board,size))board[1]=board[0];return board;}
 function shuffle(a,random){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function pathFor(size,length,random){
   // Randomized serpentine path; rotation/reflection/reversal preserve adjacency.
   let path=[];for(let r=0;r<size;r++)for(let c=0;c<size;c++)path.push(r*size+(r%2?size-1-c:c));
   const transform=Math.floor(random()*8);
   path=path.map(i=>{let r=Math.floor(i/size),c=i%size;if(transform&1)[r,c]=[c,r];if(transform&2)r=size-1-r;if(transform&4)c=size-1-c;return r*size+c;});
   if(random()<.5)path.reverse();const start=Math.floor(random()*(path.length-length+1));return path.slice(start,start+length);
 }
 function config(mode,seed,floor){
   floor=Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(floor)||1)));
   if(mode==='campaign')floor=Math.min(CAMPAIGN_LENGTH,floor);
   const random=rng('cb-v1|'+mode+'|'+seed+'|'+floor);
   const region=mode==='campaign'?Math.floor((floor-1)/12):Math.floor((floor-1)/12)%worlds.length;
   const world=worlds[region],boss=floor%12===0,size=floor<=4?5:floor<=16?6:7;
   let objective=boss?'boss':floor<=2?'combat':['combat','mastery','survival','precision'][(floor-3)%4<0?0:(floor-3)%4];
   if(mode==='daily'||mode==='laboratory')objective=['mastery','precision','combat','survival'][Math.floor(random()*4)];
   const targetElement=Math.floor(random()*5),target=objective==='precision'?Math.min(size+2,4+Math.floor(floor/6)):objective==='mastery'?Math.min(size*2,5+Math.floor(floor/4)):objective==='survival'?Math.min(10,4+Math.floor(floor/8)):0;
   const threat=Math.min(18,Math.floor(Math.log2(floor+1)*2));
   return {mode,seed:String(seed),floor,region,world,size,objective,targetElement,target,boss,enemyMax:Math.round(48+threat*7+(boss?38:0)),attack:Math.min(14,4+Math.floor(threat/2)),moveLimit:objective==='precision'?1:objective==='mastery'?Math.max(3,Math.ceil(target/2)):null};
 }
 function generate(c){
   const random=rng('cb-v1|board|'+c.mode+'|'+c.seed+'|'+c.floor);
   const board=Array.from({length:c.size*c.size},()=>Math.floor(random()*5));
   let witness=null;
   if(c.objective==='precision'||c.objective==='mastery'){
     witness=pathFor(c.size,c.target,random);for(const i of witness)board[i]=c.targetElement;
   }else{
     // Give each encounter an opening attack and a defensive option.
     const first=pathFor(c.size,3,random);for(const i of first)board[i]=0;
     const candidates=shuffle(Array.from({length:board.length},(_,i)=>i),random);
     for(const a of candidates){if(first.includes(a))continue;const b=neighbors(a,c.size).find(i=>!first.includes(i));if(b!==undefined){board[a]=board[b]=1;break;}}
   }
   return {board:ensureMoves(board,c.size),witness,random};
 }
 function refill(board,chain,size,random){const next=board.slice();for(const i of chain)next[i]=null;for(let c=0;c<size;c++){const remaining=[];for(let r=size-1;r>=0;r--){const v=next[r*size+c];if(v!==null)remaining.push(v);}for(let r=size-1;r>=0;r--)next[r*size+c]=remaining.length?remaining.shift():Math.floor(random()*5);}return ensureMoves(next,size);}
 function multiplier(n){return n>=6?2:n>=4?1.5:1;}
 return Object.freeze({worlds,elements,CAMPAIGN_LENGTH,hash,rng,adjacent,neighbors,validChain,findMove,ensureMoves,config,generate,refill,multiplier});
});
