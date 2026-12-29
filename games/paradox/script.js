function init(){
'use strict';
const $=id=>document.getElementById(id),R=globalThis.ParadoxRules,C=globalThis.ParadoxCatalog,P=globalThis.ParadoxProgress;
const {arrows,words,directional}=R,board=$('board'),main=$('paradox');
const shared=globalThis.ObsidianStorage,localKey='paradox-progress-v3';
function readProgress(){
 let saved=null,legacy={};
 if(shared){saved=shared.read(shared.keys.paradoxProgressV3,null);legacy=shared.read(shared.keys.paradoxMedals,{});}
 else try{saved=JSON.parse(localStorage.getItem(localKey));legacy=JSON.parse(localStorage.getItem('paradox-medals-v2'))||{};}catch{}
 return P.valid(saved)?saved:P.fresh(legacy);
}
let progress=readProgress(),level=progress.lastLevel,mode='campaign',L,state,history=[],rewinds=0,hints=0,assists=0,locked=false,token=0,pointer=null,par=0,challengeSeed='',dailyDate='',dailyIds=[],dailySlot=0,puzzle,boss=null,armed={anchor:false,ward:false},cells=[],player,step=0;
const medalNames=['','Bronze','Silver','Gold'];
function save(){if(shared){shared.write(shared.keys.paradoxProgressV3,progress);return;}try{localStorage.setItem(localKey,JSON.stringify(progress));}catch{}}
function key(){return mode==='campaign'?'campaign:'+level:mode==='daily'?'daily:'+dailyDate+':'+dailyIds[dailySlot]:'seeded:'+challengeSeed;}
function say(text){$('status').textContent=text;}
function buildBoard(){
 board.style.gridTemplateColumns='repeat('+L.w+',minmax(0,1fr))';board.dataset.layout=L.a;board.dataset.width=String(L.w);board.dataset.height=String(L.h);
 const frag=document.createDocumentFragment();cells=[];
 for(let i=0;i<L.a.length;i++){const el=document.createElement('div');el.className='cell';el.setAttribute('role','gridcell');const tile=document.createElement('span');tile.className='tile';el.appendChild(tile);frag.appendChild(el);cells.push({el,tile,signature:''});}
 player=document.createElement('div');player.className='player';player.setAttribute('aria-hidden','true');
 for(const cls of ['head','torso','arm left-arm','arm right-arm','leg left-leg','leg right-leg','scarf']){const part=document.createElement('i');part.className=cls;player.appendChild(part);}
 board.replaceChildren(frag);
}
function applyTheme(t){main.dataset.theme=String(t.index);main.dataset.family=String(t.family);document.body.style.setProperty('--hue',t.hue);document.body.style.setProperty('--accent',t.accent);$('themeName').textContent=t.name;}
function load(n=level){
 token++;locked=false;pointer=null;
 if(mode==='campaign'){level=Math.max(0,Math.min(C.COUNT-1,n));puzzle=C.level(level);progress.lastLevel=level;save();}
 else if(mode==='daily'){dailySlot=Math.max(0,Math.min(2,n));puzzle=C.daily(dailyIds[dailySlot]);$('dailySelect').value=String(dailySlot);}
 else puzzle=C.seededReality(challengeSeed);
 L=R.parse(puzzle.rows);state={...R.start(L),d:-1,moves:0,result:'stop'};history=[];rewinds=0;hints=0;assists=0;par=puzzle.par;armed={anchor:false,ward:false};step=0;
 boss=mode==='campaign'?P.sentinel(level+1,L.sh.length):null;
 $('select').value=String(level);$('name').textContent=puzzle.name;applyTheme(puzzle.theme);buildBoard();
 say((boss?'Rift Sentinel encounter. ': '')+puzzle.intro);render();
}
function visuals(i){
 const c=L.a[i];let cls='',symbol='',label='Space';
 if(c==='#'){cls='wall';label='Wall';}
 else if(c==='*'&&!(state.m&(1<<L.sh.indexOf(i)))){cls='shard';symbol='✦';label='Shard';}
 else if(c==='E'){cls='exit'+(state.m===L.all?' open':'');symbol='◎';label=state.m===L.all?'Open exit':'Locked exit';}
 else if(c==='X'){cls='hazard';symbol='×';label='Hazard';}
 else if(c==='A'||c==='B'){cls='portal'+c;symbol='◉';label='Portal '+c;}
 else if(c==='S'){cls='switch';symbol='⊙';label='Switch';}
 else if(c==='G'||c==='T'){const open=c==='G'?state.g:!state.g;cls='gate'+(c==='T'?' inverse':'')+(open?' open':'');symbol=open?'⋮':c==='T'?'▧':'▥';label=(open?'Open ':'Closed ')+(c==='T'?'inverse gate':'gate');}
 else if(c==='O'){cls='anchor';symbol='○';label='Gravity anchor';}
 else if(Object.hasOwn(directional,c)){cls='membrane';symbol=arrows[directional[c]];label='One-way '+words[directional[c]];}
 else if(c==='K'&&!state.k){cls='moon-key';symbol='⚿';label='Moon key';}
 else if(c==='D'){cls='door'+(state.k?' open':'');symbol=state.k?'⋮':'▣';label=state.k?'Open keyed door':'Sealed keyed door';}
 else if(c==='C'){const collapsed=state.b&(1<<L.crumb.indexOf(i));cls='crumb'+(collapsed?' collapsed':'');symbol=collapsed?'╳':'▧';label=collapsed?'Collapsed bridge':'Cracked bridge';}
 else if(c==='V'){cls='rotor';symbol='↻';label='Clockwise gravity rotor';}
 return {cls,symbol,label};
}
function renderBoard(){
 board.className=state.result==='win'?'won':state.result==='dead'||state.result==='loop'?'dead':'';
 for(let i=0;i<cells.length;i++){const v=visuals(i),c=cells[i],label=(state.i===i?'Player, ':'')+v.label,sig=v.cls+'|'+v.symbol+'|'+label;if(sig!==c.signature){c.signature=sig;c.el.className='cell'+(v.cls?' '+v.cls:'');c.tile.textContent=v.symbol;c.el.setAttribute('aria-label',label);}}
 if(player.parentNode!==cells[state.i].el)cells[state.i].el.appendChild(player);
 player.dataset.step=String(step%2);player.dataset.facing=String(state.d);player.classList.toggle('walking',locked);
}
function render(){
 renderBoard();
 $('level').textContent=mode==='campaign'?(level+1)+'/1000':mode==='daily'?(dailySlot+1)+'/3':'SEED';
 $('credits').textContent=String(progress.credits);$('shards').textContent=L.sh.filter((_,i)=>state.m&(1<<i)).length+'/'+L.sh.length;$('moves').textContent=state.moves;$('rewinds').textContent=rewinds;
 $('gravity').textContent=state.d<0?'—':arrows[state.d]+' '+words[state.d];$('keyState').textContent=L.a.includes('K')?(state.k?'✓':'—'):'—';
 const k=key(),remain=P.hintsLeft(progress,k),r=progress.medals[k];
 $('hintsLeft').textContent=String(remain);$('hint').textContent=remain?'✧ Hint ('+remain+')':progress.inventory.compass?'✧ Compass hint':'✧ No hints';
 $('progress').textContent=mode==='campaign'?Object.keys(progress.medals).filter(x=>x.startsWith('campaign:')).length+'/1000 realities restored':mode==='daily'?'Daily '+dailyIds.filter(id=>progress.medals['daily:'+dailyDate+':'+id]).length+'/3 restored':'Seed: '+challengeSeed;
 $('levelMeta').textContent='Optimal shifts: '+par+' · '+(r?'Best: '+medalNames[r.medal]+' ('+r.moves+' shifts)':'No medal yet');
 $('bossPanel').hidden=!boss;if(boss){$('bossHealth').textContent=boss.hp+'/'+boss.max;$('bossBar').style.width=(boss.hp/boss.max*100)+'%';$('bossNext').textContent=boss.hp?(boss.stun?'Stunned for '+boss.stun+' shift(s)':'Attacks in '+(boss.period-boss.clock)+' shift(s)')+' · Hits: '+boss.hits+' · Stolen: '+boss.stolen:'Defeated · Clear the reality for the bonus!';$('bossPanel').classList.toggle('defeated',boss.hp===0);}
 document.querySelectorAll('button[data-dir]').forEach(b=>b.disabled=locked||state.result!=='stop');
 $('undo').disabled=locked||!history.length;$('hint').disabled=locked||state.result!=='stop'||(!remain&&!progress.inventory.compass);
 $('next').hidden=state.result!=='win'||locked||mode==='seeded'||mode==='daily'&&dailySlot===2||mode==='campaign'&&level===C.COUNT-1;
 $('next').textContent=mode==='daily'?'NEXT DAILY →':'NEXT REALITY →';
 for(const b of document.querySelectorAll('[data-power]')){const id=b.dataset.power,busy=id==='anchor'||id==='ward'?armed[id]:false;b.disabled=locked||state.result!=='stop'||busy||!progress.inventory[id]||id==='pulse'&&(!boss||!boss.hp);if(id==='anchor'||id==='ward')b.setAttribute('aria-pressed',String(busy));$('qty'+id[0].toUpperCase()+id.slice(1)).textContent=busy?'ARMED':'×'+progress.inventory[id];}
 for(const b of document.querySelectorAll('[data-buy]'))b.disabled=progress.credits<P.costs[b.dataset.buy]||progress.inventory[b.dataset.buy]>=99;
}
function doHint(forceCompass=false){
 if(locked||state.result!=='stop')return;
 const plan=R.assistedHint(L,state,armed);if(!plan){say('No route without assistance. Rewind, reset, or try an Anchor or Ward.');return;}
 const used=forceCompass?(P.use(progress,'compass')?'compass':null):P.useHint(progress,key());
 if(!used){say('No free hints or Compasses remaining for this reality.');return;}
 hints++;save();render();say('Hint: shift gravity '+arrows[plan[0]]+' '+words[plan[0]]+' ('+plan.length+' optimal shifts remain).');
}
function activate(id){
 if(locked||state.result!=='stop')return;
 if(id==='compass'){doHint(true);return;}
 if(id==='pulse'&&(!boss||!boss.hp)||((id==='anchor'||id==='ward')&&armed[id])||!P.use(progress,id))return;
 assists++;if(id==='pulse'){P.pulse(boss);say(boss.hp?'Pulse hits and stuns the Sentinel for two shifts.':'Sentinel defeated! Clear the reality for your bonus.');}else{armed[id]=true;say(id==='ward'?'Ward armed: protects against the next hazard or Sentinel attack.':'Anchor armed: your next successful shift stops after one step.');}
 save();render();
}
async function shift(d){
 if(locked||state.result!=='stop')return;
 const t=R.slide(L,state,d,true,armed);
 if(!t.steps){say('Gravity '+words[d]+' is blocked. Try another direction.');return;}
 history.push({...state});if(armed.anchor)armed.anchor=false;locked=true;const run=++token;
 state={...state,d,moves:state.moves+1};render();
 const stride=Math.max(1,Math.ceil(t.path.length/18));
 for(let i=0;i<t.path.length;i+=stride){await new Promise(r=>setTimeout(r,42));if(run!==token)return;state={...state,...t.path[Math.min(i+stride-1,t.path.length-1)]};step++;renderBoard();}
 state={...state,i:t.i,m:t.m,g:t.g,k:t.k,b:t.b,d:t.d,result:t.result};locked=false;
 if(t.wardUsed)armed.ward=false;
 const hit=P.encounterTurn(boss,state.m,armed.ward,progress);if(hit.wardUsed)armed.ward=false;
 let msg=t.wardUsed?'Ward absorbed the hazard. ':'';
 if(t.result==='win'){
  const medal=P.medal(state.moves,par,hints,rewinds,assists),earned=P.reward(progress,key(),medal,state.moves,{mode,n:level+1,boss});
  msg+=(mode==='campaign'&&level===C.COUNT-1?'FINAL REALITY RESTORED!':'REALITY RESTORED!')+' · '+medalNames[medal]+' medal';
  if(earned.crystals)msg+=' · +'+earned.crystals+' crystals';if(earned.power)msg+=' · +1 '+earned.power;if(earned.bonus)msg+=' · Sentinel bonus '+earned.bonus+' included';
 }else if(t.result==='dead')msg+='Reality fractured! Rewind or reset.';else if(t.result==='loop')msg+='Gravity loop! Rewind or reset.';else if(state.m===L.all)msg+='All shards secured. Reach the exit!';else msg+='Gravity shifted '+words[state.d]+'. Collect the remaining shards.';
 say(msg+hit.message);save();render();
}
function undo(){if(locked||!history.length)return;state=history.pop();rewinds++;say('Time reversed. Spent power-ups and Sentinel damage are not refunded.');render();}
function changeMode(){
 mode=['campaign','daily','seeded'].includes($('mode').value)?$('mode').value:'campaign';
 $('seedPanel').hidden=mode!=='seeded';$('dailyPanel').hidden=mode!=='daily';$('selectLabel').hidden=mode!=='campaign';
 if(mode==='daily'){dailyDate=C.dayKey();dailyIds=C.schedule(dailyDate);$('dailyDate').textContent=dailyDate+' · 3 of 51 rotating puzzles';$('dailySelect').replaceChildren(...dailyIds.map((id,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Challenge '+(i+1)+' · Reality '+(id+1);return o;}));load(0);}
 else if(mode==='seeded'){challengeSeed=$('seed').value.trim().slice(0,64)||'obsidian';load();}
 else load(progress.lastLevel);
}
const opts=document.createDocumentFragment();
for(let i=0;i<C.COUNT;i++){const o=document.createElement('option');o.value=i;o.textContent='Level '+(i+1)+(i%10===9?' · Sentinel':'');opts.appendChild(o);}
$('select').appendChild(opts);$('select').onchange=()=>load(+$('select').value);$('mode').onchange=changeMode;$('generate').onclick=changeMode;$('dailySelect').onchange=()=>load(+$('dailySelect').value);
document.querySelectorAll('button[data-dir]').forEach(b=>b.addEventListener('click',()=>shift(+b.dataset.dir)));
$('undo').onclick=undo;$('hint').onclick=()=>doHint();$('restart').onclick=()=>load(mode==='daily'?dailySlot:level);$('next').onclick=()=>load(mode==='daily'?dailySlot+1:level+1);
for(const b of document.querySelectorAll('[data-power]'))b.onclick=()=>activate(b.dataset.power);
for(const b of document.querySelectorAll('[data-buy]'))b.onclick=()=>{if(P.buy(progress,b.dataset.buy)){save();render();say('Purchased '+b.dataset.buy+'.');}};
$('shopToggle').onclick=()=>{$('shop').hidden=!$('shop').hidden;$('shopToggle').setAttribute('aria-expanded',String(!$('shop').hidden));};
board.addEventListener('pointerdown',e=>{if(pointer||locked||state.result!=='stop'||e.button>0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};try{board.setPointerCapture(e.pointerId);}catch{}});
board.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;shift(Math.abs(dx)>Math.abs(dy)?(dx>0?3:1):(dy>0?2:0));});
board.addEventListener('pointercancel',()=>{pointer=null;});board.addEventListener('lostpointercapture',()=>{pointer=null;});
window.addEventListener('keydown',e=>{if(['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;const d=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].indexOf(e.key);if(d>=0){e.preventDefault();shift(d);}else if(e.key.toLowerCase()==='z')undo();else if(e.key.toLowerCase()==='r')load(mode==='daily'?dailySlot:level);});
changeMode();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
