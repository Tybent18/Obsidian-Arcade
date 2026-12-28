(function(root,factory){const C=typeof module==='object'&&module.exports?require('./catalog.js'):root.SpinCatalog;const api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;else root.SpinPhysics=api;})(typeof globalThis==='object'?globalThis:this,C=>{
'use strict';
const CENTER=180, SIZE=360, clamp=C.clamp;
const unit=(x,y)=>{const d=Math.hypot(x,y);return d>1e-8?[x/d,y/d]:[1,0];};
const capSpeed=(t,max)=>{const v=Math.hypot(t.vx,t.vy);if(v>max){t.vx*=max/v;t.vy*=max/v;}};
function top(x,y,b,side){return {x,y,vx:0,vy:0,r:14,hp:100,lock:100,angle:0,b,side,guard:0,power:0,powerMult:1,leap:0,leapPower:0,ringOut:false,rimCD:0,dashCD:0,aero:0,functionTime:0,functionCD:0,weak:0,slow:0,exposed:0,lastAction:'',actionTime:0,spirit:0,spiritTime:0,spiritStat:C.strongest(b),recoverTime:0,recoverRatio:0,darkMeter:0,darkTime:0,darkPower:0,darkPowerTime:0};}
function make({player=C.build('attack'),rival=C.build('defense'),arena='nexus',mode='duel',stage=1}={}){
 const difficulty=clamp(stage,1,166),r={...rival};
 if(mode==='duel'||mode==='exhibition'){
  const introductory=clamp((5-difficulty)/4,0,1);
  r.atk*=(1-.18*introductory)*(1+Math.min(1.35,(difficulty-1)*.039));r.drain=Math.max(.75,r.drain*(.98+.17*introductory-Math.min(.30,(difficulty-1)*.006)));r.lock*=(1-.09*introductory)*(1+Math.min(.62,(difficulty-1)*.014));
  r.dash*=1+Math.min(.17,(difficulty-1)*.005);if(difficulty>80){r.atk*=1+(difficulty-80)*.002;r.lock*=1+(difficulty-80)*.0015;}
 }
 return {p:top(96,180,player,'player'),e:top(264,180,r,'rival'),mode,stage:difficulty,arena:C.arenas[arena]||C.arenas.nexus,state:'ready',result:null,reason:'',energy:0,burstCD:0,rawCD:0,darkUsed:false,aiMoves:{energy:0,burstCD:0,rawCD:0,darkUsed:false},aiThinkCD:1.7,hitCD:0,aiCD:1.7,time:0,lastHit:0,events:[],stats:{hits:0,peak:0,dashes:0,abilities:0,functions:0,damage:0}};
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
 p.vx=x*effectiveStats(p).dash;p.vy=y*effectiveStats(p).dash;p.hp-=cost;p.dashCD=p.b.dashCooldown;p.aero=wings?.85:0;
 s.stats.dashes++;emit(s,'dash',{x:p.x,y:p.y,color:p.b.color,message:'Dash −'+cost+' spin'});return true;
}
function active(t,id){return t.b.function===id&&t.functionTime>0;}
function actor(s,side='player'){return side==='rival'?s.e:s.p;}
function moveState(s,side='player'){return side==='rival'?s.aiMoves:s;}
const weakness=t=>t.weak>0?.82:1,slowFactor=t=>t.slow>0?.75:1;
const spiritFactor=(t,key)=>t.spiritTime>0&&t.spiritStat===key?(C.attributes[key].step<0?.75:1.25):1;
const isDark=t=>t.b.wheel==='dark';
const darkFactor=(t,key)=>isDark(t)&&key==='atk'?1+(t.darkTime>0?.25:0)+(t.darkPowerTime>0?t.darkPower:0):1;
const baseStat=(t,key)=>t.b[key]*spiritFactor(t,key)*darkFactor(t,key);
const incoming=t=>baseStat(t,'guard')*(t.guard>0?.36:1)*(t.exposed>0?1.2:1);
const lockFactor=t=>(t.guard>0?.42:1)*(active(t,'shield')?.28:1);
function effectiveStats(t){
 return {...t.b,mass:baseStat(t,'mass'),atk:baseStat(t,'atk')*weakness(t)*(t.power>0?t.powerMult:1)*(active(t,'horns')?1.45:1),
  dash:baseStat(t,'dash')*slowFactor(t)*(active(t,'wings')?1.16:1),guard:incoming(t),drain:baseStat(t,'drain')*(active(t,'gyro')?.4:1),lock:baseStat(t,'lock')/lockFactor(t)};
}
function debuff(s,target,key,duration,label){
 const entering=target[key]<=0;target[key]=Math.max(target[key],duration);
 if(entering)emit(s,'debuff',{side:target.side,key,message:(target.side==='player'?'Your top':'Rival')+' · '+label});
}
function functionPart(s,side='player'){const part=C.items.function[actor(s,side).b.function];return part?.cost?part:null;}
function canUseFunction(s,side='player'){
 const part=functionPart(s,side),p=actor(s,side);
 return s.state==='battle'&&(side!=='rival'||s.mode!=='training')&&p.leap<=0&&!!part&&p.functionCD<=0&&p.hp>part.cost;
}
function useFunction(s,side='player'){
 if(!canUseFunction(s,side))return false;
 const p=actor(s,side),part=functionPart(s,side),id=p.b.function;
 p.hp-=part.cost;p.functionTime=part.duration;p.functionCD=part.cooldown;p.lastAction='function';p.actionTime=1.5;if(side==='player')s.stats.functions++;
 if(id==='gyro'||id==='springs'){const braking=id==='springs'?.55:.72;p.vx*=braking;p.vy*=braking;}
 emit(s,'function',{id,side,x:p.x,y:p.y,color:part.color,message:(side==='rival'?'RIVAL · ':'')+'SPECIAL FUNCTION · '+part.name+' · −'+part.cost+' stamina'});
 return true;
}
const spiritDuration=8,darkDuration=8;
function canAwakenDark(s,side='player'){
 const t=actor(s,side);return s.state==='battle'&&isDark(t)&&t.hp>0&&t.leap<=0&&t.darkMeter>=100&&t.darkTime<=0&&(side!=='rival'||s.mode!=='training');
}
function awakenDark(s,side='player'){
 if(!canAwakenDark(s,side))return false;
 const t=actor(s,side);t.darkMeter=0;t.darkTime=darkDuration;
 emit(s,'darkAwaken',{side:t.side,x:t.x,y:t.y,color:'#e59aff',art:t.b.art,message:(t===s.p?'YOUR':'RIVAL')+' DARK AWAKENING · Abyssal field active!'});return true;
}
function gainDark(s,t,amount){
 if(!isDark(t)||s.state!=='battle'||t.darkTime>0||t.hp<=0||(t===s.e&&s.mode==='training'))return;
 t.darkMeter=clamp(t.darkMeter+amount*(t.b.spiritRate||1),0,100);
 if(t===s.e&&t.darkMeter>=100)awakenDark(s,'rival');
}
function darkField(s){return s.state==='battle'&&(s.p.darkTime>0||s.e.darkTime>0);}

function gainSpirit(s,t,amount){
 if(isDark(t)||s.state!=='battle'||t.spiritTime>0||t.hp<=0||(t===s.e&&s.mode==='training'))return;
 t.spirit=clamp(t.spirit+amount*(t.b.spiritRate||1),0,100);
 if(t.spirit>=100){t.spiritTime=spiritDuration;emit(s,'spirit',{side:t.side,x:t.x,y:t.y,color:'#eac0ff',art:t.b.art,stat:t.spiritStat,message:(t===s.p?'YOUR':'RIVAL')+' BLADER SPIRIT · '+C.attributes[t.spiritStat].name+' boosted!'});}
}
function modifyLock(t,amount){t.lock-=Math.max(0,amount*lockFactor(t)/Math.max(.4,baseStat(t,'lock')));}
function damage(s,target,amount,lock=0){const actual=Math.max(0,amount*incoming(target));target.hp-=actual;modifyLock(target,lock);
 if(actual>0){
  let recovered=0;
  if(target.recoverTime>0){const restored=Math.min(actual*target.recoverRatio,14,100-target.hp);recovered=restored;target.hp+=restored;emit(s,'recover',{side:target.side,x:target.x,y:target.y,color:'#80ffbe',amount:restored,message:(target===s.p?'Your':'Rival')+' Spin Recovery · +'+restored.toFixed(1)+' stamina'});}
  if(isDark(target)){
   // Absorb a bounded fraction of real hit damage, never dash cost or passive spin loss.
   const awakened=target.darkTime>0,refund=Math.max(0,Math.min(actual*(awakened?.30:.12),awakened?8:5,actual*.80-recovered,100-target.hp));
   target.hp+=refund;target.darkPower=Math.min(.15,target.darkPower+Math.min(.06,actual*.006));target.darkPowerTime=5;
   if(refund>0)emit(s,'absorb',{side:target.side,x:target.x,y:target.y,color:'#e69cff',amount:refund,message:(target===s.p?'Your':'Rival')+' Dark absorption · +'+refund.toFixed(1)+' spin · ATK +'+Math.round(target.darkPower*100)+'%'});
   gainDark(s,target,Math.min(24,actual*1.4+4));
  }else gainSpirit(s,target,Math.min(18,actual*.8+3));
  gainSpirit(s,target===s.p?s.e:s.p,Math.min(14,actual*.5+2));
 }
 return actual;}
function impulse(s,target,source,power){const [nx,ny]=unit(target.x-source.x,target.y-source.y);const shock=power/Math.sqrt(baseStat(target,'mass'))*(target.guard>0?.6:1)*(active(target,'springs')?.55:1);target.vx+=nx*shock;target.vy+=ny*shock;capSpeed(target,410);}
function radial(s,source,target,mult,range,kind){
 const distance=Math.hypot(target.x-source.x,target.y-source.y);
 if(distance<range){const falloff=clamp(1-distance/range,.12,1),dealt=damage(s,target,(10+18*falloff)*mult*weakness(source)*spiritFactor(source,'atk')*darkFactor(source,'atk'),12*mult*falloff);impulse(s,target,source,(92+100*falloff)*mult);if(source===s.p){s.stats.hits++;s.stats.damage+=dealt;s.stats.peak=Math.max(s.stats.peak,dealt);}emit(s,'impact',{x:target.x,y:target.y,color:source.b.color,damage:dealt,kind});if(kind==='pulse')debuff(s,target,'weak',2+mult*.6,'Attack −18%');if(kind==='descent')debuff(s,target,'exposed',2+mult*.6,'Defense reduced');}
 emit(s,'wave',{x:source.x,y:source.y,color:source.b.color,range,kind});
}
const tiers={
 burst:{mult:1,label:'BURST MOVE',cost:5,charge:30,cooldown:3},
 dark:{mult:1.75,label:'DARK MOVE',cost:12,charge:65,cooldown:0,maxHP:38},
 raw:{mult:2.8,label:'RAW MOVE',cost:20,charge:100,cooldown:10}
};
function abilityCost(s,category,side='player'){const t=tiers[category];return t?(actor(s,side).b[category]==='recover'?0:t.cost):Infinity;}
function canUse(s,category,side='player'){
 const t=tiers[category],p=actor(s,side),meter=moveState(s,side);
 if(s.state!=='battle'||(side==='rival'&&s.mode==='training')||p.leap>0||!t||p.hp<=abilityCost(s,category,side)||meter.energy<t.charge||(p.b[category]==='recover'&&p.recoverTime>0))return false;
 if(category==='burst')return meter.burstCD<=0;
 if(category==='raw')return meter.rawCD<=0;
 return isDark(p)&&!!p.b.dark&&!meter.darkUsed&&p.hp<=t.maxHP;
}
function applyStyle(s,source,target,style,m,category,aim){
 const [x,y]=unit(target.x-source.x,target.y-source.y);
 if(style==='ram'){source.vx=x*(240+65*m)*slowFactor(source)*spiritFactor(source,'dash');source.vy=y*(240+65*m)*slowFactor(source)*spiritFactor(source,'dash');source.power=.75+1.1*m;source.powerMult=1+.75*m;}
 else if(style==='charge'){source.vx=x*(265+80*m)*slowFactor(source)*spiritFactor(source,'dash');source.vy=y*(265+80*m)*slowFactor(source)*spiritFactor(source,'dash');source.power=.7+.9*m;source.powerMult=1+.65*m;source.aero=.6+m*.7;source.dashCD=0;}
 else if(style==='pulse'){radial(s,source,target,m,85+14*m,'pulse');}
 else if(style==='dive'){source.leap=.65;source.leapPower=m;source.leapFromX=source.x;source.leapFromY=source.y;source.leapToX=aim.x;source.leapToY=aim.y;source.vx=source.vy=0;}
 else if(style==='guard'){source.guard=Math.max(source.guard,2.4+2.1*m);source.lock=Math.min(100,source.lock+6*m);}
 else if(style==='recover'){source.recoverTime=category==='burst'?6:category==='dark'?9:12;source.recoverRatio=category==='burst'?.35:category==='dark'?.5:.7;}
 else if(style==='vortex'){const distance=Math.hypot(target.x-source.x,target.y-source.y);if(distance<165){target.vx-=x*(85+72*m);target.vy-=y*(85+72*m);radial(s,source,target,m*.72,75,'vortex');debuff(s,target,'slow',2+m*.6,'Dash speed −25%');}source.power=.9+1.2*m;source.powerMult=1+.4*m;}
 
 capSpeed(source,410);
}
function aimTarget(s,x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return null;const d=Math.hypot(x-CENTER,y-CENTER),r=s.arena.radius-5.01;return d>r?{x:CENTER+(x-CENTER)*r/d,y:CENTER+(y-CENTER)*r/d}:{x,y};}
function validTarget(s,aim){return !!aim&&Number.isFinite(aim.x)&&Number.isFinite(aim.y)&&Math.hypot(aim.x-CENTER,aim.y-CENTER)<=s.arena.radius-5;}
function ability(s,category,aim,side='player'){
 if(!canUse(s,category,side))return false;
 const p=actor(s,side),enemy=side==='rival'?s.p:s.e,meter=moveState(s,side),style=p.b[category],tier=tiers[category],m=tier.mult;
 if(style==='dive'&&!validTarget(s,aim))return false;
 const cost=abilityCost(s,category,side);p.hp-=cost;meter.energy-=tier.charge;
 if(category==='burst')meter.burstCD=tier.cooldown;
 if(category==='raw')meter.rawCD=tier.cooldown;
 if(category==='dark')meter.darkUsed=true;
 applyStyle(s,p,enemy,style,m,category,aim);
 p.lastAction=category;p.actionTime=1.5;
 if(side==='player')s.stats.abilities++;
 emit(s,'ability',{category,style,color:category==='dark'?'#c395ff':p.b.color,x:p.x,y:p.y,tx:style==='dive'?aim.x:enemy.x,ty:style==='dive'?aim.y:enemy.y,art:p.b.art,side:p.side,message:(side==='rival'?'RIVAL · ':'')+tier.label+' · '+C.styles[style].name+' · '+(cost?'−'+cost+' stamina':'hit recovery active')});
 return true;
}
// CPU uses the same costs, cooldowns, activation constraints and actual execution events.
function rivalThink(s){
 const e=s.e,p=s.p,d=Math.hypot(p.x-e.x,p.y-e.y),meter=s.aiMoves;
 if(s.mode==='training'||e.leap>0||e.hp<=0||p.hp<=0)return;
 const suitable=style=>style==='recover'?e.hp<85&&d<115:style==='guard'?d<110:style==='pulse'?d<95:style==='vortex'?d<150:d<180;
 const rawIntent=s.stage>=5&&e.hp>34&&(meter.energy>=55||s.stage>=12);
 for(const cat of ['dark','raw','burst']){
  if(cat==='raw'&&s.stage<5)continue;
  if(cat==='burst'&&rawIntent)continue;
  if(!canUse(s,cat,'rival')||!suitable(e.b[cat]))continue;
  const r=s.arena.radius-5,dx=p.x-CENTER,dy=p.y-CENTER,dist=Math.hypot(dx,dy),factor=Math.min(1,r/Math.max(1,dist));
  if(ability(s,cat,{x:CENTER+dx*factor,y:CENTER+dy*factor},'rival')){s.aiThinkCD=Math.max(2.2,4.8-s.stage*.09);return;}
 }
 if(s.stage>=5&&canUseFunction(s,'rival')&&e.hp>18&&((['horns','thorns','shield','springs'].includes(e.b.function)&&d<90)||(['wings','gyro'].includes(e.b.function)&&e.hp<75))){
  useFunction(s,'rival');s.aiThinkCD=2.5;return;
 }
 s.aiThinkCD=.55;
}
function collide(s){
 const {p,e}=s;if(p.leap>0||e.leap>0)return false;
 const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy),min=p.r+e.r;if(d>=min)return false;
 const [nx,ny]=unit(dx,dy),a=1/baseStat(p,'mass'),b=1/baseStat(e,'mass'),overlap=min-d;
 p.x-=nx*overlap*a/(a+b);p.y-=ny*overlap*a/(a+b);e.x+=nx*overlap*b/(a+b);e.y+=ny*overlap*b/(a+b);
 const speed=(p.vx-e.vx)*nx+(p.vy-e.vy)*ny;if(speed<=0)return false;
 const j=1.58*speed/(a+b);
 const recoilP=active(p,'springs')?.55:1,recoilE=active(e,'springs')?.55:1;
 p.vx-=j*a*nx*recoilP;p.vy-=j*a*ny*recoilP;e.vx+=j*b*nx*recoilE;e.vy+=j*b*ny*recoilE;
 if(s.hitCD>0||speed<20)return false;
 s.hitCD=.18;const base=clamp(2+speed*.033,2.6,14),height=p.b.height-e.b.height;
 const boost=t=>t.power>0?t.powerMult:1;
 const horn=t=>active(t,'horns')&&speed>80;
 const hit=(source,target,delta)=>base*baseStat(source,'atk')*weakness(source)*boost(source)*(horn(source)?1.45:1)/Math.sqrt(baseStat(target,'mass'))*(1+Math.max(0,delta)*.15);
 // Empowered contact adds directional shove proportional to move tier. Guard and springs still resist it.
 if(p.power>0||horn(p))impulse(s,e,p,Math.max(0,boost(p)-1)*38+(horn(p)?48:0));
 if(e.power>0||horn(e))impulse(s,p,e,Math.max(0,boost(e)-1)*38+(horn(e)?48:0));
 const hitP=hit(p,e,height),hitE=hit(e,p,-height),lockP=base*(.72+Math.abs(height)*.56)*Math.sqrt(boost(p)),lockE=base*(.72+Math.abs(height)*.56)*Math.sqrt(boost(e));
 let dealt=damage(s,e,hitP,lockP),received=damage(s,p,hitE,lockE);
 const initialDealt=dealt,initialReceived=received;
 if(active(p,'thorns'))dealt+=damage(s,e,initialReceived*.4,0);
 if(active(e,'thorns'))received+=damage(s,p,initialDealt*.4,0);
 if(horn(p))p.functionTime=0;if(horn(e))e.functionTime=0;
 p.power=e.power=0;p.powerMult=e.powerMult=1;s.energy=Math.min(100,s.energy+14);if(s.mode!=='training')s.aiMoves.energy=Math.min(100,s.aiMoves.energy+10);s.stats.hits++;s.stats.damage+=dealt;s.stats.peak=Math.max(s.stats.peak,dealt);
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
 const threshold=90*s.arena.edge*Math.sqrt(baseStat(t,'mass'))*(t.guard>0?1.22:1)*(active(t,'springs')?1.18:1);
 if(out>=threshold){t.ringOut=true;emit(s,'ringout',{x:t.x,y:t.y,color:t.b.color});return;}
 t.x=CENTER+nx*(s.arena.radius-.6);t.y=CENTER+ny*(s.arena.radius-.6);
 if(out>0){t.vx-=nx*out*1.46;t.vy-=ny*out*1.46;}
 if(out>12&&t.rimCD<=0){t.rimCD=.65;t.hp-=.6;emit(s,'rimSave',{x:t.x,y:t.y,color:t.b.color});}
}
function lossReason(s,t){return t.ringOut?'Ring out':t.lock<=0?'Burst finish':t.hp<=0?'Spin finish':null;}
function step(s,dt){
 if(s.state!=='battle')return;
 s.time+=dt;s.hitCD=Math.max(0,s.hitCD-dt);s.burstCD=Math.max(0,s.burstCD-dt);s.rawCD=Math.max(0,s.rawCD-dt);s.aiCD=Math.max(0,s.aiCD-dt);s.aiThinkCD=Math.max(0,s.aiThinkCD-dt);s.aiMoves.burstCD=Math.max(0,s.aiMoves.burstCD-dt);s.aiMoves.rawCD=Math.max(0,s.aiMoves.rawCD-dt);if(s.mode!=='training')s.aiMoves.energy=Math.min(100,s.aiMoves.energy+(3.8+Math.min(s.stage,20)*.11)*dt);
 s.energy=Math.min(100,s.energy+(s.mode==='training'?20:5.6)*dt);
 const {p,e}=s;const [nx,ny]=unit(p.x-e.x,p.y-e.y);
 if(s.mode!=='training'&&e.leap<=0){
  const drive=(70+Math.min(s.stage-1,32)*3.2)*slowFactor(e);
  e.vx+=(nx*drive-ny*(20+Math.min(s.stage,15)))*dt;e.vy+=(ny*drive+nx*(20+Math.min(s.stage,15)))*dt;
  if(s.aiThinkCD<=0)rivalThink(s);
  if(e.actionTime<=0&&e.leap<=0&&s.stage>=3&&s.aiCD<=0&&Math.hypot(p.x-e.x,p.y-e.y)>50&&e.hp>8){
    e.vx=nx*effectiveStats(e).dash*.82;e.vy=ny*effectiveStats(e).dash*.82;e.hp-=2.4;
    if(s.stage>=7){e.power=.75;e.powerMult=1.78;}
    s.aiCD=Math.max(1.4,3.4-s.stage*.035);emit(s,'enemyDash',{x:e.x,y:e.y,color:e.b.color});
  }
 }else{e.vx*=Math.exp(-2.1*dt);e.vy*=Math.exp(-2.1*dt);}
 for(const t of [p,e]){
  t.guard=Math.max(0,t.guard-dt);t.power=Math.max(0,t.power-dt);t.dashCD=Math.max(0,t.dashCD-dt);t.aero=Math.max(0,t.aero-dt);t.rimCD=Math.max(0,t.rimCD-dt);t.functionTime=Math.max(0,t.functionTime-dt);t.functionCD=Math.max(0,t.functionCD-dt);for(const key of ['weak','slow','exposed','actionTime','recoverTime'])t[key]=Math.max(0,t[key]-dt);
  if(isDark(t)){
   t.darkPowerTime=Math.max(0,t.darkPowerTime-dt);if(t.darkPowerTime===0)t.darkPower=0;
   if(t.darkTime>0)t.darkTime=Math.max(0,t.darkTime-dt);
   else gainDark(s,t,(s.mode==='training'?9:3)*dt);
  }else if(t.spiritTime>0){t.spiritTime=Math.max(0,t.spiritTime-dt);if(t.spiritTime===0)t.spirit=0;}else gainSpirit(s,t,(s.mode==='training'?9:3.5)*dt);
  if(t.leap<=0){
  const x=t.x-CENTER,y=t.y-CENTER,d=Math.hypot(x,y),force=.55*s.arena.pull*(1-.58*clamp((d-95)/56,0,1));
  t.vx-=x*force*dt;t.vy-=y*force*dt;
  const friction=Math.exp(-t.b.friction*s.arena.friction*(t.aero>0||active(t,'wings')?.64:1)*(active(t,'gyro')?1.65:1)*dt);t.vx*=friction;t.vy*=friction;capSpeed(t,410);t.x+=t.vx*dt;t.y+=t.vy*dt;
  }
  const sp=Math.hypot(t.vx,t.vy);t.hp-=baseStat(t,'drain')*(active(t,'gyro')?.4:1)*dt*(t===e&&s.mode==='training'?0:1);
  t.angle+=t.b.spin*dt*(5+clamp(t.hp,0,100)*.18);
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
return {CENTER,SIZE,tiers,moveState,effectiveStats,spiritDuration,darkDuration,gainSpirit,gainDark,canAwakenDark,awakenDark,darkField,abilityCost,make,start,dash,canUse,ability,canUseFunction,useFunction,collide,step,tick,consume,lossReason,aimTarget,validTarget};
});


