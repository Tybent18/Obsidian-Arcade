// Deterministic, original practice mini-games. No campaign reward logic here.
(function(root,factory){const C=typeof module==='object'&&module.exports?require('./catalog.js'):root.SpinCatalog;const api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;else root.SpinGyms=api;})(globalThis,C=>{
'use strict';
const clamp=C.clamp,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),center={x:180,y:180},TAU=Math.PI*2;
const titles={
 atk:['First Strike','Crystal Shards','Twin Breakers','Moving Targets','Iron Shells','Scatter Field','Crystal Swarm','Heavy Impacts','Shatter Rush','Crucible Master'],
 mass:['Hold the Circle','First Tremor','Pushback','Crosswind','Pressure Ring','Alternating Waves','Heavy Impulse','Rim Quake','Unmoving Anchor','Gravity Master'],
 drain:['Spin Basics','Energy Harvest','Slow Burn','Hazard Drift','Long Rotation','Safe Path','Energy Drought','Friction Field','Last Spin','Perpetual Master'],
 dash:['First Lap','Chicane','Slalom','Outer Track','Ghost Pursuit','Rapid Turns','Gate Sprint','Crossing Circuit','Final Lap','Velocity Master'],
 guard:['First Barrier','Incoming Shot','Double Volley','Timed Wall','Rapid Fire','Cross Fire','Pressure Wave','Last Stand','Precision Guard','Bulwark Master'],
 lock:['Steady Launch','Swaying Aim','Pinpoint','Moving Mark','Narrow Target','Crosshair Control','High Wobble','Thread the Ring','Perfect Release','Precision Master'],
 spirit:['Find the Rhythm','Pulse Timing','Focus Flow','Double Beat','Inner Resolve','Faster Rhythm','Charge Discipline','Shadow Pulse','Perfect Focus','Awakening Master']
};
function drill(gym,level){
 if(!Object.hasOwn(titles,gym)||!Number.isInteger(level)||level<1||level>10)return null;
 const n=level-1,goal=({atk:4+Math.floor(n*.8),mass:3+Math.floor(n*.5),drain:2+Math.floor(n*.5),dash:5+Math.floor(n*.75),guard:4+Math.floor(n*.7),lock:3+Math.floor(n*.6),spirit:4+Math.floor(n*.7)})[gym],
 time=({atk:23+n*.6,mass:12+n*1.5,drain:13+n*1.6,dash:14+n*.9,guard:15+n*.8,lock:22+n*.8,spirit:14+n*.8})[gym];
 return {gym,level,title:titles[gym][n],goal,time,color:C.gyms[gym].color,instruction:C.gyms[gym].skill,bonus:C.gyms[gym].bonus};
}
const drills=Object.fromEntries(Object.keys(titles).map(k=>[k,Array.from({length:10},(_,i)=>drill(k,i+1))]));
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function polar(s,r1=45,r2=126){let a=rng(s)*TAU,r=r1+rng(s)*(r2-r1);return {x:180+Math.cos(a)*r,y:180+Math.sin(a)*r};}
function newTarget(s){const p=polar(s,65,120);return {...p,hp:s.d.level>=6?2:1,r:Math.max(12,20-s.d.level*.65),phase:rng(s)*TAU};}
function wave(s){s.projectile={angle:rng(s)*TAU,age:0,duration:1.68-.06*s.d.level};s.barrierUsed=false;}
function create(gym,level,seed=1){
 const d=drill(gym,level);if(!d)return null;
 const s={d,seed:(seed>>>0)||1,status:'ready',elapsed:0,score:0,misses:0,spin:100,integrity:100,cooldown:0,
 p:{x:180,y:180,vx:0,vy:0},target:{x:180,y:180},cursor:{x:180,y:180},objects:[],hazards:[],gates:[],pulse:0,shot:null,barrier:0,feedback:'Ready',nextPulse:1.2,projectile:null,barrierUsed:false,usedBeat:-1};
 if(gym==='atk'){for(let i=0;i<Math.min(4,d.goal);i++)s.objects.push(newTarget(s));}
 if(gym==='dash'){for(let i=0;i<d.goal;i++){const a=i*2.399+level*.23,r=85+(i%3)*15;s.gates.push({x:180+Math.cos(a)*r,y:180+Math.sin(a)*r});}}
 if(gym==='drain'){for(let i=0;i<2+Math.floor(level/3);i++)s.hazards.push({...polar(s,35,112),r:19+level*.6,phase:rng(s)*TAU});s.objects=[polar(s,55,115),polar(s,55,115),polar(s,55,115)];}
 if(gym==='lock')s.objects=[newTarget(s)];
 if(gym==='guard')wave(s);
 return s;
}
function begin(s){if(!s||s.status!=='ready')return false;s.status='active';s.feedback='Go!';return true;}
function finish(s,win,msg){if(s.status!=='active')return;s.status=win?'passed':'failed';s.feedback=msg;}
function mark(s,msg){s.score++;s.feedback=msg;if(!['mass','drain'].includes(s.d.gym)&&s.d.goal&&s.score>=s.d.goal)finish(s,true,'Drill cleared!');}
function failMiss(s,msg){s.misses++;s.feedback=msg;if(s.misses>=(s.d.gym==='guard'?3:4))finish(s,false,'Too many missed attempts. Try again.');}
function limitPoint(x,y,r=137){let d=Math.hypot(x-180,y-180);return d>r?{x:180+(x-180)*r/d,y:180+(y-180)*r/d}:{x,y};}
function reticle(s){const a=s.elapsed*(3.1+s.d.level*.25),b=s.elapsed*(4.3+s.d.level*.19),r=5+s.d.level*1.65;return limitPoint(s.cursor.x+Math.sin(a)*r,s.cursor.y+Math.cos(b)*r);}
function focusPhase(s){const cycle=1.4-s.d.level*.045;return {phase:(s.elapsed%cycle)/cycle,beat:Math.floor(s.elapsed/cycle),window:.18-s.d.level*.009};}
function point(s,x,y){if(!s||s.status!=='active'||!Number.isFinite(x)||!Number.isFinite(y))return false;const p=limitPoint(x,y);s.cursor=p;
 if(s.d.gym==='atk')return action(s);
 if(['dash','drain','mass'].includes(s.d.gym))s.target=p;
 return true;
}
function direction(s,dx,dy){if(!s||s.status!=='active')return false;const p=['dash','drain','mass'].includes(s.d.gym)?s.p:s.cursor;
 if(s.d.gym==='atk'){s.cursor=limitPoint(p.x+dx*22,p.y+dy*22);return true;}
 return point(s,p.x+dx*48,p.y+dy*48);}
function action(s){if(!s||s.status!=='active'||s.cooldown>0)return false;const g=s.d.gym,n=s.d.level;
 if(g==='atk'){
  s.cooldown=.37;s.spin-=3;s.shot={from:{...s.p},to:{...s.cursor},life:.26};s.p.x=s.cursor.x;s.p.y=s.cursor.y;
  const obj=s.objects.find(o=>dist(o,s.cursor)<=o.r+5);
  if(obj){obj.hp--;s.feedback='Impact!';if(obj.hp<=0){s.objects.splice(s.objects.indexOf(obj),1);mark(s,'Crystal broken');if(s.status==='active')s.objects.push(newTarget(s));}}
  else{s.feedback='Missed crystal';s.spin-=1;}
 }else if(g==='guard'){
  s.cooldown=.45;s.barrier=.27;
  const p=s.projectile;if(p&&!s.barrierUsed&&p.duration-p.age<=.36-n*.012&&p.duration-p.age>=0){s.barrierUsed=true;mark(s,'Perfect barrier');}
  else s.feedback='Too early — watch the incoming shot';
 }else if(g==='lock'){
  s.cooldown=.5;const r=reticle(s),t=s.objects[0];s.shot={from:{...s.p},to:r,life:.35};if(dist(r,t)<=t.r){mark(s,'Precision hit');if(s.status==='active')s.objects=[newTarget(s)];}else failMiss(s,'Launch missed — time the reticle');
 }else if(g==='spirit'){
  s.cooldown=.2;const p=focusPhase(s);if(s.usedBeat===p.beat)return false;s.usedBeat=p.beat;
  if(Math.abs(p.phase-.5)<=p.window)mark(s,'Focus pulse synchronized');else failMiss(s,'Pulse missed');
 }else if(g==='mass'){
  s.cooldown=.7;const impact=Math.hypot(s.p.vx,s.p.vy);s.p.vx*=.16;s.p.vy*=.16;if(s.pulse>0&&impact>30){s.pulse=0;mark(s,'Impact countered');}else s.feedback='Brace after a pulse';
 }else if(g==='dash'||g==='drain'){
  s.cooldown=.65;s.spin-=g==='drain'?7:2;const dx=s.target.x-s.p.x,dy=s.target.y-s.p.y,d=Math.hypot(dx,dy)||1;s.p.vx+=dx/d*120;s.p.vy+=dy/d*120;s.feedback='Dash';
 }
 return true;
}
function tick(s,dt){
 if(!s||s.status!=='active'||!Number.isFinite(dt)||dt<=0)return;
 dt=clamp(dt,0,.05);s.elapsed+=dt;s.cooldown=Math.max(0,s.cooldown-dt);s.barrier=Math.max(0,s.barrier-dt);if(s.shot){s.shot.life-=dt;if(s.shot.life<=0)s.shot=null;}
 const g=s.d.gym,n=s.d.level;
 if(g==='atk'){s.spin-=dt*(1.1+n*.08);for(const o of s.objects){o.x+=Math.cos(o.phase+s.elapsed*(.8+n*.1))*dt*(n-1)*1.6;o.y+=Math.sin(o.phase+s.elapsed*(.8+n*.1))*dt*(n-1)*1.6;Object.assign(o,limitPoint(o.x,o.y,132));}}
 if(g==='guard'){const p=s.projectile;p.age+=dt;if(p.age>=p.duration){if(!s.barrierUsed){s.integrity-=30;failMiss(s,'Impact! Barrier mistimed');}if(s.status==='active')wave(s);}}
 if(['mass','dash','drain'].includes(g)){
  const p=s.p,dx=s.target?s.target.x-p.x:0,dy=s.target?s.target.y-p.y:0,d=Math.hypot(dx,dy);const speed=g==='dash'?155:g==='mass'?95:105;
  if(!s.target){p.vx*=Math.exp(-dt*1.3);p.vy*=Math.exp(-dt*1.3);}else if(d>2){p.vx+=(dx/d*speed-p.vx)*dt*5;p.vy+=(dy/d*speed-p.vy)*dt*5;}else{p.vx*=Math.exp(-dt*7);p.vy*=Math.exp(-dt*7);}
  if(g==='mass'&&s.elapsed>=s.nextPulse){s.nextPulse+=Math.max(.9,1.9-n*.085);const a=rng(s)*TAU,f=100+n*17;s.target=null;p.vx+=Math.cos(a)*f;p.vy+=Math.sin(a)*f;s.pulse=.4;s.feedback='Counter the impact!';}
  p.x+=p.vx*dt;p.y+=p.vy*dt;const radius=dist(p,center);if(radius>137){Object.assign(p,limitPoint(p.x,p.y));p.vx*=.45;p.vy*=.45;if(g==='mass')s.integrity-=dt*(24+n*2);}
  if(g==='mass'){s.pulse=Math.max(0,s.pulse-dt);if(radius>94)s.integrity-=dt*(4+n*.7);if(s.integrity<=0)finish(s,false,'Stability depleted');}
  if(g==='dash'){const gate=s.gates[s.score];if(gate&&dist(p,gate)<=22){mark(s,'Checkpoint '+(s.score+1));}s.spin-=dt*.5;}
  if(g==='drain'){s.spin-=dt*(3+n*.18);for(const h of s.hazards)if(dist(h,p)<h.r+7)s.spin-=dt*(8+n*.8);
   for(let i=s.objects.length-1;i>=0;i--)if(dist(s.objects[i],p)<16){s.spin=Math.min(100,s.spin+17);s.objects.splice(i,1);s.objects.push(polar(s,52,125));s.score++;s.feedback='Spin energy restored';}
  }
 }
 if(s.spin<=0)finish(s,false,'Spin depleted');
 if(s.elapsed>=s.d.time){if(g==='mass'&&s.integrity>0&&s.score>=s.d.goal)finish(s,true,'Stability maintained!');else if(g==='drain'&&s.spin>0&&s.score>=s.d.goal)finish(s,true,'Spin maintained!');else finish(s,false,'Time expired — try again.');}
}
return {drills,drill,create,begin,tick,point,direction,action,reticle,focusPhase,dist};
});
