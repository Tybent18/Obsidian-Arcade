/* Numeria V0.3 — Dominion of Axioms. */
(function(){
'use strict';
// SoloLearn and other editors may execute JavaScript before the HTML tab is parsed.
function init(){
const R=globalThis.NumeriaRules,P=globalThis.NumeriaProgress,$=id=>document.getElementById(id);
if(!R||!P)throw new Error('The rules or progress code is missing. Paste every JavaScript part in order.');
const localTour=new URLSearchParams(location.search).get('tour')==='1';
const storage=globalThis.ObsidianStorage||{
 keys:{numeriaProgressV3:'numeria-progress-v3',numeriaBest:'numeria-best-v1'},
 read(k,f){if(localTour)return f;try{const v=localStorage.getItem(k);return v===null?f:JSON.parse(v);}catch{return f;}},
 write(k,v){if(localTour||!(k==='numeria-progress-v3'?P.valid(v):k==='numeria-best-v1'&&Number.isSafeInteger(v)&&v>=0))return false;try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
};
const key=storage.keys.numeriaProgressV3;
let profile=storage.read(key,null);if(!P.valid(profile))profile=P.fresh(storage.read(storage.keys.numeriaBest,0));
const modes={campaign:'100 stages • ten kingdoms • checkpoints after victories',endless:'Continuous battles • recover 24 HP after each victory',practice:'10 exact resonances • unlimited hints • no retaliation',daily:'Three deterministic battles per local day • first-clear rewards',bossrush:'Ten kingdom guardians • one continuous run',survival:'Continuous battles • no post-victory healing • one refresh',sandbox:'Explore any mathematical kingdom • no attacks or economy changes'};
const blessings={force:['Runic Force','+3 damage'],aegis:['Aegis','+3 shield, +12 shield now'],vitality:['Vitality','+3 healing, +15 HP now'],insight:['Insight','+1 energy per cast'],focus:['Focus','+3 exact-resonance damage']};
let mode='campaign',difficulty='normal',stage=1,topic=0,slot=0,day=R.localDay(),c,rng,hand=[],goal,picks=[],operators=['+','+'],chain=false,spell='strike',hero='arithmancer',rank=0,loadout={},skills={},hp=100,shield=0,energy=0,enemyHP=0,armor=0,turn=0,critical=false,score=0,exact=0,stageExact=0,streak=0,maxStreak=0,mastery={},relics={},logs=[],refresh=3,hintSpent=0,hintUsed=0,itemUsed=0,ended=false,complete=false,rewardPending=false;
const save=()=>{storage.write(key,profile);storage.write(storage.keys.numeriaBest,profile.best);};
const training=()=>c?.training;
const encounterKey=()=>mode==='campaign'?'campaign:'+stage:mode==='daily'?'daily:'+day+':'+c.daily:null;
const cap=(v,min,max)=>R.clamp(v,min,max);
function replace(node,...children){if(typeof node.replaceChildren==='function')node.replaceChildren(...children);else{while(node.firstChild)node.removeChild(node.firstChild);for(const child of children)node.appendChild(child);}}
function clear(node){replace(node);}
function opt(value,label,disabled=false){const e=document.createElement('option');e.value=value;e.textContent=label;e.disabled=disabled;return e;}
function btn(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
function selected(b,on){b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));}
function addLog(text){logs.unshift(text);logs=logs.slice(0,4);replace($('log'),...logs.map(t=>{const d=document.createElement('div');d.textContent=t;return d;}));}
function sprite(id,tile,name){const el=$(id);el.style.backgroundPosition=(tile%4)*100/3+'% '+Math.floor(tile/4)*100/3+'%';el.setAttribute('aria-label',name);el.dataset.tile=String(tile);}
function animate(id,cls){const el=$(id);el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
function fx(text){$('combatFx').textContent=text;animate('combatFx','flash');}
function bar(id,n,max){$(id).style.width=cap(100*n/Math.max(1,max),0,100)+'%';}
function record(){if(!training()&&score>profile.best){profile.best=score;save();}}
function updateProfileMenu(){
 const last=String(profile.unlocked),sel=$('stageSelect').value||last;
 replace($('stageSelect'),...Array.from({length:R.LIMIT},(_,i)=>opt(i+1,(i+1)+'. '+R.kingdoms[Math.floor(i/10)].name+(i%10===9?' • Guardian':'')+(profile.clears['campaign:'+(i+1)]?' ✓':''),i+1>profile.unlocked)));
 $('stageSelect').value=String(Math.min(profile.unlocked,Number(sel)||profile.unlocked));
 const ul=$('ultSelect'),old=Number(ul.value||profile.ultimate);replace(ul,opt(0,'Class ultimate'),opt(1,'Singularity • +12 damage',P.ultimateRank(profile)<1),opt(2,'Axiom Ascendant • +24 damage / pierce',P.ultimateRank(profile)<2));ul.value=String(Math.min(old,P.ultimateRank(profile)));
}
function modeMenu(){const m=$('mode').value;$('stageLabel').hidden=m!=='campaign';$('topicLabel').hidden=!['practice','sandbox'].includes(m);$('dailyLabel').hidden=m!=='daily';$('modeInfo').textContent=modes[m];const a=R.classes[$('heroSelect').value]||R.classes.arithmancer;$('classInfo').textContent=a.passive+' • '+a.ultimate+': '+a.detail+'.';}
function fillSettings(){
 replace($('topicSelect'),...R.kingdoms.map((k,i)=>opt(i,k.name)));
 replace($('heroSelect'),...P.roster.map(id=>opt(id,R.classes[id].name)));$('heroSelect').value=profile.hero;$('colorSelect').value=profile.color;
 replace($('dailySelect'),...R.dailySchedule(R.localDay()).map((id,i)=>opt(i,'Trial '+(i+1)+' • '+R.kingdoms[id%10].name)));
 updateProfileMenu();$('stageSelect').value=String(profile.unlocked);$('ultSelect').value=String(profile.ultimate);modeMenu();
}
function drawShop(){
 $('profileSummary').textContent='• '+profile.points+' mastery pts';
 const equip=$('equipment');clear(equip);
 for(const [slot,list] of Object.entries(P.equipment)){const label=document.createElement('label');label.textContent=slot[0].toUpperCase()+slot.slice(1);const select=document.createElement('select');select.setAttribute('aria-label','Equip '+slot);list.forEach((v,i)=>select.append(opt(i,v.name+(v.bonus?' (+'+v.bonus+')':'')+(profile.owned[slot].includes(i)?' • Owned':' • '+v.price+' crystals'))));select.value=profile.equipped[slot];select.addEventListener('change',()=>{if(P.equip(profile,slot,Number(select.value))){save();$('shopStatus').textContent='Equipped '+list[Number(select.value)].name+' for your next trial.';}else $('shopStatus').textContent='Not enough crystals.';drawShop();render();});label.append(select);equip.append(label);}
 const tree=$('skills');clear(tree);for(const [id,s] of Object.entries(P.paths)){const b=btn(s.name+' '+profile.skills[id]+'/3 · '+s.desc,()=>{if(P.upgrade(profile,id)){save();$('shopStatus').textContent=s.name+' upgraded. Applies next trial.';drawShop();render();}});b.dataset.skill=id;b.disabled=profile.points===0||profile.skills[id]>=3;tree.append(b);}
 const shop=$('shop');clear(shop);for(const [id,s] of Object.entries(P.items)){const b=btn(s.name+' ×'+profile.inventory[id]+' · '+s.price+' crystals · '+s.desc,()=>{if(P.buy(profile,id)){save();$('shopStatus').textContent=s.name+' acquired.';drawShop();render();}});b.dataset.buy=id;b.disabled=profile.credits<s.price||profile.inventory[id]>=99;shop.append(b);}
}
function refreshGoal(){
 goal=R.target(hand,c.k,rng,chain);
 if(!goal){hand=R.hand(c.k,rng);goal=R.target(hand,c.k,rng,chain);}
 // All encounters retain a guaranteed legal construction even under extreme hands.
 if(!goal){hand=[1,2,3,4,5,6].map(n=>R.rat(n));goal=R.target(hand,c.k,rng,chain);}
}
function availableSpells(){const unlocked=training()||mode==='bossrush'||mode==='daily'?R.LIMIT:Math.max(profile.unlocked,mode==='campaign'?stage:Math.min(100,(stage-1)*5+1));return Object.keys(R.spells).filter(s=>s!=='siphon'&&s!=='nova'||s==='siphon'&&unlocked>=11||s==='nova'&&unlocked>=21);}
function buildControls(){
 replace($('hand'),...hand.map((_,i)=>{const b=btn('',()=>{if(ended||rewardPending)return;if(picks.includes(i))picks=picks.filter(j=>j!==i);else if(picks.length===(chain?3:2))picks=[i];else picks.push(i);render();});b.dataset.rune=i;return b;}));
 for(const [id,j] of [['operators',0],['secondOperators',1]]){replace($(id),...c.k.ops.map(o=>{const b=btn(o,()=>{if(!ended&&!rewardPending){operators[j]=o;render();}});b.title=R.opNames[o];b.dataset.op=o;return b;}));}
 replace($('spells'),...availableSpells().map(s=>{const meta=R.spells[s],b=btn('',()=>{if(!ended&&!rewardPending){spell=s;render();}});const icon=document.createElement('span');icon.textContent=meta.icon;b.append(icon,document.createTextNode(meta.name));b.dataset.spell=s;b.title=meta.desc;return b;}));
}
function spawn(){
 c=R.config(mode,stage,topic,day,slot,difficulty);$('game').dataset.region=String(c.region);$('game').style.setProperty('--hue',c.k.hue);$('arena').style.setProperty('--scene-x',(-100/3*(c.region%3))+'%');$('arena').style.setProperty('--scene-y',(-25*Math.floor(c.region/3)-12.5)+'%');
 // Daily hands and subsequent refills repeat identically for the same day, slot and stage.
 rng=R.rng(mode==='daily'?'daily:'+day+':'+c.daily:'run:'+mode+':'+stage+':'+Math.random());
 chain=c.chain;operators=['+','+'];spell='strike';picks=[];hand=R.hand(c.k,rng);refreshGoal();
 enemyHP=c.maxHP;armor=0;turn=0;critical=rng()<.25;stageExact=0;refresh=mode==='survival'?1:3;hintSpent=0;hintUsed=0;itemUsed=0;
 $('hintText').textContent='';$('explain').textContent='';$('lesson').textContent=c.k.lesson;buildControls();
 sprite('heroArt',R.classes[hero].tile,R.classes[hero].name);
 sprite('enemyIcon',c.boss&&c.region===9?9:c.boss&&c.region===7?7:c.tile,c.name);
 $('heroName').textContent=R.classes[hero].name;$('enemyName').textContent=c.name;
}
function hintsRemaining(){return training()?Infinity:encounterKey()?P.hintLeft(profile,encounterKey()):Math.max(0,3-hintSpent);}
function current(){return picks.length===(chain?3:2)?R.evaluate(hand,picks,operators.slice(0,chain?2:1),c.k):null;}
function spellEffect(result){const ops=operators.slice(0,chain?2:1),match=R.equal(result,goal.result),weak=!training()&&R.weakness(c.k,result,ops,match);return {match,ops,x:R.effect({r:result,ops,match,weak,spell,cls:hero,streak,turn,critical,skills,gear:loadout,bless:relics,mastery,region:c.region})};}
function render(){
 $('stage').textContent=mode==='campaign'?stage+'/100':mode==='bossrush'?stage+'/10':training()?exact+(mode==='practice'?'/10':''):mode==='daily'?'D'+(slot+1):String(stage);$('score').textContent=score;$('credits').textContent=profile.credits;$('best').textContent=profile.best;
 $('chapter').textContent=c.k.name+' · '+c.k.subtitle+(c.boss?' · GUARDIAN':'');$('trait').textContent=training()?'Practice freely • '+c.k.lesson.split('. ')[0]:'WEAKNESS: '+c.weakness+(hero==='probabilist'&&(critical||(turn+1)%4===0)?' · ✦ FORTUNE READY':'');
 $('hpText').textContent=hp+' / 100 HP';$('shieldText').textContent='Shield '+shield;$('enemyText').textContent=training()?'Training familiar':enemyHP+' / '+c.maxHP+' HP';$('enemyShield').textContent=training()?'No retaliation':'Armor '+armor;
 bar('hpBar',hp,100);bar('enemyBar',enemyHP,c.maxHP);bar('energyBar',energy,12);$('energyText').textContent=energy+'/12';
 const blocked=ended||rewardPending,move=R.intent(c,turn);
 $('intent').textContent=ended?(complete?'TRIAL COMPLETE — victory!':'RUN ENDED — try again'):rewardPending?'VICTORY — choose a blessing':c.training?'TRAINING • no retaliation':'ENEMY INTENT: '+move.label+' · '+move.amount+' '+(move.kind==='heal'?'HP':move.kind==='guard'?'armor':'damage');
 $('target').textContent=R.fmt(goal.result);$('targetNote').textContent=chain?'Match using three runes and two operations.':'Match the result to empower your spell.';
 $('chainLabel').hidden=!c.k.chain;$('chainToggle').checked=chain;$('chainToggle').disabled=blocked;$('secondRow').hidden=!chain;$('opStep').textContent=chain?'1 of 2':'';
 [...$('hand').children].forEach((b,i)=>{b.textContent=R.fmt(hand[i]);b.dataset.order=picks.includes(i)?String(picks.indexOf(i)+1):'';b.setAttribute('aria-label','Rune '+(i+1)+': '+R.fmt(hand[i]));selected(b,picks.includes(i));b.disabled=blocked;});
 for(const [id,j] of [['operators',0],['secondOperators',1]])for(const b of $(id).children){selected(b,b.dataset.op===operators[j]);b.disabled=blocked;}
 for(const b of $('spells').children){selected(b,b.dataset.spell===spell);b.disabled=blocked||b.dataset.spell==='nova'&&energy<3;}
 if(spell==='nova'&&energy<3){spell='strike';for(const b of $('spells').children)selected(b,b.dataset.spell===spell);}
 const e=current(),effect=e?spellEffect(e.result):null;$('equation').textContent=e?e.text:picks.map(i=>R.fmt(hand[i])).join(' · ')+(picks.length?' · ?':'Select '+(chain?3:2)+' runes');
 $('cast').disabled=blocked||!e||effect.x.cost>energy;$('clear').disabled=blocked||!picks.length;
 $('preview').textContent=blocked?(ended?'Final score '+score:'Choose a blessing to continue.'):!e?(picks.length===(chain?3:2)?'Invalid operation or result for this kingdom. See the lesson.':'Select distinct runes and an operator.'):describe(effect);
 const left=hintsRemaining();$('hint').textContent=training()?'Equation hint (∞)':left>0?'Equation hint ('+left+')':'Focus hint (×'+profile.inventory.focus+')';$('hint').disabled=blocked||(!training()&&!left&&!profile.inventory.focus);
 $('reroll').textContent='Refresh runes ('+refresh+')';$('reroll').disabled=blocked||refresh<=0;
 $('potion').textContent='♥ Potion ×'+profile.inventory.potion;$('elixir').textContent='ϟ Elixir ×'+profile.inventory.elixir;
 $('potion').disabled=blocked||training()||profile.inventory.potion<=0||hp>=100;$('elixir').disabled=blocked||training()||profile.inventory.elixir<=0||energy>=12;
 $('ultimate').textContent='∞ '+(rank===2?'AXIOM ASCENDANT':rank===1?'SINGULARITY':R.classes[hero].ultimate.toUpperCase());$('ultimate').disabled=blocked||training()||energy<12;
 $('streak').textContent='Exact resonances: '+exact+' · Streak: '+streak+' · Best streak: '+maxStreak;
 replace($('masteryList'),...c.k.ops.map(o=>{const s=document.createElement('span');s.textContent=o+' '+Math.min(5,mastery[o]||0)+'/5';return s;}));
 $('relics').textContent='Blessings: '+(Object.entries(relics).map(([k,v])=>blessings[k][0]+' ×'+v).join(', ')||'None yet');$('reward').hidden=!rewardPending;
}
function describe({x,match}){const parts=[];if(x.damage)parts.push(Math.max(0,x.damage-armor)+' damage');if(x.shield)parts.push('+'+Math.min(x.shield,60-shield)+' shield');if(x.heal)parts.push('+'+Math.min(x.heal,100-hp)+' HP');parts.push('+'+x.charge+' energy'+(x.cost?' (−'+x.cost+' cost)':''));if(match)parts.push('✦ EXACT RESONANCE!');if(x.bonus.length)parts.push(x.bonus.join(' · '));return parts.join(' • ');}
function damage(n,pierce=false){if(training())return 0;const absorbed=pierce?0:Math.min(armor,n);armor-=absorbed;const dealt=Math.min(enemyHP,n-absorbed);enemyHP-=dealt;if(dealt)animate('enemyIcon','struck');return dealt;}
function finishCast(msg){
 addLog(msg);
 if(training()){if(mode==='practice'&&exact>=10){ended=true;complete=true;score+=100;addLog('ACADEMY COMPLETE! Ten exact resonances.');}}
 else if(enemyHP<=0){score+=stage*100+(c.boss?80:0);const medal=stageExact>0&&!hintUsed&&!itemUsed?3:stageExact>0?2:1,ek=encounterKey();if(ek){const payout=P.reward(profile,ek,stage,medal,score);save();drawShop();updateProfileMenu();addLog('VICTORY • '+['','Bronze','Silver','Gold'][medal]+' • '+(payout.first?'+'+payout.credits+' crystals'+(payout.points?' · +1 mastery point':''):'Already rewarded'));}
 if(mode==='daily'||mode==='campaign'&&stage>=100||mode==='bossrush'&&stage>=10){ended=true;complete=true;addLog('TRIAL COMPLETE!');}
 else{if(mode!=='survival')hp=Math.min(100,hp+24);rewardPending=true;renderBlessings();}
 }else{const next=R.intent(c,turn);if(next.kind==='heal'){enemyHP=Math.min(c.maxHP,enemyHP+next.amount);addLog('Enemy restores '+next.amount+' HP.');}else if(next.kind==='guard'){armor=Math.min(60,armor+next.amount);addLog('Enemy raises '+next.amount+' armor.');}else{const absorbed=Math.min(shield,next.amount);shield-=absorbed;hp=Math.max(0,hp-next.amount+absorbed);animate('enemyIcon','cast');if(next.amount>absorbed)animate('heroArt','struck');addLog('Enemy '+next.label.toLowerCase()+': '+(next.amount-absorbed)+' damage, '+absorbed+' blocked.');}if(!hp){ended=true;addLog('RUN ENDED');}}
 turn++;critical=rng()<.25;record();$('hintText').textContent='';if(!ended&&!rewardPending)refreshGoal();render();
}
function cast(){const e=current();if(ended||rewardPending||!e)return;const {x,match,ops}=spellEffect(e.result);if(x.cost>energy)return;animate('heroArt','cast');const dealt=damage(x.damage);shield=cap(shield+x.shield,0,60);hp=cap(hp+x.heal,0,100);energy=cap(energy-x.cost+x.charge,0,12);
 for(const o of ops)mastery[o]=(mastery[o]||0)+1;if(match){exact++;stageExact++;streak++;maxStreak=Math.max(maxStreak,streak);}else streak=0;score+=10+(match?25+Math.min(20,streak*2):0)+(x.bonus.length?5:0);
 $('explain').textContent=e.text+'. '+R.explain(e.result,c.k,ops,match);fx(match?'RESONANCE!':dealt?'−'+dealt+' HP':x.shield?'+'+x.shield+' SHIELD':x.heal?'+'+x.heal+' HP':'+'+x.charge+' ENERGY');
 for(const i of picks)hand[i]=R.rune(c.k,rng);picks=[];finishCast(e.text+' • '+R.spells[spell].name+(dealt?' · '+dealt+' damage':'')+(match?' ✦':''));
}
function ultimate(){if(ended||rewardPending||training()||energy<12)return;const u=R.ultimate(hero,rank);energy=0;picks=[];animate('heroArt','cast');const dealt=damage(u.damage+c.region,u.pierce);hp=cap(hp+u.heal,0,100);shield=cap(shield+u.shield,0,60);fx('ULTIMATE −'+dealt);score+=50;finishCast('Ultimate • '+dealt+' damage.');}
function renderBlessings(){$('rewardTitle').textContent='Victory! Choose a blessing';$('rewardText').textContent='Upgrade your run before stage '+(stage+1)+'.';replace($('blessings'),...Object.entries(blessings).map(([id,b])=>{const button=btn(b[0]+' · '+b[1],()=>chooseBlessing(id));button.dataset.blessing=id;return button;}));}
function chooseBlessing(id){if(!rewardPending||!blessings[id])return;relics[id]=(relics[id]||0)+1;if(id==='aegis')shield=cap(shield+12,0,60);if(id==='vitality')hp=cap(hp+15,0,100);rewardPending=false;stage++;if(mode==='campaign')$('stageSelect').value=String(stage);spawn();addLog('Stage '+stage+' • '+c.k.name);render();}
function hint(){if(ended||rewardPending)return;const s=R.solve(hand,c.k,goal.result,chain);if(!s)return;
 if(!training()){const ek=encounterKey();if(ek){if(!P.takeHint(profile,ek))return;}else if(hintSpent<3)hintSpent++;else if(!P.use(profile,'focus'))return;hintUsed++;save();drawShop();}
 const equation=R.evaluate(hand,s.picks,s.ops,c.k);$('hintText').textContent=s.picks.length===2?'Hint: rune '+(s.picks[0]+1)+' ('+R.fmt(hand[s.picks[0]])+') '+s.ops[0]+' rune '+(s.picks[1]+1)+' ('+R.fmt(hand[s.picks[1]])+') = '+R.fmt(s.result):'Hint: runes '+s.picks.map(i=>i+1).join(' → ')+'; operators '+s.ops.join(' then ')+'; '+equation.text;
 $('explain').textContent=equation.text+'. '+R.explain(s.result,c.k,s.ops,true);render();
}
function reroll(){if(ended||rewardPending||refresh<=0)return;refresh--;hand=R.hand(c.k,rng);picks=[];refreshGoal();$('hintText').textContent='Runes refreshed. New target.';render();}
function consume(id){if(ended||rewardPending||training()||id==='potion'&&hp>=100||id==='elixir'&&energy>=12||!P.use(profile,id))return;itemUsed++;if(id==='potion')hp=cap(hp+35,0,100);else energy=cap(energy+6,0,12);save();drawShop();addLog(P.items[id].name+' used.');render();}
function toggleMenu(show){$('settings').hidden=!show;$('menuToggle').setAttribute('aria-expanded',String(show));}
function begin(){
 mode=Object.keys(modes).includes($('mode').value)?$('mode').value:'campaign';difficulty=['easy','normal','hard'].includes($('difficulty').value)?$('difficulty').value:'normal';
 stage=mode==='campaign'?cap(Number($('stageSelect').value)||1,1,profile.unlocked):1;topic=cap(Number($('topicSelect').value)||0,0,9);slot=cap(Number($('dailySelect').value)||0,0,2);day=R.localDay();
 hero=P.roster.includes($('heroSelect').value)?$('heroSelect').value:'arithmancer';profile.hero=hero;profile.color=P.colors.includes($('colorSelect').value)?$('colorSelect').value:'original';rank=cap(Number($('ultSelect').value)||0,0,P.ultimateRank(profile));profile.ultimate=rank;
 $('game').dataset.color=profile.color;skills={...profile.skills};loadout=P.gear(profile);hp=100;shield=0;energy=0;score=0;exact=0;streak=0;maxStreak=0;mastery={};relics={};logs=[];ended=false;complete=false;rewardPending=false;save();spawn();addLog('Construct equations. Exploit '+c.k.name+' properties.');drawShop();render();toggleMenu(false);
}
$('menuToggle').addEventListener('click',()=>toggleMenu($('settings').hidden));$('mode').addEventListener('change',modeMenu);$('heroSelect').addEventListener('change',modeMenu);
$('startTrial').addEventListener('click',begin);$('restart').addEventListener('click',begin);$('cast').addEventListener('click',cast);$('ultimate').addEventListener('click',ultimate);$('hint').addEventListener('click',hint);$('reroll').addEventListener('click',reroll);$('potion').addEventListener('click',()=>consume('potion'));$('elixir').addEventListener('click',()=>consume('elixir'));$('clear').addEventListener('click',()=>{picks=[];render();});
$('chainToggle').addEventListener('change',()=>{if(ended||rewardPending||!c.k.chain)return;chain=$('chainToggle').checked;picks=[];refreshGoal();$('hintText').textContent='New target for '+(chain?3:2)+' runes.';render();});
fillSettings();begin();
}
function showStartup(message){const el=document.getElementById('startupStatus');if(el){el.hidden=false;el.textContent=message;}}
function startWhenReady(){
 const root=document.getElementById('game');
 // Restart is the final game control in the markup, so its presence avoids a partial parse.
 if(!root||!document.getElementById('restart')||!document.getElementById('menuToggle'))return false;
 if(['true','starting','error'].includes(root.dataset.numeriaReady))return true;
 root.dataset.numeriaReady='starting';
 try{
  init();root.dataset.numeriaReady='true';
  const status=document.getElementById('startupStatus');if(status)status.hidden=true;
 }catch(err){
  root.dataset.numeriaReady='error';
  showStartup('Numeria could not start: '+(err&&err.message?err.message:'Unknown startup error')+'. Reload after replacing the HTML, CSS and all JavaScript.');
  console.error('Numeria startup:',err);
 }
 return true;
}
function waitForMarkup(){
 if(startWhenReady())return;
 // Some editor previews insert the HTML after DOMContentLoaded.
 let observer=null,interval=null,timeout=null;
 const stop=()=>{if(observer)observer.disconnect();if(interval!==null)clearInterval(interval);if(timeout!==null)clearTimeout(timeout);};
 const check=()=>{if(startWhenReady())stop();};
 if(typeof MutationObserver==='function'){
  observer=new MutationObserver(check);
  observer.observe(document.documentElement||document,{childList:true,subtree:true});
 }else interval=setInterval(check,100);
 timeout=setTimeout(()=>{stop();showStartup('Numeria is waiting for the game HTML. Replace the full HTML tab, then run again.');},10000);
 check();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',waitForMarkup,{once:true});
else waitForMarkup();
})();

