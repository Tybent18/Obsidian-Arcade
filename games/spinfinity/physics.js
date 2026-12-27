(function(root,factory){const C=typeof module==='object'&&module.exports?require('./catalog.js'):root.SpinCatalog;const api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;else root.SpinPhysics=api;})(typeof globalThis==='object'?globalThis:this,C=>{
'use strict';
const CENTER=180, SIZE=360, clamp=C.clamp;
const unit=(x,y)=>{const d=Math.hypot(x,y);return d>1e-8?[x/d,y/d]:[1,0];};
const capSpeed=(t,max)=>{const v=Math.hypot(t.vx,t.vy);if(v>max){t.vx*=max/v;t.vy*=max/v;}};
function top(x,y,b,side){return {x,y,vx:0,vy:0,r:14,hp:100,lock:100,angle:0,b,side,guard:0,power:0,powerMult:1,leap:0,leapPower:0,ringOut:false,rimCD:0,dashCD:0,aero:0,functionTime:0,functionCD:0};}
function make({player=C.build('attack'),rival=C.build('defense'),arena='nexus',mode='duel',stage=1}={}){
 const difficulty=clamp(stage,1,80),r={...rival};
 if(mode==='duel'||mode==='exhibition'){
  const introductory=clamp((5-difficulty)/4,0,1);
  r.atk*=(1-.18*introductory)*(1+Math.min(1.35,(difficulty-1)*.039));r.drain=Math.max(.75,r.drain*(.98+.17*introductory-Math.min(.30,(difficulty-1)*.006)));r.lock*=(1-.09*introductory)*(1+Math.min(.62,(difficulty-1)*.014));
  r.dash*=1+Math.min(.17,(difficulty-1)*.005);
 }
 return {p:top(96,180,player,'player'),e:top(264,180,r,'rival'),mode,stage:difficulty,arena:C.arenas[arena]||C.arenas.nexus,state:'ready',result:null,reason:'',energy:0,burstCD:0,rawCD:0,darkUsed:false,hitCD:0,aiCD:1.7,time:0,lastHit:0,events:[],stats:{hits:0,peak:0,dashes:0,abilities:0,functions:0,damage:0}};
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
 const wings=active(p,'wings'),[x,y]=unit(dx,dy),cost=wings?2:3;
 p.vx=x*p.b.dash*(wings?1.16:1);p.vy=y*p.b.dash*(wings?1.16:1);p.hp-=cost;p.dashCD=p.b.dashCooldown;p.aero=wings?.85:0;
 s.stats.dashes++;emit(s,'dash',{x:p.x,y:p.y,color:p.b.color,message:'Dash −'+cost+' spin'});return true;
}
function active(t,id){return t.b.function===id&&t.functionTime>0;}
function functionPart(s){const part=C.items.function[s.p.b.function];return part?.cost?part:null;}
function canUseFunction(s){
 const part=functionPart(s),p=s.p;
 return s.state==='battle'&&p.leap<=0&&!!part&&p.functionCD<=0&&p.hp>part.cost;
}
function useFunction(s){
 if(!canUseFunction(s))return false;
 const p=s.p,part=functionPart(s),id=p.b.function;
 p.hp-=part.cost;p.functionTime=part.duration;p.functionCD=part.cooldown;s.stats.functions++;
 if(id==='gyro'||id==='springs'){const braking=id==='springs'?.55:.72;p.vx*=braking;p.vy*=braking;}
 emit(s,'function',{id,x:p.x,y:p.y,color:part.color,message:'SPECIAL FUNCTION · '+part.name+' · −'+part.cost+' stamina'});
 return true;
}
function modifyLock(t,amount){const block=(t.guard>0?.42:1)*(active(t,'shield')?.28:1);t.lock-=Math.max(0,amount*block/Math.max(.4,t.b.lock));}
function damage(s,target,amount,lock=0){const actual=Math.max(0,amount*target.b.guard*(target.guard>0?.36:1));target.hp-=actual;modifyLock(target,lock);return actual;}
function impulse(s,target,source,power){const [nx,ny]=unit(target.x-source.x,target.y-source.y);const shock=power/Math.sqrt(target.b.mass)*(target.guard>0?.6:1)*(active(target,'springs')?.55:1);target.vx+=nx*shock;target.vy+=ny*shock;capSpeed(target,410);}
function radial(s,source,target,mult,range,kind){
 const distance=Math.hypot(target.x-source.x,target.y-source.y);
 if(distance<range){const falloff=clamp(1-distance/range,.12,1),dealt=damage(s,target,(10+18*falloff)*mult,12*mult*falloff);impulse(s,target,source,(92+100*falloff)*mult);if(source===s.p){s.stats.hits++;s.stats.damage+=dealt;s.stats.peak=Math.max(s.stats.peak,dealt);}emit(s,'impact',{x:target.x,y:target.y,color:source.b.color,damage:dealt,kind});}
 emit(s,'wave',{x:source.x,y:source.y,color:source.b.color,range,kind});
}
const tiers={
 burst:{mult:1,label:'BURST MOVE',cost:5,charge:30,cooldown:3},
 dark:{mult:1.75,label:'DARK MOVE',cost:12,charge:65,cooldown:0,maxHP:38},
 raw:{mult:2.8,label:'RAW MOVE',cost:20,charge:100,cooldown:10}
};
function canUse(s,category){
 const t=tiers[category],p=s.p;
 if(s.state!=='battle'||p.leap>0||!t||p.hp<=t.cost||s.energy<t.charge)return false;
 if(category==='burst')return s.burstCD<=0;
 if(category==='raw')return s.rawCD<=0;
 return p.b.type==='dark'&&!!p.b.dark&&!s.darkUsed&&p.hp<=t.maxHP;
}
function applyStyle(s,source,target,style,m,category,aim){
 const [x,y]=unit(target.x-source.x,target.y-source.y);
 if(style==='ram'){source.vx=x*(240+65*m);source.vy=y*(240+65*m);source.power=.75+1.1*m;source.powerMult=1+.75*m;}
 else if(style==='charge'){source.vx=x*(265+80*m);source.vy=y*(265+80*m);source.power=.7+.9*m;source.powerMult=1+.65*m;source.aero=.6+m*.7;source.dashCD=0;}
 else if(style==='pulse'){radial(s,source,target,m,85+14*m,'pulse');}
 else if(style==='dive'){source.leap=.65;source.leapPower=m;source.leapFromX=source.x;source.leapFromY=source.y;source.leapToX=aim.x;source.leapToY=aim.y;source.vx=source.vy=0;}
 else if(style==='guard'){source.guard=Math.max(source.guard,2.4+2.1*m);source.lock=Math.min(100,source.lock+6*m);}
 else if(style==='recover'){source.hp=Math.min(100,source.hp+19*m);source.lock=Math.min(100,source.lock+9*m);}
 else if(style==='vortex'){const distance=Math.hypot(target.x-source.x,target.y-source.y);if(distance<165){target.vx-=x*(85+72*m);target.vy-=y*(85+72*m);radial(s,source,target,m*.72,75,'vortex');}source.power=.9+1.2*m;source.powerMult=1+.4*m;}
 
 capSpeed(source,410);
}
function validTarget(s,aim){return !!aim&&Number.isFinite(aim.x)&&Number.isFinite(aim.y)&&Math.hypot(aim.x-CENTER,aim.y-CENTER)<=s.arena.radius-5;}
function ability(s,category,aim){
 if(!canUse(s,category))return false;
 const p=s.p,style=p.b[category],tier=tiers[category],m=tier.mult;
 if(style==='dive'&&!validTarget(s,aim))return false;
 p.hp-=tier.cost;s.energy-=tier.charge;
 if(category==='burst')s.burstCD=tier.cooldown;
 if(category==='raw')s.rawCD=tier.cooldown;
 if(category==='dark')s.darkUsed=true;
 applyStyle(s,p,s.e,style,m,category,aim);
 s.stats.abilities++;
 emit(s,'ability',{category,style,color:category==='dark'?'#c395ff':p.b.color,x:p.x,y:p.y,tx:style==='dive'?aim.x:s.e.x,ty:style==='dive'?aim.y:s.e.y,art:p.b.art,side:p.side,message:tier.label+' · '+C.styles[style].name+' · −'+tier.cost+' stamina'});
 return true;
}
function collide(s){
 const {p,e}=s;if(p.leap>0||e.leap>0)return false;
 const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy),min=p.r+e.r;if(d>=min)return false;
 const [nx,ny]=unit(dx,dy),a=1/p.b.mass,b=1/e.b.mass,overlap=min-d;
 p.x-=nx*overlap*a/(a+b);p.y-=ny*overlap*a/(a+b);e.x+=nx*overlap*b/(a+b);e.y+=ny*overlap*b/(a+b);
 const speed=(p.vx-e.vx)*nx+(p.vy-e.vy)*ny;if(speed<=0)return false;
 const j=1.58*speed/(a+b);
 const recoilP=active(p,'springs')?.55:1,recoilE=active(e,'springs')?.55:1;
 p.vx-=j*a*nx*recoilP;p.vy-=j*a*ny*recoilP;e.vx+=j*b*nx*recoilE;e.vy+=j*b*ny*recoilE;
 if(s.hitCD>0||speed<20)return false;
 s.hitCD=.18;const base=clamp(2+speed*.033,2.6,14),height=p.b.height-e.b.height;
 const boost=t=>t.power>0?t.powerMult:1;
 const horn=t=>active(t,'horns')&&speed>80;
 const hit=(source,target,delta)=>base*source.b.atk*boost(source)*(horn(source)?1.45:1)/Math.sqrt(target.b.mass)*(1+Math.max(0,delta)*.15);
 // Empowered contact adds directional shove proportional to move tier. Guard and springs still resist it.
 if(p.power>0||horn(p))impulse(s,e,p,Math.max(0,boost(p)-1)*38+(horn(p)?48:0));
 if(e.power>0||horn(e))impulse(s,p,e,Math.max(0,boost(e)-1)*38+(horn(e)?48:0));
 let dealt=damage(s,e,hit(p,e,height),base*(.72+Math.abs(height)*.56)*Math.sqrt(boost(p))),received=damage(s,p,hit(e,p,-height),base*(.72+Math.abs(height)*.56)*Math.sqrt(boost(e)));
 const initialDealt=dealt,initialReceived=received;
 if(active(p,'thorns'))dealt+=damage(s,e,initialReceived*.4,0);
 if(active(e,'thorns'))received+=damage(s,p,initialDealt*.4,0);
 if(horn(p))p.functionTime=0;if(horn(e))e.functionTime=0;
 p.power=e.power=0;p.powerMult=e.powerMult=1;s.energy=Math.min(100,s.energy+14);s.stats.hits++;s.stats.damage+=dealt;s.stats.peak=Math.max(s.stats.peak,dealt);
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
 const threshold=90*s.arena.edge*Math.sqrt(t.b.mass)*(t.guard>0?1.22:1)*(active(t,'springs')?1.18:1);
 if(out>=threshold){t.ringOut=true;emit(s,'ringout',{x:t.x,y:t.y,color:t.b.color});return;}
 t.x=CENTER+nx*(s.arena.radius-.6);t.y=CENTER+ny*(s.arena.radius-.6);
 if(out>0){t.vx-=nx*out*1.46;t.vy-=ny*out*1.46;}
 if(out>12&&t.rimCD<=0){t.rimCD=.65;t.hp-=.6;emit(s,'rimSave',{x:t.x,y:t.y,color:t.b.color});}
}
function lossReason(s,t){return t.ringOut?'Ring out':t.lock<=0?'Burst finish':t.hp<=0?'Spin finish':null;}
function step(s,dt){
 if(s.state!=='battle')return;
 s.time+=dt;s.hitCD=Math.max(0,s.hitCD-dt);s.burstCD=Math.max(0,s.burstCD-dt);s.rawCD=Math.max(0,s.rawCD-dt);s.aiCD=Math.max(0,s.aiCD-dt);
 s.energy=Math.min(100,s.energy+(s.mode==='training'?20:5.6)*dt);
 const {p,e}=s;const [nx,ny]=unit(p.x-e.x,p.y-e.y);
 if(s.mode!=='training'&&e.leap<=0){
  const drive=70+Math.min(s.stage-1,32)*3.2;
  e.vx+=(nx*drive-ny*(20+Math.min(s.stage,15)))*dt;e.vy+=(ny*drive+nx*(20+Math.min(s.stage,15)))*dt;
  if(s.stage>=3&&s.aiCD<=0&&Math.hypot(p.x-e.x,p.y-e.y)>50&&e.hp>8){
    e.vx=nx*e.b.dash*.82;e.vy=ny*e.b.dash*.82;e.hp-=2.4;
    if(s.stage>=7){e.power=.75;e.powerMult=1.78;}
    s.aiCD=Math.max(1.4,3.4-s.stage*.035);emit(s,'enemyDash',{x:e.x,y:e.y,color:e.b.color});
  }
 }else{e.vx*=Math.exp(-2.1*dt);e.vy*=Math.exp(-2.1*dt);}
 for(const t of [p,e]){
  t.guard=Math.max(0,t.guard-dt);t.power=Math.max(0,t.power-dt);t.dashCD=Math.max(0,t.dashCD-dt);t.aero=Math.max(0,t.aero-dt);t.rimCD=Math.max(0,t.rimCD-dt);t.functionTime=Math.max(0,t.functionTime-dt);t.functionCD=Math.max(0,t.functionCD-dt);
  if(t.leap<=0){
  const x=t.x-CENTER,y=t.y-CENTER,d=Math.hypot(x,y),force=.55*s.arena.pull*(1-.58*clamp((d-95)/56,0,1));
  t.vx-=x*force*dt;t.vy-=y*force*dt;
  const friction=Math.exp(-t.b.friction*s.arena.friction*(t.aero>0||active(t,'wings')?.64:1)*(active(t,'gyro')?1.65:1)*dt);t.vx*=friction;t.vy*=friction;capSpeed(t,410);t.x+=t.vx*dt;t.y+=t.vy*dt;
  }
  const sp=Math.hypot(t.vx,t.vy);t.hp-=t.b.drain*(active(t,'gyro')?.4:1)*dt*(t===e&&s.mode==='training'?0:1);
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
return {CENTER,SIZE,tiers,make,start,dash,canUse,ability,canUseFunction,useFunction,collide,step,tick,consume,lossReason,validTarget};
});
