/* Canvas practice campus. Rewards remain exclusively in the catalog. */
(function(root){
'use strict';
const C=root.SpinCatalog,G=root.SpinGyms,V=root.SpinVisuals,$=id=>document.getElementById(id);
function create({getProfile,onReward,onExitMission,onContinueMission}){
 const board=$('gymBoard'),ctx=board.getContext('2d'),resolution=V.boardScale(board,720,1536),text=(id,v)=>{v=String(v);if($(id).textContent!==v)$(id).textContent=v;};
 let selected='atk',session=null,context=null,pointer=null,attempt=0;
 function face(){const p=getProfile(),core=p.core,face=p.loadouts[core].face;return {core,face,key:C.masteryKey(core,face),name:face==='native'?C.wheels[core].nativeName:C.items.face[face].name};}
 function overview(){
  const p=getProfile(),f=face(),total=Object.keys(C.gyms).reduce((n,k)=>n+C.masteryProgress(p,f.key,k),0);
  text('gymFace',f.name);text('gymMastery',total+'/70 mastery');$('gymFaceArt').src=f.face==='native'?V.path('top',f.core):V.partArt('face',f.face);
  $('gymTabs').replaceChildren(...Object.entries(C.gyms).map(([id,g])=>{const b=document.createElement('button'),small=document.createElement('small');b.type='button';b.style.setProperty('--gym-color',g.color);b.setAttribute('aria-pressed',String(id===selected));b.append(g.name);small.textContent=C.masteryProgress(p,f.key,id)+'/10';b.append(small);b.onclick=()=>{selected=id;overview();};return b;}));
  const g=C.gyms[selected];$('gymOverview').style.setProperty('--gym-color',g.color);text('gymName',g.name);text('gymDescription',g.skill+' Each new completion: '+g.bonus+'.');
  $('gymDrills').replaceChildren(...G.drills[selected].map(d=>{
   const b=document.createElement('button'),n=document.createElement('b'),details=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('small'),state=document.createElement('em'),cleared=C.gymCleared(p,f.key,selected,d.level),unlocked=C.gymUnlocked(p,f.key,selected,d.level);
   b.type='button';b.className='gym-drill';b.dataset.level=d.level;b.dataset.state=cleared?'cleared':unlocked?'available':'locked';b.disabled=!unlocked;n.textContent=d.level;title.textContent=d.title;desc.textContent=d.bonus;state.textContent=cleared?'✓ Replay':unlocked?'Train →':'Locked';details.append(title,desc);b.append(n,details,state);b.onclick=()=>open(selected,d.level);return b;
  }));
 }
 const actionLabel={atk:'Strike',mass:'Brace',drain:'Dash',dash:'Dash',guard:'Raise barrier',lock:'Launch',spirit:'Synchronize'};
 const guidance={atk:'Tap crystals or position the cursor and Strike. Every strike costs spin.',mass:'Steer back toward the inner circle and Brace immediately after knockback pulses. Counter the required number before time expires.',drain:'Collect the required energy orbs and survive until time expires. Avoid red friction fields.',dash:'Tap or steer through the numbered gates in order. Use Dash to beat the clock.',guard:'Raise the barrier just before each incoming projectile reaches the top.',lock:'Position the aim anchor. Watch the moving crosshair and launch when it covers the mark.',spirit:'Synchronize when the moving pulse enters the highlighted focus window.'};
 function open(gym,level,mission=null){
  if(!mission)selected=gym;context={...face(),gym,level,mission};reset();$('gymOverview').hidden=true;$('gymSession').hidden=false;document.body.dataset.gymSession='true';window.scrollTo({top:0,behavior:'auto'});board.focus({preventScroll:true});
 }
 function reset(){
  if(!context)return;session=G.create(context.gym,context.level,(context.mission?.stage||context.level*71)+Math.imul(++attempt,619));pointer=null;
  text('gymTitle',session.d.title);text('gymMission',context.mission?context.mission.name:context.gym==='spirit'&&context.core==='dark'?'DARK GYM':C.gyms[context.gym].name);
  text('gymObjective',guidance[context.gym]+' '+(context.mission?'First clear: +'+context.mission.credits+' credits and +'+context.mission.points+' points.':'First clear: '+session.d.bonus+'.'));
  text('gymAction',actionLabel[context.gym]);$('gymDirection').hidden=!['atk','mass','drain','dash','lock'].includes(context.gym);$('gymResult').hidden=true;$('gymResultActions').hidden=true;$('gymContinue').hidden=true;$('gymRetry').hidden=true;$('gymStart').hidden=false;$('gymAction').hidden=true;hud();draw();
 }
 function show(){leave();overview();}
 function leave(){delete document.body.dataset.gymSession;session=null;context=null;pointer=null;$('gymSession').hidden=true;$('gymOverview').hidden=false;}
 function startMission(stage){const p=getProfile(),m=C.missionFor(stage);if(m&&C.missionUnlocked(p,stage))open(m.gym,m.level,m);}
 function hud(){if(!session)return;const s=session,d=s.d;
  text('gymScore',s.score+' / '+d.goal);text('gymTime',Math.max(0,d.time-s.elapsed).toFixed(1)+'s');text('gymSpinLabel',['mass','guard'].includes(d.gym)?'Integrity':'Spin');text('gymSpin',Math.max(0,Math.ceil(['mass','guard'].includes(d.gym)?s.integrity:s.spin))+'%');text('gymFeedback',s.feedback);$('gymAction').disabled=s.status!=='active'||s.cooldown>0;
 }
 function nextDrill(){
  if(!context||context.mission)return null;
  const p=getProfile(),{key,gym,level}=context;
  if(level<10&&C.gymUnlocked(p,key,gym,level+1))return {gym,level:level+1};
  // At a gym boundary, find the next unfinished gym, wrapping once if needed.
  const order=Object.keys(C.gyms),i=order.indexOf(gym);
  for(let offset=1;offset<order.length;offset++){
   const id=order[(i+offset)%order.length],next=C.masteryProgress(p,key,id)+1;
   if(next<=10&&C.gymUnlocked(p,key,id,next))return {gym:id,level:next};
  }
  return null;
 }
 function exitDrill(){const mission=context?.mission;leave();if(mission)onExitMission();else overview();}
 function continueDrill(){
  if(session?.status!=='passed'||!context)return;
  if(context.mission){leave();onContinueMission();return;}
  const next=nextDrill();if(next)open(next.gym,next.level);
 }
 function reward(){
  const s=session,p=getProfile(),c=context;if(!s||!c||s.reported)return;s.reported=true;
  let msg;if(s.status==='passed'){let awarded=c.mission?C.completeMission(p,c.mission.stage):C.completeGym(p,c.core,c.face,c.gym,c.level);
   msg=awarded?(c.mission?'Bonus trial cleared! +'+c.mission.credits+' credits · +'+c.mission.points+' tuning points.':'Drill cleared! Permanent '+s.d.bonus+' for '+c.name+'.'):'Drill cleared again! Mastery / rewards already earned.';
   if(awarded)onReward();overview();
  }else msg='Drill failed. '+s.feedback;
  const passed=s.status==='passed',next=passed?nextDrill():null,canContinue=passed&&!!(c.mission||next);
  if(passed&&!c.mission&&!next)msg+=' All 70 drills mastered for this faceplate!';
  $('gymResult').dataset.status=s.status;text('gymResult',msg);$('gymResult').hidden=false;$('gymAction').hidden=true;$('gymDirection').hidden=true;
  $('gymResultActions').hidden=false;$('gymContinue').hidden=!canContinue;
  if(canContinue)text('gymContinue',c.mission?'Continue journey →':next.gym===c.gym?'Next drill → '+G.drill(next.gym,next.level).title:'Next gym → '+C.gyms[next.gym].name);
  text('gymRetry',passed?'Replay drill':'Retry drill');$('gymRetry').hidden=false;
  text('gymResultExit',c.mission?'Exit to Journey':'Exit to gyms');
  $(canContinue?'gymContinue':'gymRetry').focus();
 }
 function ring(x,y,r,stroke,fill,w=1.5){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke();}}
 function line(a,b,color,w=2){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
 function label(v,x,y,color='#e9f8ff',size=11){ctx.textAlign='center';ctx.font='700 '+size+'px system-ui';ctx.fillStyle=color;ctx.fillText(v,x,y);}
 function draw(){if(!session||!ctx)return;const s=session,d=s.d,color=d.color;
  const scale=resolution();ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,360,360);ctx.fillStyle='#0a1726';ctx.fillRect(0,0,360,360);
  const bg=V.load('arena',({atk:'foundry',mass:'nexus',drain:'glacier',dash:'nexus',guard:'foundry',lock:'glacier',spirit:'astral'})[d.gym]);if(V.ready(bg)){ctx.globalAlpha=.48;ctx.drawImage(bg,0,0,360,360);ctx.globalAlpha=1;}
  const g=ctx.createRadialGradient(180,180,10,180,180,180);g.addColorStop(0,'#101c2d30');g.addColorStop(.76,'#07122255');g.addColorStop(1,color+'78');ring(180,180,165,color,g,2);ring(180,180,138,color+'77',null);ring(180,180,96,color+'44',null);
  if(d.gym==='mass'){ring(180,180,94,'#87edc0','#79e9b21a',1.6);if(s.pulse>0)ring(180,180,145*(1-s.pulse/.4),color+'cc',null,4);}
  if(d.gym==='dash'){for(let i=s.score;i<s.gates.length;i++){const o=s.gates[i],on=i===s.score;ring(o.x,o.y,on?22:14,on?'#fff6ae':'#ffffff44',on?color+'4c':'#121c2a77',on?3:1);label(i+1,o.x,o.y+4,on?'#fff7ce':'#b9c5d6');}const target=s.gates[s.score];if(target)line(s.p,target,color+'6e',1.5);const pace=Math.min(s.gates.length-.001,s.elapsed/d.time*s.gates.length),index=Math.floor(pace),f=pace-index,a=index?s.gates[index-1]:{x:180,y:180},z=s.gates[index];const ghost={x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f};ctx.save();ctx.translate(ghost.x,ghost.y);ctx.rotate(-s.elapsed*12);const rival=V.load('top','speed');ctx.globalAlpha=.76;if(V.ready(rival))ctx.drawImage(rival,-14,-14,28,28);else ring(0,0,9,'#efb8ff','#e9a6ff44');ctx.restore();label('RIVAL',ghost.x,ghost.y-17,'#f2ccff',8);}
  for(const h of s.hazards){ring(h.x,h.y,h.r,'#ff778b','#b33c5055',2);label('!',h.x,h.y+4,'#ffc2cb',14);}
  for(const o of s.objects){if(d.gym==='atk'){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(s.elapsed*.85+o.phase);ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,r=o.r,x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fillStyle=color+'77';ctx.strokeStyle='#ffe4bf';ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fill();ctx.stroke();ctx.restore();label(o.hp,o.x,o.y+4,'#fff');}else if(d.gym==='drain'){ring(o.x,o.y,8,'#b7ffd4','#5fff9266',2);ring(o.x,o.y,3,null,'#e8ffec');}else{ring(o.x,o.y,o.r,'#a8f7ff','#63dafa44',2);ring(o.x,o.y,4,'#fff',null);}}
  if(s.projectile){const p=s.projectile,a=p.angle,r=145*(1-p.age/p.duration)+12;const o={x:180+Math.cos(a)*r,y:180+Math.sin(a)*r};line({x:180,y:180},o,'#ff9e8355',2);ring(o.x,o.y,8,'#ffdfbe','#ff613d',3);ring(180,180,33,'#ffdb9a',null);if(s.barrier>0)ring(180,180,33,'#a4f8ff','#6feeff33',4);}
  if(d.gym==='lock'||d.gym==='atk'){const r=d.gym==='lock'?G.reticle(s):s.cursor;ring(s.cursor.x,s.cursor.y,4,'#f8e5b877',null);ring(r.x,r.y,10,'#fff6a5',null,2);line({x:r.x-15,y:r.y},{x:r.x+15,y:r.y},'#fff6a5',1);line({x:r.x,y:r.y-15},{x:r.x,y:r.y+15},'#fff6a5',1);}
  if(d.gym==='spirit'){const f=G.focusPhase(s),x=42,y=260,w=276;const portrait=V.load('pilot',C.pilots[getProfile().pilot].art);if(V.ready(portrait)){ctx.save();ctx.beginPath();ctx.arc(180,143,77,0,Math.PI*2);ctx.clip();ctx.drawImage(portrait,103,66,154,154);ctx.restore();}ring(180,143,80,color,null,3);ctx.fillStyle='#091321';ctx.fillRect(x,y,w,18);ctx.fillStyle=color+'99';ctx.fillRect(x+w*(.5-f.window),y,w*f.window*2,18);ctx.fillStyle='#fff';ctx.fillRect(x+w*f.phase-2,y-4,4,26);label('FOCUS WINDOW',180,y-11,color,12);label(s.score+' / '+d.goal+' PULSES',180,309,'#f1ddff',13);}
  else{ctx.save();ctx.translate(s.p.x,s.p.y);ctx.rotate(s.elapsed*12*(context.core==='dark'?-1:1));const img=V.load('top',context.core);ctx.shadowColor=color;ctx.shadowBlur=8;if(V.ready(img))ctx.drawImage(img,-19,-19,38,38);else ring(0,0,15,color,'#243344',3);ctx.restore();}
  if(s.shot)line(s.shot.from,s.shot.to,color,4);
  if(s.status==='ready'){ctx.fillStyle='#071321a0';ctx.fillRect(0,0,360,360);label(d.title,180,177,'#fff',21);label('Start to begin the drill',180,200,color,12);}
 }
 function frame(dt){if(!session)return;if(session.status==='active')G.tick(session,dt);hud();draw();if(['passed','failed'].includes(session.status))reward();}
 function action(){if(session){G.action(session);hud();}}
 $('gymStart').onclick=()=>{if(G.begin(session)){$('gymStart').hidden=true;$('gymAction').hidden=false;board.focus({preventScroll:true});hud();}};
 $('gymAction').onclick=action;$('gymRetry').onclick=()=>{reset();$('gymStart').focus();};$('gymExit').onclick=$('gymResultExit').onclick=exitDrill;$('gymContinue').onclick=continueDrill;
 function pos(e){const r=board.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.height];}
 board.addEventListener('pointerdown',e=>{if(!session||e.button!==0)return;pointer=e.pointerId;board.setPointerCapture(pointer);G.point(session,...pos(e));});
 board.addEventListener('pointermove',e=>{if(session&&pointer===e.pointerId&&session.d.gym!=='atk')G.point(session,...pos(e));});
 board.addEventListener('pointerup',()=>{pointer=null;});board.addEventListener('pointercancel',()=>{pointer=null;});
 for(const b of document.querySelectorAll('[data-gym-dir]'))b.onclick=()=>G.direction(session,...b.dataset.gymDir.split(',').map(Number));
 board.addEventListener('keydown',e=>{const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(dir){e.preventDefault();G.direction(session,...dir);}else if(e.key===' '||e.key==='Enter'){e.preventDefault();action();}});
 return {show,leave,startMission,frame};
}
root.SpinGymUI={create};
})(globalThis);
