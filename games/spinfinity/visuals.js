(function(root){
'use strict';
const C=root.SpinCatalog,P=root.SpinPhysics,images=new Map();
const path=(kind,id)=>'visuals/'+kind+'-'+id+'.webp';
function load(kind,id){const key=kind+'-'+id;if(!images.has(key)){const img=new Image();img.src=path(kind,id);images.set(key,img);}return images.get(key);}
for(const core of Object.keys(C.cores)){load('top',core);load('pilot',core);}
for(const a of Object.keys(C.arenas))load('arena',a);
const ready=img=>img?.complete&&img.naturalWidth>0;
const clamp=C.clamp;
function create(canvas){
 const ctx=canvas.getContext('2d'),scale=canvas.width/P.SIZE;
 let sparks=[],waves=[],trails={player:[],rival:[]},shake=0,flash=0,floating=[],lastTrail=0;
 function reset(){sparks=[];waves=[];trails={player:[],rival:[]};shake=flash=0;floating=[];lastTrail=0;}
 function particles(x,y,color,n,power=1){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(26+Math.random()*95)*power;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+Math.random()*.34,max:.59,color,r:1+2*Math.random()});}if(sparks.length>220)sparks.splice(0,sparks.length-220);}
 function wave(x,y,color,range=50){waves.push({x,y,color,range,life:.6,max:.6});if(waves.length>18)waves.shift();}
 function consume(events){for(const e of events){if(e.type==='clash'||e.type==='impact'){shake=e.type==='clash'?2.4:1.8;flash=.15;particles(e.x,e.y,e.color,23,1.2);wave(e.x,e.y,e.color,34);floating.push({x:e.x,y:e.y,text:'−'+Math.round(e.damage||0),color:e.color,life:.85});}else if(e.type==='wave')wave(e.x,e.y,e.color,e.range);else if(e.type==='dash'||e.type==='enemyDash'){particles(e.x,e.y,e.color,11);wave(e.x,e.y,e.color,25);}else if(e.type==='ability'){particles(e.x,e.y,e.color,28,1.3);wave(e.x,e.y,e.color,56);flash=.21;}}}
 function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
 function top(t,s){
  const sp=Math.hypot(t.vx,t.vy),moving=s.state==='battle'&&sp>25,sz=35+clamp((t.b.mass-1)*3,-2,3),air=t.leap>0?1+Math.sin(t.leap/.48*Math.PI)*.24:1;
  const trail=trails[t.side];if(moving&&trail.length>1){ctx.lineCap='round';for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i],alpha=i/trail.length;ctx.strokeStyle=t.b.color;ctx.globalAlpha=alpha*.23;ctx.lineWidth=1.5+alpha*5;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}ctx.globalAlpha=1;}
  ctx.save();ctx.translate(t.x,t.y);ctx.fillStyle='#0009';ctx.shadowBlur=6;ctx.shadowColor='#000';ctx.beginPath();ctx.ellipse(2,3,sz*.47,sz*.35,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  if(t.leap>0){ctx.strokeStyle=t.b.color;ctx.lineWidth=1.4;ctx.globalAlpha=.4;circle(0,0,sz*.55);ctx.stroke();ctx.globalAlpha=1;ctx.translate(0,-4*air);}
  ctx.strokeStyle=t.side==='player'?'#b1edfd':'#ff95a8';ctx.globalAlpha=.88;ctx.lineWidth=1.15;circle(0,0,sz*.61);ctx.stroke();ctx.globalAlpha=1;
  if(moving){ctx.strokeStyle=t.b.color;ctx.globalAlpha=.28;ctx.lineWidth=2;circle(0,0,sz*.53);ctx.stroke();ctx.globalAlpha=1;}
  ctx.save();ctx.rotate(t.angle);ctx.scale(air,air);ctx.shadowColor=t.b.color;ctx.shadowBlur=t.power>0?10:4;
  const img=load('top',t.b.art);
  if(ready(img))ctx.drawImage(img,-sz/2,-sz/2,sz,sz);
  else {ctx.fillStyle=t.b.color;ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?sz*.36:sz*.5,x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.fillStyle='#17283b';circle(0,0,sz*.19);ctx.fill();}
  ctx.shadowBlur=0;
  // Modular function silhouette is visible during rotation; detailed artwork lives in the shop.
  if(t.b.function!=='none'){ctx.fillStyle=t.b.color;ctx.strokeStyle='#e9faff';ctx.lineWidth=.6;const n=t.b.function==='wings'?2:t.b.function==='thorns'?6:3;for(let j=0;j<n;j++){ctx.save();ctx.rotate(j*Math.PI*2/n);ctx.beginPath();if(['wings','horns','thorns'].includes(t.b.function)){ctx.moveTo(sz*.41,-2);ctx.lineTo(sz*.64,0);ctx.lineTo(sz*.43,3);ctx.closePath();}else{ctx.rect(sz*.43,-2,3,4);}ctx.fill();ctx.stroke();ctx.restore();}}
  ctx.restore();
  if(t.guard>0||t.power>0){ctx.globalAlpha=.8;ctx.strokeStyle=t.guard>0?'#7eeeff':'#ffcf77';ctx.lineWidth=2.4;circle(0,0,sz*.73);ctx.stroke();ctx.globalAlpha=1;}
  ctx.restore();
 }
 function draw(s,dt,aim){
  if(!s||!ctx)return;ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,360,360);
  ctx.fillStyle='#0a1321';ctx.fillRect(0,0,360,360);const bg=load('arena',s.arena.art);
  if(ready(bg))ctx.drawImage(bg,0,0,360,360);else{const g=ctx.createRadialGradient(180,180,0,180,180,170);g.addColorStop(0,'#26384c');g.addColorStop(.86,'#172b3c');g.addColorStop(1,s.arena.color);ctx.fillStyle=g;circle(180,180,168);ctx.fill();}
  // Always mark the physical ring-out boundary exactly.
  ctx.strokeStyle=s.arena.color;ctx.globalAlpha=.28;ctx.lineWidth=.8;ctx.setLineDash([3,4]);circle(180,180,s.arena.radius);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  if(s.state==='battle'){lastTrail+=dt;if(lastTrail>=.035){lastTrail=0;for(const t of [s.p,s.e]){const tr=trails[t.side];tr.push({x:t.x,y:t.y});if(tr.length>11)tr.shift();}}}
  else{trails.player=[];trails.rival=[];}
  ctx.save();if(shake>0){ctx.translate(Math.sin(shake*37)*shake,Math.cos(shake*28)*shake);shake=Math.max(0,shake-dt*13);}
  for(const w of waves){w.life-=dt;const a=1-w.life/w.max;ctx.strokeStyle=w.color;ctx.globalAlpha=clamp(w.life/w.max,0,1)*.7;ctx.lineWidth=2.5-a*1.7;circle(w.x,w.y,Math.max(1,w.range*a));ctx.stroke();}
  waves=waves.filter(w=>w.life>0);ctx.globalAlpha=1;
  top(s.p,s);top(s.e,s);
  for(const spark of sparks){spark.life-=dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;ctx.globalAlpha=clamp(spark.life/spark.max,0,1);ctx.fillStyle=spark.color;ctx.shadowColor=spark.color;ctx.shadowBlur=4;circle(spark.x,spark.y,spark.r);ctx.fill();}
  sparks=sparks.filter(p=>p.life>0);ctx.globalAlpha=1;ctx.shadowBlur=0;
  for(const f of floating){f.life-=dt;f.y-=22*dt;ctx.globalAlpha=clamp(f.life/.4,0,1);ctx.font='800 10px system-ui';ctx.textAlign='center';ctx.strokeStyle='#101525';ctx.lineWidth=2;ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);}floating=floating.filter(f=>f.life>0);ctx.globalAlpha=1;
  if(aim){const dx=aim.x-aim.sx,dy=aim.y-aim.sy,d=Math.hypot(dx,dy)||1,len=Math.min(100,d),x=dx/d,y=dy/d;ctx.strokeStyle='#d5faff';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(s.p.x,s.p.y);ctx.lineTo(s.p.x+x*len,s.p.y+y*len);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#c5f5ff';circle(s.p.x+x*len,s.p.y+y*len,3);ctx.fill();}
  ctx.restore();
  if(flash>0){flash=Math.max(0,flash-dt);ctx.fillStyle='rgba(255,239,176,'+(flash*.13)+')';ctx.fillRect(0,0,360,360);}
 }
 return {draw,consume,reset};
}
root.SpinVisuals={path,load,ready,create};
})(globalThis);
