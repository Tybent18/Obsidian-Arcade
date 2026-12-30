(function(root){
'use strict';
const C=root.SpinCatalog,P=root.SpinPhysics,images=new Map();
const path=(kind,id)=>'visuals/'+kind+'-'+(kind==='arena'?(C.arenas[id]?.art||id):id)+'.webp';
function load(kind,id){const key=kind+'-'+id;if(!images.has(key)){const img=new Image();img.src=path(kind,id);images.set(key,img);}return images.get(key);}
for(const core of Object.keys(C.cores)){load('top',core);load('pilot',core);load('spirit',core);}
for(const a of new Set(Object.values(C.arenas).map(a=>a.art)))load('arena',a);
const ready=img=>img?.complete&&img.naturalWidth>0;
const clamp=C.clamp;
const partCache=new Map();
function drawPart(ctx,slot,id,r){
 const part=C.items[slot]?.[id];if(!part)return;
 const hash=[...id].reduce((n,c)=>(n*33+c.charCodeAt(0))>>>0,17),color=part.color||['#84d2f8','#edbf82','#a7c6df','#a7e5bb','#c1affc'][hash%5];
 ctx.save();ctx.lineWidth=r*.045;
 const circle=(radius)=>{ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);};
 const metal=ctx.createLinearGradient(-r,-r,r,r);metal.addColorStop(0,'#d1e7ef');metal.addColorStop(.27,'#455d72');metal.addColorStop(.5,'#b1c6d4');metal.addColorStop(.72,'#263c51');metal.addColorStop(1,'#839aaa');
 const shine=ctx.createRadialGradient(-r*.22,-r*.3,0,0,0,r);shine.addColorStop(0,color);shine.addColorStop(.45,'#243a51');shine.addColorStop(1,'#070c18');
 if(slot==='face'){
  ctx.fillStyle=metal;circle(r);ctx.fill();ctx.strokeStyle=color;circle(r*.88);ctx.stroke();
  ctx.fillStyle=shine;circle(r*.75);ctx.fill();ctx.strokeStyle='#ffffff66';circle(r*.65);ctx.stroke();
  for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.fillStyle=color;ctx.fillRect(-r*.035,-r*.92,r*.07,r*.13);ctx.restore();}
  ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=r*.18;ctx.font='700 '+r*1.1+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(part.glyph,0,r*.045);ctx.shadowBlur=0;
 }else if(slot==='ring'||slot==='weight'){
  const n=slot==='ring'?(3+hash%5):12;
  ctx.beginPath();for(let i=0;i<n*4;i++){let a=i*Math.PI*2/(n*4),rad=r*(i%4===0||i%4===1?1:.80);i?ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad):ctx.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);}ctx.closePath();ctx.fillStyle=metal;ctx.fill();ctx.strokeStyle=color;ctx.stroke();
  ctx.strokeStyle='#182536';circle(r*.66);ctx.stroke();ctx.fillStyle=shine;circle(r*.54);ctx.fill();ctx.fillStyle='#0b1420';circle(r*.34);ctx.fill();
  for(let i=0;i<n;i++){ctx.save();ctx.rotate(i*Math.PI*2/n);ctx.fillStyle=color;ctx.fillRect(-r*.055,-r*.82,r*.11,r*.16);ctx.restore();}
 }else{
  // Mechanical cross section: machined shoulder, threaded axle, tapered tip.
  const width=slot==='coupler'?.66:.5,offset=slot==='coupler'?r*.25:r*.53;
  ctx.fillStyle=metal;ctx.beginPath();ctx.moveTo(-r*width,-r*.7);ctx.lineTo(r*width,-r*.7);ctx.lineTo(r*.52,-r*.3);ctx.lineTo(r*.31,-r*.12);ctx.lineTo(r*.24,offset);ctx.lineTo(0,r*.92);ctx.lineTo(-r*.24,offset);ctx.lineTo(-r*.31,-r*.12);ctx.lineTo(-r*.52,-r*.3);ctx.closePath();ctx.fill();ctx.strokeStyle=color;ctx.stroke();
  for(let i=0;i<4;i++){ctx.fillStyle=i%2?color:'#263b4c';ctx.fillRect(-r*.34,-r*.16+i*r*.15,r*.68,r*.065);}
 }
 ctx.restore();
}
function partArt(slot,id){
 const key=slot+':'+id;if(partCache.has(key))return partCache.get(key);
 const c=document.createElement('canvas');c.width=c.height=144;const ctx=c.getContext('2d');ctx.translate(72,72);drawPart(ctx,slot,id,62);const url=c.toDataURL('image/png');partCache.set(key,url);return url;
}
// Track the CSS box outside the animation loop. Allocate only before a
// visible frame, so a hidden tab never clears a board or changes physics.
function boardScale(canvas,minimum,maximum){
 let width=0;
 if(root.ResizeObserver)new ResizeObserver(([entry])=>{width=entry.contentRect.width;}).observe(canvas);
 return ()=>{
  const css=root.ResizeObserver?width:canvas.clientWidth;
  const size=Math.min(maximum,Math.max(minimum,Math.ceil(css*(root.devicePixelRatio||1))));
  if(css>0&&canvas.width!==size)canvas.width=canvas.height=size;
  return canvas.width/P.SIZE;
 };
}
function create(canvas){
 const ctx=canvas.getContext('2d'),resolution=boardScale(canvas,900,2048);
 let sparks=[],waves=[],trails={player:[],rival:[]},shake=0,flash=0,floating=[],spirits=[],lastTrail=0;
 function reset(){sparks=[];waves=[];trails={player:[],rival:[]};shake=flash=0;floating=[];spirits=[];lastTrail=0;}
 function particles(x,y,color,n,power=1){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(26+Math.random()*95)*power;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+Math.random()*.34,max:.59,color,r:1+2*Math.random()});}if(sparks.length>220)sparks.splice(0,sparks.length-220);}
 function wave(x,y,color,range=50){waves.push({x,y,color,range,life:.6,max:.6});if(waves.length>18)waves.shift();}
 function consume(events){for(const e of events){if(e.type==='clash'||e.type==='impact'){shake=e.type==='clash'?2.4:1.8;flash=.15;particles(e.x,e.y,e.color,23,1.2);wave(e.x,e.y,e.color,34);floating.push({x:e.x,y:e.y,text:'−'+Math.round(e.damage||0),color:e.color,life:.85});}else if(e.type==='wave')wave(e.x,e.y,e.color,e.range);else if(e.type==='dash'||e.type==='enemyDash'){particles(e.x,e.y,e.color,11);wave(e.x,e.y,e.color,25);}else if(e.type==='ringout'||e.type==='rimSave'){particles(e.x,e.y,e.color,e.type==='ringout'?36:10,1.3);wave(e.x,e.y,e.color,35);}else if(e.type==='function'){particles(e.x,e.y,e.color,25,1.15);wave(e.x,e.y,e.color,43);}
 else if(e.type==='recover'||e.type==='absorb'){floating.push({x:e.x,y:e.y,text:'+'+e.amount.toFixed(1),color:e.color,life:.85});particles(e.x,e.y,e.color,8,.7);}else if(e.type==='spirit'||e.type==='darkAwaken'){particles(e.x,e.y,e.color,35,1.2);wave(e.x,e.y,e.color,70);spirits.push({...e,style:'guard',tx:e.x,ty:e.y,life:1.5,max:1.5,scale:1.25});}
 else if(e.type==='ability'){const scale=e.category==='raw'?1.3:e.category==='dark'?1.14:1,duration=e.style==='dive'?1.1:1.1*scale;spirits.push({...e,life:duration,max:duration,scale});particles(e.x,e.y,e.color,Math.round(28*scale),1.3*scale);if(e.style!=='dive')wave(e.x,e.y,e.color,56*scale);flash=.21*scale;}}}
 function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
 function top(t,s){
  const sp=Math.hypot(t.vx,t.vy),moving=s.state==='battle'&&sp>25,sz=35+clamp((t.b.mass-1)*3,-2,3),air=t.leap>0?1+Math.sin(t.leap/.65*Math.PI)*.24:1;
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
  if(t.b.face&&t.b.face!=='native')drawPart(ctx,'face',t.b.face,sz*.17);
  // Modular function silhouette is visible during rotation; detailed artwork lives in the shop.
  if(t.b.function!=='none'){ctx.fillStyle=t.b.color;ctx.strokeStyle='#e9faff';ctx.lineWidth=.6;const n=t.b.function==='wings'?2:t.b.function==='thorns'?6:3;for(let j=0;j<n;j++){ctx.save();ctx.rotate(j*Math.PI*2/n);ctx.beginPath();if(['wings','horns','thorns'].includes(t.b.function)){ctx.moveTo(sz*.41,-2);ctx.lineTo(sz*.64,0);ctx.lineTo(sz*.43,3);ctx.closePath();}else{ctx.rect(sz*.43,-2,3,4);}ctx.fill();ctx.stroke();ctx.restore();}}
  ctx.restore();
  if(t.b.spin<0){ctx.strokeStyle='#dfa0ff';ctx.lineWidth=1.3;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(0,0,sz*.64,t.angle+.3,t.angle+2.1);ctx.stroke();ctx.globalAlpha=1;}
  if(t.functionTime>0){const module=C.items.function[t.b.function];ctx.save();ctx.rotate(-t.angle*.35);ctx.strokeStyle=module.color;ctx.globalAlpha=.85;ctx.lineWidth=2;ctx.shadowColor=module.color;ctx.shadowBlur=8;ctx.setLineDash([8,4]);circle(0,0,sz*.84);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
  if(t.darkTime>0||t.spiritTime>0||t.recoverTime>0){ctx.save();ctx.strokeStyle=t.darkTime>0?'#e36aff':t.spiritTime>0?'#eac0ff':'#80ffbe';ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=9;ctx.setLineDash([3,3]);circle(0,0,sz*.95);ctx.stroke();ctx.restore();}
  if(t.guard>0||t.power>0){ctx.globalAlpha=.8;ctx.strokeStyle=t.guard>0?'#7eeeff':'#ffcf77';ctx.lineWidth=2.4;circle(0,0,sz*.73);ctx.stroke();ctx.globalAlpha=1;}
  ctx.restore();
 }
 function spirit(a,dt,s){
  a.life-=dt;if(a.life<=0)return;
  const f=clamp(1-a.life/a.max,0,1),fade=Math.min(1,f*8,(1-f)*4),t=a.side==='rival'?s.e:s.p;
  let x=a.x,y=a.y,size=112,flip=1;const lx=a.tx-a.x,ly=a.ty-a.y;
  if(a.style==='ram'||a.style==='charge'){const u=Math.min(1,f*1.7);x+=lx*u;y+=ly*u;size=95+38*Math.sin(f*Math.PI);flip=lx<0?-1:1;}
  else if(a.style==='dive'){const u=clamp(f/.59,0,1);x+=lx*u;y+=ly*u-78*Math.sin(u*Math.PI);size=98+35*Math.sin(u*Math.PI);flip=lx<0?-1:1;}
  else if(a.style==='guard'){x=t.x;y=t.y-22;size=124;ctx.strokeStyle=a.color;ctx.globalAlpha=fade*.8;ctx.lineWidth=3;circle(t.x,t.y,34+4*Math.sin(f*15));ctx.stroke();}
  else if(a.style==='recover'){x=t.x;y=t.y-25-12*f;size=105;ctx.strokeStyle=a.color;ctx.globalAlpha=fade*.7;ctx.lineWidth=2;for(let i=0;i<3;i++){circle(t.x,t.y,18+((f*55+i*15)%45));ctx.stroke();}}
  else if(a.style==='vortex'){x=t.x+17*Math.cos(f*11);y=t.y-15+17*Math.sin(f*11);size=113;ctx.strokeStyle=a.color;ctx.globalAlpha=fade*.65;ctx.lineWidth=2;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(t.x,t.y,25+j*15,f*7+j, f*7+j+4);ctx.stroke();}}
  else{size=100+50*f;ctx.strokeStyle=a.color;ctx.globalAlpha=fade*.6;ctx.lineWidth=3;circle(x,y,10+85*f);ctx.stroke();}
  size*=a.scale||1;const img=load('spirit',a.art);ctx.save();ctx.globalAlpha=fade*.89;ctx.translate(clamp(x,34,326),clamp(y,34,326));ctx.scale(flip,1);ctx.shadowColor=a.color;ctx.shadowBlur=15;
  if(ready(img))ctx.drawImage(img,-size/2,-size/2,size,size);
  else{ctx.strokeStyle=a.color;ctx.lineWidth=3;circle(0,0,size*.35);ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;ctx.shadowBlur=0;
 }
 function draw(s,dt,aim,targetAim){
  if(!s||!ctx)return;const scale=resolution();ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,360,360);
  ctx.fillStyle='#0a1321';ctx.fillRect(0,0,360,360);const bg=load('arena',s.arena.art);
  if(ready(bg))ctx.drawImage(bg,0,0,360,360);else{const g=ctx.createRadialGradient(180,180,0,180,180,170);g.addColorStop(0,'#26384c');g.addColorStop(.86,'#172b3c');g.addColorStop(1,s.arena.color);ctx.fillStyle=g;circle(180,180,168);ctx.fill();}
  if(s.arena.variant){const a=s.arena,col=a.color,n=5+a.variant%9;ctx.save();const glow=ctx.createRadialGradient(180,180,25,180,180,180);glow.addColorStop(0,'#0b112110');glow.addColorStop(.65,col+'22');glow.addColorStop(1,col+'8a');ctx.fillStyle=glow;ctx.fillRect(0,0,360,360);ctx.translate(180,180);ctx.strokeStyle=col;ctx.fillStyle=col+'22';ctx.shadowColor=col;ctx.shadowBlur=6;ctx.lineWidth=1.4;ctx.globalAlpha=.7;
   const stroke=(points,closed=false)=>{ctx.beginPath();for(let i=0;i<points.length;i++)i?ctx.lineTo(...points[i]):ctx.moveTo(...points[i]);if(closed){ctx.closePath();ctx.fill();}ctx.stroke();};
   for(let i=0;i<n;i++){ctx.save();ctx.rotate(i*Math.PI*2/n);
    ctx.beginPath();ctx.arc(0,0,158,-.2,.2);ctx.stroke();
    if(['leaf','petal','thorn'].includes(a.pattern)){ctx.beginPath();ctx.moveTo(132,0);ctx.quadraticCurveTo(144,-22,164,-10);ctx.quadraticCurveTo(158,13,132,0);ctx.fill();ctx.stroke();stroke([[137,0],[157,-7]]);if(a.pattern==='thorn')stroke([[150,-8],[146,-26],[158,-12]]);}
    else if(['wave','mist','aurora','nebula','dune'].includes(a.pattern)){for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(125+j*9,-23);ctx.bezierCurveTo(139+j*9,-9,115+j*9,8,139+j*9,23);ctx.stroke();}}
    else if(['bolt','lava','fracture','comet'].includes(a.pattern)){stroke([[164,-19],[146,-7],[159,2],[130,18],[140,2],[130,-7]],true);}
    else if(['crystal','rune','eclipse','moon','sun'].includes(a.pattern)){stroke([[123,0],[144,-19],[164,0],[144,19]],true);ctx.beginPath();ctx.arc(144,0,8,0,Math.PI*2);ctx.stroke();if(a.pattern==='sun')stroke([[117,0],[122,0]]);}
    else {stroke([[130,-13],[146,-13],[146,-23],[162,-23],[162,13],[143,13],[143,23]],false);ctx.beginPath();ctx.arc(132,-13,3,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(143,23,3,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
   }ctx.restore();}
  if(P.darkField(s)){
   // Tint only the arena, not HUD or player input. Reveal luminous corruptive seams and drifting embers.
   ctx.fillStyle='#140820b0';ctx.fillRect(0,0,360,360);
   const fog=ctx.createRadialGradient(180,180,22,180,180,218);fog.addColorStop(0,'#35144a22');fog.addColorStop(.56,'#6b145536');fog.addColorStop(1,'#070311ee');ctx.fillStyle=fog;ctx.fillRect(0,0,360,360);
   ctx.save();ctx.translate(180,180);ctx.rotate(-s.time*.18);ctx.strokeStyle='#e472f6';ctx.shadowColor='#a536e9';ctx.shadowBlur=10;ctx.globalAlpha=.55;ctx.lineWidth=1.5;
   for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(62,0);ctx.lineTo(92,-9);ctx.lineTo(106,2);ctx.lineTo(132,-17);ctx.lineTo(149,0);ctx.stroke();ctx.beginPath();ctx.arc(0,0,138,-.18,.18);ctx.stroke();}
   ctx.restore();ctx.save();ctx.globalAlpha=.5;ctx.fillStyle='#f4b3ff';for(let i=0;i<24;i++){const a=i*2.399+s.time*.17,r=42+(i*37%123);circle(180+Math.cos(a)*r,180+Math.sin(a)*r,1.2+(i%3)*.45);ctx.fill();}ctx.restore();
  }
  // Always mark the physical ring-out boundary exactly.
  ctx.strokeStyle=s.arena.color;ctx.globalAlpha=.28;ctx.lineWidth=.8;ctx.setLineDash([3,4]);circle(180,180,s.arena.radius);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  if(s.state==='battle'){lastTrail+=dt;if(lastTrail>=.035){lastTrail=0;for(const t of [s.p,s.e]){const tr=trails[t.side];tr.push({x:t.x,y:t.y});if(tr.length>11)tr.shift();}}}
  else{trails.player=[];trails.rival=[];}
  ctx.save();if(shake>0){ctx.translate(Math.sin(shake*37)*shake,Math.cos(shake*28)*shake);shake=Math.max(0,shake-dt*13);}
  for(const w of waves){w.life-=dt;const a=1-w.life/w.max;ctx.strokeStyle=w.color;ctx.globalAlpha=clamp(w.life/w.max,0,1)*.7;ctx.lineWidth=2.5-a*1.7;circle(w.x,w.y,Math.max(1,w.range*a));ctx.stroke();}
  waves=waves.filter(w=>w.life>0);ctx.globalAlpha=1;
  for(const a of spirits)spirit(a,dt,s);spirits=spirits.filter(a=>a.life>0);
  top(s.p,s);top(s.e,s);
  for(const spark of sparks){spark.life-=dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;ctx.globalAlpha=clamp(spark.life/spark.max,0,1);ctx.fillStyle=spark.color;ctx.shadowColor=spark.color;ctx.shadowBlur=4;circle(spark.x,spark.y,spark.r);ctx.fill();}
  sparks=sparks.filter(p=>p.life>0);ctx.globalAlpha=1;ctx.shadowBlur=0;
  for(const f of floating){f.life-=dt;f.y-=22*dt;ctx.globalAlpha=clamp(f.life/.4,0,1);ctx.font='800 10px system-ui';ctx.textAlign='center';ctx.strokeStyle='#101525';ctx.lineWidth=2;ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);}floating=floating.filter(f=>f.life>0);ctx.globalAlpha=1;
  if(aim){const dx=aim.x-aim.sx,dy=aim.y-aim.sy,d=Math.hypot(dx,dy)||1,len=Math.min(100,d),x=dx/d,y=dy/d;ctx.strokeStyle='#d5faff';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(s.p.x,s.p.y);ctx.lineTo(s.p.x+x*len,s.p.y+y*len);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#c5f5ff';circle(s.p.x+x*len,s.p.y+y*len,3);ctx.fill();}
  if(targetAim){const {x,y}=targetAim;ctx.strokeStyle=targetAim.selected?'#fff0ab':'#b6c9d4';ctx.fillStyle=targetAim.selected?'#ffe3a52b':'#b6c9d411';ctx.lineWidth=1.4;ctx.setLineDash([4,3]);circle(x,y,46);ctx.fill();ctx.stroke();ctx.setLineDash([]);circle(x,y,9);ctx.stroke();ctx.beginPath();ctx.moveTo(x-15,y);ctx.lineTo(x+15,y);ctx.moveTo(x,y-15);ctx.lineTo(x,y+15);ctx.stroke();}
  ctx.restore();
  if(flash>0){flash=Math.max(0,flash-dt);ctx.fillStyle='rgba(255,239,176,'+(flash*.13)+')';ctx.fillRect(0,0,360,360);}
 }
 return {draw,consume,reset};
}
root.SpinVisuals={path,load,ready,create,partArt,boardScale};
})(globalThis);


