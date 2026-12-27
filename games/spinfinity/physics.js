(function(root,factory){const C=typeof module==='object'&&module.exports?require('./catalog.js'):root.SpinCatalog;const api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;else root.SpinPhysics=api;})(typeof globalThis==='object'?globalThis:this,C=>{
'use strict';
const CENTER=180, SIZE=360, clamp=C.clamp;
const unit=(x,y)=>{const d=Math.hypot(x,y);return d>1e-8?[x/d,y/d]:[1,0];};
const capSpeed=(t,max)=>{const v=Math.hypot(t.vx,t.vy);if(v>max){t.vx*=max/v;t.vy*=max/v;}};
function top(x,y,b,side){return {x,y,vx:0,vy:0,r:14,hp:100,lock:100,angle:0,b,side,guard:0,power:0,leap:0,leapPower:0,ringOut:false,rimCD:0,dashCD:0,aero:0};}
function make({player=C.build('attack'),rival=C.build('defense'),arena='nexus',mode='duel',stage=1}={}){
 const difficulty=clamp(stage,1,80),r={...rival};
 if(mode==='duel'||mode==='exhibition'){
  const introductory=clamp((5-difficulty)/4,0,1);
  r.atk*=(1-.18*introductory)*(1+Math.min(1.35,(difficulty-1)*.039));r.drain=Math.max(.75,r.drain*(.98+.17*introductory-Math.min(.30,(difficulty-1)*.006)));r.lock*=(1-.09*introductory)*(1+Math.min(.62,(difficulty-1)*.014));
  r.dash*=1+Math.min(.17,(difficulty-1)*.005);
 }
 return {p:top(96,180,player,'player'),e:top(264,180,r,'rival'),mode,stage:difficulty,arena:C.arenas[arena]||C.arenas.nexus,state:'ready',result:null,reason:'',energy:0,rawCD:0,darkUsed:false,hitCD:0,aiCD:1.7,time:0,lastHit:0,events:[],stats:{hits:0,peak:0,dashes:0,abilities:0,damage:0}};
}
function emit(s,type,more={}){s.events.push({type,...more});if(s.events.length>100)s.events.splice(0,s.events.length-100);}
function start(s,dx=1,dy=-.15,strength=220){
 if(s.state!=='ready')return false;
 const [x,y]=unit(dx,dy);s.p.vx=x*clamp(strength,140,300);s.p.vy=y*clamp(strength,140,300);
 s.e.vx=s.mode==='training'?0:-172;s.e.vy=s.mode==='training'?0:(s.stage%2?57:-57);
 s.state='battle';s.energy=s.mode==='training'?100:0;emit(s,'launch',{message:s.mode==='training'?'Training live. Practice your moves.':'Battle live. Time your dashes and abilities.'});return true;
}
function dash(s,dx,dy){
 const p=s.p;if(s.state!=='battle'||p.dashCD>0||p.hp<=4||p.leap>0)return false;
 const [x,y]=unit(dx,dy),cost=p.b.function==='wings'?2:3;
 p.vx=x*p.b.dash;p.vy=y*p.b.dash;p.hp-=cost;p.dashCD=p.b.dashCooldown;p.aero=p.b.function==='wings'?.85:0;
 s.stats.dashes++;emit(s,'dash',{x:p.x,y:p.y,color:p.b.color,message:'Dash −'+cost+' spin'});return true;
}
function modifyLock(t,amount){const block=(t.guard>0?.42:1)*(t.b.function==='shield'?.73:1);t.lock-=Math.max(0,amount*block/Math.max(.4,t.b.lock));}
function damage(s,target,amount,lock=0){const actual=Math.max(0,amount*target.b.guard*(target.guard>0?.36:1));target.hp-=actual;modifyLock(target,lock);return actual;}
function impulse(s,target,source,power){const [nx,ny]=unit(target.x-source.x,target.y-source.y);const shock=power/Math.sqrt(target.b.mass)*(target.guard>0?.6:1);target.vx+=nx*shock;target.vy+=ny*shock;capSpeed(target,410);}
function radial(s,source,target,mult,range,kind){
 const distance=Math.hypot(target.x-source.x,target.y-source.y);
 if(distance<range){const falloff=clamp(1-distance/range,.12,1),dealt=damage(s,target,(10+18*falloff)*mult,12*mult*falloff);impulse(s,target,source,(92+100*falloff)*mult);if(source===s.p){s.stats.hits++;s.stats.damage+=dealt;s.stats.peak=Math.max(s.stats.peak,dealt);}emit(s,'impact',{x:target.x,y:target.y,color:source.b.color,damage:dealt,kind});}
 emit(s,'wave',{x:source.x,y:source.y,color:source.b.color,range,kind});
}
const tier={burst:{mult:1.2,label:'BURST MOVE'},raw:{mult:.72,label:'RAW MOVE'},dark:{mult:1.65,label:'DARK MOVE'}};
function canUse(s,category){
 if(s.state!=='battle'||s.p.leap>0||!tier[category])return false;
 if(category==='burst')return s.energy>=100;
 if(category==='raw')return s.rawCD<=0&&s.p.hp>12;
 return s.p.b.type==='dark'&&!!s.p.b.dark&&!s.darkUsed&&s.p.hp<=38&&s.p.hp>9&&s.energy>=65;
}
function applyStyle(s,source,target,style,m,category,aim){
 const [x,y]=unit(target.x-source.x,target.y-source.y);
 if(style==='ram'){source.vx=x*(240+65*m);source.vy=y*(240+65*m);source.power=.75+1.1*m;}
 else if(style==='charge'){source.vx=x*(265+80*m);source.vy=y*(265+80*m);source.power=.7+.9*m;source.aero=.6+m*.7;source.dashCD=0;}
 else if(style==='pulse'){radial(s,source,target,m,85+14*m,'pulse');}
 else if(style==='dive'){source.leap=.65;source.leapPower=m;source.leapFromX=source.x;source.leapFromY=source.y;source.leapToX=aim.x;source.leapToY=aim.y;source.vx=source.vy=0;}
 else if(style==='guard'){source.guard=Math.max(source.guard,2.4+2.1*m);source.lock=Math.min(100,source.lock+6*m);}
 else if(style==='recover'){source.hp=Math.min(100,source.hp+19*m);source.lock=Math.min(100,source.lock+9*m);}
 else if(style==='vortex'){const distance=Math.hypot(target.x-source.x,target.y-source.y);if(distance<165){target.vx-=x*(85+72*m);target.vy-=y*(85+72*m);radial(s,source,target,m*.72,75,'vortex');}source.power=.9+1.2*m;}
 if(category==='dark'){source.power=Math.max(source.power,1.5);source.guard=Math.max(source.guard,.65);}
 capSpeed(source,410);
}
function validTarget(s,aim){return !!aim&&Number.isFinite(aim.x)&&Number.isFinite(aim.y)&&Math.hypot(aim.x-CENTER,aim.y-CENTER)<=s.arena.radius-5;}
function ability(s,category,aim){
 if(!canUse(s,category))return false;
 const p=s.p,style=p.b[category],m=tier[category].mult;
 if(style==='dive'&&!validTarget(s,aim))return false;
 if(category==='burst')s.energy=0;
 if(category==='raw'){p.hp-=8;s.rawCD=8;}
 if(category==='dark'){p.hp-=7;s.energy-=65;s.darkUsed=true;}
 applyStyle(s,p,s.e,style,m,category,aim);
 s.stats.abilities++;
 emit(s,'ability',{category,style,color:category==='dark'?'#c395ff':p.b.color,x:p.x,y:p.y,tx:style==='dive'?aim.x:s.e.x,ty:style==='dive'?aim.y:s.e.y,art:p.b.art,side:p.side,message:tier[category].label+' · '+C.styles[style].name});
 return true;
}
function collide(s){
 const {p,e}=s;if(p.leap>0||e.leap>0)return false;
 const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy),min=p.r+e.r;if(d>=min)return false;
 const [nx,ny]=unit(dx,dy),a=1/p.b.mass,b=1/e.b.mass,overlap=min-d;
 p.x-=nx*overlap*a/(a+b);p.y-=ny*overlap*a/(a+b);e.x+=nx*overlap*b/(a+b);e.y+=ny*overlap*b/(a+b);
 const speed=(p.vx-e.vx)*nx+(p.vy-e.vy)*ny;if(speed<=0)return false;
 const damp=(p.b.function==='springs'?.87:1)*(e.b.function==='springs'?.87:1),j=1.58*speed/(a+b)*damp;
 p.vx-=j*a*nx;p.vy-=j*a*ny;e.vx+=j*b*nx;e.vy+=j*b*ny;
 if(s.hitCD>0||speed<20)return false;
 s.hitCD=.18;const base=clamp(2+speed*.033,2.6,14),height=p.b.height-e.b.height;
 const hit=(source,target,delta)=>base*source.b.atk*(source.power>0?1.78:1)*(source.b.function==='horns'&&speed>110?1.18:1)/Math.sqrt(target.b.mass)*(1+Math.max(0,delta)*.15);
 let dealt=damage(s,e,hit(p,e,height),base*(.72+Math.abs(height)*.56)),received=damage(s,p,hit(e,p,-height),base*(.72+Math.abs(height)*.56));
 if(p.b.function==='thorns')dealt+=damage(s,e,received*.16,0);
 if(e.b.function==='thorns')received+=damage(s,p,dealt*.16,0);
 p.power=e.power=0;s.energy=Math.min(100,s.energy+14);s.stats.hits++;s.stats.damage+=dealt;s.stats.peak=Math.max(s.stats.peak,dealt);
 emit(s,'clash',{x:(p.x+e.x)/2,y:(p.y+e.y)/2,color:'#ffe2a0',damage:dealt,received,message:'Clash · '+Math.round(dealt)+' dealt / '+Math.round(received)+' received'});return true;
}
function finish(s,result,reason){if(s.state!=='battle')return;s.state='end';s.result=result;s.reason=reason;emit(s,'finish',{result,reason,message:result.toUpperCase()+' · '+reason});}
// A shallow boundary catches grazing movement, while committed outward momentum
// crosses the rim. Heavy/guarded tops are harder to eject.
function checkRim(s,t){
 if(t.leap>0||t.ringOut)return;
 const dx=t.x-CENTER,dy=t.y-CENTER,d=Math.hypot(dx,dy);
 if(d<=s.arena.radius)return;
 const [nx,ny]=unit(dx,dy),out=t.vx*nx+t.vy*ny;
 const threshold=76*s.arena.edge*Math.sqrt(t.b.mass)*(t.guard>0?1.22:1);
 if(out>=threshold){t.ringOut=true;emit(s,'ringout',{x:t.x,y:t.y,color:t.b.color});return;}
 t.x=CENTER+nx*(s.arena.radius-.6);t.y=CENTER+ny*(s.arena.radius-.6);
 if(out>0){t.vx-=nx*out*1.46;t.vy-=ny*out*1.46;}
 if(out>12&&t.rimCD<=0){t.rimCD=.65;t.hp-=.6;emit(s,'rimSave',{x:t.x,y:t.y,color:t.b.color});}
}
function lossReason(s,t){return t.ringOut?'Ring out':t.lock<=0?'Burst finish':t.hp<=0?'Spin finish':null;}
function step(s,dt){
 if(s.state!=='battle')return;
 s.time+=dt;s.hitCD=Math.max(0,s.hitCD-dt);s.rawCD=Math.max(0,s.rawCD-dt);s.aiCD=Math.max(0,s.aiCD-dt);
 s.energy=Math.min(100,s.energy+(s.mode==='training'?20:5.6)*dt);
 const {p,e}=s;const [nx,ny]=unit(p.x-e.x,p.y-e.y);
 if(s.mode!=='training'&&e.leap<=0){
  const drive=70+Math.min(s.stage-1,32)*3.2;
  e.vx+=(nx*drive-ny*(20+Math.min(s.stage,15)))*dt;e.vy+=(ny*drive+nx*(20+Math.min(s.stage,15)))*dt;
  if(s.stage>=3&&s.aiCD<=0&&Math.hypot(p.x-e.x,p.y-e.y)>50&&e.hp>8){
    e.vx=nx*e.b.dash*.82;e.vy=ny*e.b.dash*.82;e.hp-=2.4;
    if(s.stage>=7)e.power=.75;
    s.aiCD=Math.max(1.4,3.4-s.stage*.035);emit(s,'enemyDash',{x:e.x,y:e.y,color:e.b.color});
  }
 }else{e.vx*=Math.exp(-2.1*dt);e.vy*=Math.exp(-2.1*dt);}
 for(const t of [p,e]){
  t.guard=Math.max(0,t.guard-dt);t.power=Math.max(0,t.power-dt);t.dashCD=Math.max(0,t.dashCD-dt);t.aero=Math.max(0,t.aero-dt);t.rimCD=Math.max(0,t.rimCD-dt);
  if(t.leap<=0){
  const x=t.x-CENTER,y=t.y-CENTER,d=Math.hypot(x,y),force=.55*s.arena.pull*(1-.58*clamp((d-95)/56,0,1));
  t.vx-=x*force*dt;t.vy-=y*force*dt;
  const friction=Math.exp(-t.b.friction*s.arena.friction*(t.aero>0?.64:1)*dt);t.vx*=friction;t.vy*=friction;capSpeed(t,410);t.x+=t.vx*dt;t.y+=t.vy*dt;
  }
  const sp=Math.hypot(t.vx,t.vy);t.hp-=t.b.drain*(t.b.function==='gyro'&&sp<60?.78:1)*dt*(t===e&&s.mode==='training'?0:1);
  t.angle+=(t===p?1:-1)*dt*(5+clamp(t.hp,0,100)*.18);
  if(t.leap>0){t.leap=Math.max(0,t.leap-dt);const f=1-t.leap/.65;const u=f*f*(3-2*f);t.x=t.leapFromX+(t.leapToX-t.leapFromX)*u;t.y=t.leapFromY+(t.leapToY-t.leapFromY)*u;if(t.leap===0){radial(s,t,t===p?e:p,t.leapPower,82+10*t.leapPower,'descent');t.leapPower=0;}}
 }
 collide(s);checkRim(s,p);checkRim(s,e);
 const lostP=lossReason(s,p),lostE=lossReason(s,e);
 if(lostP&&lostE)finish(s,'draw','Double finish');
 else if(lostE)finish(s,'win',lostE);
 else if(lostP)finish(s,'lose',lostP);
 else if(s.time>=90){const a=p.hp*.7+p.lock*.3,b=e.hp*.7+e.lock*.3;finish(s,Math.abs(a-b)<1?'draw':a>b?'win':'lose','Time limit');}
}
function tick(s,dt){let time=clamp(Number.isFinite(dt)?dt:0,0,.1);while(time>1e-8){const d=Math.min(time,1/120);step(s,d);time-=d;}}
function consume(s){const e=s.events;s.events=[];return e;}
return {CENTER,SIZE,make,start,dash,canUse,ability,collide,step,tick,consume,lossReason,validTarget};
});
