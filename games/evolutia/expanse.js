/* Continuous 2.5D world geography. All positions are local to a square habitat.
 * Region coordinates + local coordinates form one global, uninterrupted plane.
 * Art is layered independently of this deterministic navigation model.
 */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./homestead.js'):root.EvolutiaHomestead);if(typeof module==='object'&&module.exports)module.exports=api;else root.EvolutiaExpanse=api;})(globalThis,function(H){
'use strict';
const SCALE=2.65,REACH=.052,STOP=.036,EDGE=.002,TRAIL=.062,SPEED=.215;
const colors={meadow:'#9cb256',forest:'#806c40',coast:'#dcc599',dunes:'#dca96a',mountain:'#b5c8de',cavern:'#756286',sky:'#a4c4a1',ruins:'#d0cbbb'};
const landmarks={
 meadow:[['Dawnblossom Tree','meadow'],['Sunpetal Falls','waterfall'],['Petalstone Circle','stones']],
 forest:[['Whispering Pines','forest'],['Rootbridge Crossing','bridge'],['Elderheart Stone','marker']],
 coast:[['Coral Crown','coast'],['Tidewalker Bridge','bridge'],['Pearlstone Point','stones']],
 dunes:[['Amber Arch','dunes'],['Hidden Oasis','waterfall'],['Sunstone Cairn','marker']],
 mountain:[['Frostpine Rise','mountain'],['Glacier Falls','waterfall'],['Summit Cairn','stones']],
 cavern:[['Luminous Grotto','cavern'],['Echo Stones','stones'],['Crystal Spring','waterfall']],
 sky:[['Floatroot Garden','sky'],['Cloudbridge','bridge'],['Windward Stones','stones']],
 ruins:[['Astral Gate','ruins'],['Starwell','waterfall'],['Compass Stone','marker']]
};
const landmarkPositions=[{x:.20,y:.19},{x:.79,y:.25},{x:.76,y:.84}];
const resources={berries:{x:.24,y:.36},spring:{x:.71,y:.34},seedling:{x:.81,y:.69},branches:{x:.17,y:.74}};
const dirs={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]};
const clamp=(v,a=EDGE,b=1-EDGE)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function rng(seed){let n=2166136261;for(const c of seed)n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function scenery(h){return (landmarks[h]||[]).map(([name,art],i)=>({id:h+'-vista-'+i,name,art,...landmarkPositions[i],radius:.031,size:.105}));}
function regionAt(x,y){return Object.keys(H.map).find(h=>H.map[h][0]===x&&H.map[h][1]===y)||null;}
function adjacent(h){const p=H.map[h];if(!p)return [];return Object.entries(H.map).filter(([k,q])=>Math.abs(q[0]-p[0])<=1&&Math.abs(q[1]-p[1])<=1).map(([id,q])=>({id,x:q[0]-p[0],y:q[1]-p[1]}));}
function gatePoint(g,locked=false){const z=locked?.045:EDGE;return g.direction==='north'?{x:.50,y:z}:g.direction==='south'?{x:.50,y:1-z}:g.direction==='west'?{x:z,y:.52}:{x:1-z,y:.52};}
function gateAt(h,p){return H.neighbors(h).find(g=>{const q=gatePoint(g),horizontal=g.direction==='east'||g.direction==='west';return horizontal?Math.abs(p.x-q.x)<.006&&Math.abs(p.y-q.y)<TRAIL:Math.abs(p.y-q.y)<.006&&Math.abs(p.x-q.x)<TRAIL;})||null;}
function transfer(p,direction){const d=dirs[direction];if(!d)return null;return {x:d[0]>0?EDGE:d[0]<0?1-EDGE:clamp(p.x),y:d[1]>0?EDGE:d[1]<0?1-EDGE:clamp(p.y)};}
function globalPosition(h,p){const [x,y]=H.map[h];return{x:x+p.x,y:y+p.y};}
const variants={meadow:['meadow','forest','stones','marker'],forest:['forest','forest','meadow','stones'],coast:['coast','coast','stones','marker'],dunes:['dunes','dunes','stones','marker'],mountain:['mountain','mountain','stones','marker'],cavern:['cavern','cavern','stones','marker'],sky:['sky','sky','meadow','marker'],ruins:['ruins','ruins','stones','marker']};
const cache=new Map();
function decorations(h){
 if(cache.has(h))return cache.get(h);if(!H.map[h])return [];
 const r=rng('expanse-v6-'+h),points=scenery(h),avoid=[...points,...H.landmarks,...Object.values(resources),{x:.50,y:.72}];
 const out=[];let tries=0;
 while(out.length<38&&tries++<1200){const x=.035+r()*.93,y=.035+r()*.93,p={x,y};if(Math.abs(x-.5)<.075||Math.abs(y-.52)<.075||avoid.some(q=>dist(p,q)<.072)||out.some(q=>dist(q,p)<.067))continue;const art=variants[h][Math.floor(r()*variants[h].length)],size=.046+r()*.043;out.push({x,y,art,size,radius:size*.22,flip:r()<.5});}
 cache.set(h,out);return out;
}
function obstacles(h){return [...scenery(h),...decorations(h),...H.landmarks.map(p=>({...p,radius:.025}))];}
const obstacleCache=new Map();
function canStand(h,p){if(p.x<EDGE-1e-6||p.x>1-EDGE+1e-6||p.y<EDGE-1e-6||p.y>1-EDGE+1e-6)return false;
 if(!obstacleCache.has(h))obstacleCache.set(h,obstacles(h));return !obstacleCache.get(h).some(o=>dist(p,o)<o.radius);
}
function segment(h,a,b){const n=Math.max(1,Math.ceil(dist(a,b)/.010));for(let i=1;i<=n;i++)if(!canStand(h,{x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;return true;}
function nearest(h,p){const q={x:clamp(p.x),y:clamp(p.y)};if(canStand(h,q))return q;for(let r=.012;r<.14;r+=.012)for(let i=0;i<16;i++){const a=i*Math.PI/8,p2={x:clamp(q.x+Math.cos(a)*r),y:clamp(q.y+Math.sin(a)*r)};if(canStand(h,p2))return p2;}return null;}
/* A* over a bounded lattice, then straight-line smoothing. The final waypoint is
 * the real requested point (or closest free point), not a teleport. */
function route(h,start,end){const goal=nearest(h,end);if(!goal)return [];if(segment(h,start,goal))return [goal];
 const N=43,idx=(x,y)=>y*N+x,point=i=>({x:EDGE+(i%N)*(1-2*EDGE)/(N-1),y:EDGE+Math.floor(i/N)*(1-2*EDGE)/(N-1)}),cell=p=>idx(Math.round((clamp(p.x)-EDGE)*(N-1)/(1-2*EDGE)),Math.round((clamp(p.y)-EDGE)*(N-1)/(1-2*EDGE)));
 const pick=p=>{let best=-1,d=Infinity;for(let i=0;i<N*N;i++){const q=point(i),v=dist(p,q);if(v<d&&canStand(h,q)&&segment(h,p,q)){best=i;d=v;}}return best;};
 const src=pick(start),dst=pick(goal);if(src<0||dst<0)return [];
 const open=[src],scores=new Float64Array(N*N).fill(Infinity),prev=new Int32Array(N*N).fill(-1),closed=new Uint8Array(N*N);scores[src]=0;let found=false;
 while(open.length){let bi=0,best=Infinity;for(let i=0;i<open.length;i++){const k=open[i],v=scores[k]+dist(point(k),point(dst));if(v<best){best=v;bi=i;}}const k=open.splice(bi,1)[0];if(closed[k])continue;closed[k]=1;if(k===dst){found=true;break;}const x=k%N,y=Math.floor(k/N);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=N||ny>=N)continue;const j=idx(nx,ny),a=point(k),b=point(j);if(closed[j]||!segment(h,a,b))continue;const v=scores[k]+dist(a,b);if(v<scores[j]){scores[j]=v;prev[j]=k;open.push(j);}}}
 if(!found)return [];const raw=[goal];for(let i=dst;i>=0;i=prev[i]){raw.push(point(i));if(i===src)break;}raw.reverse();const out=[];let from=start,i=0;while(i<raw.length){let j=raw.length-1;while(j>i&&!segment(h,from,raw[j]))j--;out.push(raw[j]);from=raw[j];i=j+1;}return out;
}
function gait(form){return ['aerial','sunflutter','cloudwing'].includes(form)?'flutter':form==='aquatic'?'sway':form==='terrestrial'?'stride':'trot';}
return Object.freeze({SCALE,REACH,STOP,EDGE,TRAIL,SPEED,colors,landmarks,resources,scenery,decorations,obstacles,canStand,segment,nearest,route,gatePoint,gateAt,transfer,globalPosition,adjacent,regionAt,gait,dist,clamp});
});
