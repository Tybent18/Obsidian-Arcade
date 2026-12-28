function init(){
'use strict';
const $=id=>document.getElementById(id),R=ChainboundRules,A=ChainboundArt,F=ChainboundFX,V=ChainboundVisuals;
F.init($('battleFX'));$('mapArt').innerHTML=A.map();
const heroes={vanguard:{name:'Vanguard',passive:'Fire attacks deal 35% additional damage.'},mystic:{name:'Mystic',passive:'Stronger healing and faster lightning charging.'},architect:{name:'Architect',passive:'Stronger shields and enhanced rune transformation.'}};
const modes=['campaign','endless','daily','laboratory'],tour=new URLSearchParams(location.search).get('tour')==='1',key=ObsidianStorage.keys.chainboundProgressV2;
let progress={unlocked:1,best:0},c,board=[],chain=[],tiles=[],random,hp,enemyHP,shield,energy,score=0,turn,missionState,missionClaimed,fury,currentIntent,hero,ended,won,dragging=false,activePointer=null,runMode='',runSeed='';
const stored=ObsidianStorage.read(key,progress);progress={unlocked:Math.min(R.CAMPAIGN_LENGTH,stored.unlocked),best:stored.best};
function save(){ObsidianStorage.write(key,progress);}
function day(){return new Date().toISOString().slice(0,10);}
function readFloor(){return Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number($('floor').value)||1)));}
function modeChanged(){const mode=$('mode').value;$('seed').disabled=mode==='campaign'||mode==='daily';$('floor').disabled=mode==='daily';if(mode==='campaign'){$('seed').value='awakening';$('floor').max=String(progress.unlocked);$('floor').value=String(Math.min(progress.unlocked,readFloor()));}else{$('floor').max=String(Number.MAX_SAFE_INTEGER);if(mode==='daily'){$('seed').value=day();$('floor').value='1';}else if(mode==='endless'){$('seed').value=String(Date.now());$('floor').value='1';}else{$('seed').value='awakening';$('floor').value='1';}}$('modeHelp').textContent={campaign:'72 combat stages · defeat each opponent to advance. New balance record; original v1 save is retained.',endless:'No designed final floor. Every seed and floor creates a reproducible encounter.',daily:'One shared puzzle per UTC date. Compare results with the same hero.',laboratory:'Replay any custom seed and floor. Share the exact starting encounter.'}[mode];}
function flash(id,cls){const el=$(id);el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
function say(s){$('message').textContent=s;}
function setup(mode,seed,floor,keepScore=false){runMode=mode;runSeed=seed;c=R.config(mode,seed,floor);const g=R.generate(c);board=g.board;random=g.random;chain=[];hp=c.heroMax;enemyHP=c.enemyMax;shield=0;energy=0;turn=0;missionState={mask:0,progress:0};missionClaimed=false;fury=false;currentIntent=R.intent(c,0,enemyHP);ended=false;won=false;dragging=false;activePointer=null;hero=$('character').value;if(mode==='campaign')$('floor').max=String(progress.unlocked);if(!keepScore)score=0;
 $('floor').value=String(c.floor);$('seed').value=c.seed;$('passive').textContent=heroes[hero].passive;$('game').style.setProperty('--accent',c.world.color);$('worldName').textContent=c.world.name;$('worldSubtitle').textContent=c.world.subtitle;$('regionIndex').textContent='REGION '+(c.region+1);F.clear();V.setup(hero,c.region,c.boss);$('arena').dataset.region=String(c.region);$('arena').dataset.boss=String(c.boss);$('heroName').textContent=heroes[hero].name;$('enemyName').textContent=c.boss?c.world.guardian:c.world.enemy;$('resultPanel').hidden=true;$('combo').textContent='FORM A CHAIN';$('boardSize').textContent=c.size+' × '+c.size+' GRID';$('board').style.setProperty('--size',c.size);$('board').replaceChildren();tiles=[];
 for(let i=0;i<board.length;i++){const b=document.createElement('button');b.type='button';b.className='tile';b.dataset.index=i;$('board').appendChild(b);tiles.push(b);}
 renderMap();renderBoard();renderStats();say(c.boss?'Guardian battle · watch for enraged attacks below half health.':'Defeat the beast. Read its next move and build your chain.');}
function begin(){const mode=$('mode').value,seed=mode==='campaign'?'awakening':mode==='daily'?day():$('seed').value.trim()||'awakening';let floor=mode==='daily'?1:readFloor();if(mode==='campaign')floor=Math.min(progress.unlocked,floor);setup(mode,seed,floor);}
function renderMap(){const map=$('worldMap');map.replaceChildren();R.worlds.forEach((w,i)=>{const b=document.createElement('button');b.type='button';b.textContent=w.name;b.dataset.region=i;b.classList.toggle('current',i===c.region);b.disabled=runMode!=='campaign'||i*12+1>progress.unlocked;b.setAttribute('aria-label',w.name+' region, first floor '+(i*12+1));b.addEventListener('click',()=>setup('campaign','awakening',i*12+1));map.appendChild(b);});}
function drawTrace(){const svg=$('chainTrace'),rect=$('board').getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);svg.replaceChildren();if(chain.length<2||!rect.width)return;const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');line.setAttribute('points',chain.map(i=>{const r=tiles[i].getBoundingClientRect();return (r.left-rect.left+r.width/2)+','+(r.top-rect.top+r.height/2);}).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#fff5d0');line.setAttribute('stroke-width','3');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');svg.appendChild(line);}
function renderBoard(){tiles.forEach((b,i)=>{const e=board[i],order=chain.indexOf(i);if(b.dataset.element!==String(e)){b.dataset.element=e;b.innerHTML=A.rune(e,'tile'+i+'e'+e);}b.className='tile '+R.elements[e]+(order>=0?' selected':'');b.dataset.order=order>=0?order+1:'';b.setAttribute('aria-label',R.elements[e]+' rune, row '+(Math.floor(i/c.size)+1)+', column '+(i%c.size+1));b.setAttribute('aria-pressed',String(order>=0));b.disabled=ended;});$('commit').disabled=ended||!R.validChain(board,chain,c.size);$('clear').disabled=ended||!chain.length;if(chain.length)$('combo').textContent=chain.length+' LINK • ×'+R.multiplier(chain.length);drawTrace();}
function selectTile(i){if(ended||!Number.isInteger(i)||i<0||i>=board.length)return;if(!chain.length)chain.push(i);else{const last=chain[chain.length-1],prev=chain[chain.length-2];if(i===prev)chain.pop();else if(!chain.includes(i)&&R.adjacent(last,i,c.size)&&board[i]===board[chain[0]])chain.push(i);}renderBoard();}
function clearChain(){chain=[];$('combo').textContent='FORM A CHAIN';renderBoard();}
function missionLabel(){const m=c.mission;return m.kind==='combo'?'Chain '+m.target+' matching runes':m.kind==='collect'?'Collect '+m.target+' '+R.elements[m.element]+' runes':m.kind==='variety'?'Cast '+m.target+' different elements':'Collect '+m.target+' water or nature runes';}
function rewardLabel(){const r=R.reward(c);return r.type==='fury'?'+35% next damaging strike':r.type==='energy'?'+'+r.amount+' ultimate energy':r.type==='heal'?'+'+r.amount+' health':'+'+r.amount+' shield';}
function renderStats(){
 $('stage').textContent=c.floor;$('score').textContent=score;$('best').textContent=progress.best;
 $('playerHealth').textContent=hp+' / '+c.heroMax;$('enemyHealth').textContent=enemyHP+' / '+c.enemyMax;$('playerHP').style.width=(hp/c.heroMax*100)+'%';$('enemyHP').style.width=(enemyHP/c.enemyMax*100)+'%';
 $('shield').textContent='Shield '+shield+(fury?' · Fury':'');$('energyText').textContent=energy+'/10';$('energyBar').style.width=energy*10+'%';$('ultimate').disabled=ended||energy<10;
 const i=currentIntent;$('intent').textContent=ended?'Encounter ended':i.name+' · '+i.damage+' DMG'+(i.drain?' / −'+i.drain+' energy':'')+(i.enraged?' · Phase II':'');$('intent').dataset.kind=i.kind;
 $('objectiveType').textContent=missionClaimed?'BONUS EARNED':'OPTIONAL SIDE MISSION';$('objectiveTitle').textContent=missionLabel();$('missionReward').textContent=missionClaimed?(fury?'Power surge primed!':'Reward claimed'):'Reward: '+rewardLabel();
 $('objectiveProgress').textContent=missionState.progress+' / '+c.mission.target;$('objectiveBar').style.width=(missionState.progress/c.mission.target*100)+'%';$('moves').textContent='Turn '+(turn+1);
 $('objective').classList.toggle('claimed',missionClaimed);
}
function damageEnemy(amount){const actual=Math.max(1,Math.floor(amount*(fury?1.35:1)*(1-currentIntent.guard))),dealt=Math.min(enemyHP,actual);fury=false;enemyHP=Math.max(0,enemyHP-actual);flash('enemy','hit');F.float($('enemyFloat'),'−'+dealt,'damage');F.burst($('enemy'),0,Math.min(18,dealt/4));return dealt;}
function mission(type,length){
 if(missionClaimed)return '';
 missionState=R.advanceMission(c.mission,missionState,type,length);
 if(missionState.progress<c.mission.target)return '';
 missionClaimed=true;const r=R.reward(c);
 if(r.type==='fury')fury=true;
 else if(r.type==='energy')energy=Math.min(10,energy+r.amount);
 else if(r.type==='heal')hp=Math.min(c.heroMax,hp+r.amount);
 else shield=Math.min(c.shieldMax,shield+r.amount);
 F.burst($('player'),2,12);
 return ' · BONUS: '+rewardLabel();
}
function transform(amount){const pos=board.map((v,i)=>v!==0?i:-1).filter(i=>i>=0);for(let n=0;n<amount&&pos.length;n++)board[pos.splice(Math.floor(random()*pos.length),1)[0]]=0;R.ensureMoves(board,c.size);}
function finish(success,message){ended=true;won=success;if(success){score+=Math.min(c.floor,1000000)*100;if(runMode==='campaign')progress.unlocked=Math.min(R.CAMPAIGN_LENGTH,Math.max(progress.unlocked,c.floor+1));if(runMode==='campaign')$('floor').max=String(progress.unlocked);renderMap();}progress.best=Math.max(progress.best,score);save();$('resultPanel').hidden=false;$('resultTitle').textContent=success?'Victory — chain complete':'Encounter lost';$('resultText').textContent=message;$('next').hidden=!success||!['campaign','endless'].includes(runMode)||(runMode==='campaign'&&c.floor>=R.CAMPAIGN_LENGTH)||c.floor>=Number.MAX_SAFE_INTEGER;$('next').textContent='Next floor';renderBoard();renderStats();say(message);const action=$('next').hidden?$('retry'):$('next');action.focus({preventScroll:true});}
function afterMove(message,isUltimate=false){
 turn++;
 // Side missions never determine victory or loss.
 if(enemyHP===0)return finish(true,message+' · '+(c.boss?'Guardian destroyed!':'Enemy defeated!'));
 const i=currentIntent,blocked=Math.min(shield,i.damage),taken=i.damage-blocked;
 shield-=blocked;hp=Math.max(0,hp-taken);
 const drained=taken>0?Math.min(energy,i.drain):0;energy-=drained;
 V.counter(i.kind,taken,blocked,drained,isUltimate);
 message+=' · '+i.name+': '+taken+' damage'+(drained?' / −'+drained+' energy':'');
 if(!hp)return finish(false,message+' · Your hero fell. Try shields, healing and attack timing.');
 currentIntent=R.intent(c,turn,enemyHP);progress.best=Math.max(progress.best,score);save();renderBoard();renderStats();say(message);
}
function resolveChain(){
 if(ended||!R.validChain(board,chain,c.size))return;
 const type=board[chain[0]],length=chain.length,{power,amount}=R.chainEffect(c,hero,type,length);let msg='',transforms=0;
 V.cast(type);
 if(type===0){const d=damageEnemy(amount);msg='Fire strike · '+d+' damage';if(length>=5)energy=Math.min(10,energy+1);}
 if(type===1){const gain=Math.min(c.shieldMax-shield,amount);shield+=gain;F.float($('playerFloat'),'+'+gain+' shield','shield');F.burst($('player'),1,length);msg='Water ward · +'+gain+' shield';}
 if(type===2){const gain=Math.min(c.heroMax-hp,amount);hp+=gain;F.float($('playerFloat'),'+'+gain+' HP','heal');F.burst($('player'),2,length);msg='Nature bloom · +'+gain+' health';}
 if(type===3){transforms=amount;F.burst($('enemy'),3,length);msg='Void transmutation · convert '+transforms+' runes';}
 if(type===4){const gain=Math.min(10-energy,amount);energy+=gain;F.float($('playerFloat'),'+'+gain+' energy','energy');F.burst($('player'),4,length);msg='Lightning surge · +'+gain+' energy';}
 score+=power*10;board=R.refill(board,chain,c.size,random,c.pressure);if(transforms)transform(transforms);
 msg+=mission(type,length);chain=[];$('combo').textContent=length>=20?'CHAIN OF THE GODS':length>=13?'MYTHICAL CHAIN':length>=9?'CINEMATIC CHAIN':length>=6?'ELEMENTAL SURGE':length>=4?'ELEMENTAL COMBO':length+' LINK CHAIN';
 flash('board',length>=6?'surge':'cast-effect');afterMove(msg);
}
function ultimate(){
 if(ended||energy<10)return;chain=[];energy=0;score+=100;
 const u=R.ultimateEffect(c,hero),d=damageEnemy(u.damage);
 hp=Math.min(c.heroMax,hp+u.heal);shield=Math.min(c.shieldMax,shield+u.shield);if(u.transform)transform(u.transform);
 const name=hero==='vanguard'?'Infernal Breaker':hero==='mystic'?'Soul Resonance':'Reality Collapse';
 const msg=name+' · '+d+' damage'+(u.heal?' and heal':u.shield?' and shield':'');
 $('combo').textContent='ULTIMATE RELEASE';V.ultimate(hero==='vanguard'?0:hero==='mystic'?3:4);F.cutin($('ultimateTitle'),name);F.burst($('enemy'),hero==='vanguard'?0:hero==='mystic'?3:4,20);
 flash('arena','ultimate-flash');afterMove(msg,true);
}
function getTile(e){const node=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tile');return node&&$('board').contains(node)?Number(node.dataset.index):-1;}
$('board').addEventListener('pointerdown',e=>{if(ended||$('tapMode').checked||activePointer!==null||e.button!==0)return;const i=getTile(e);if(i<0)return;e.preventDefault();chain=[];dragging=true;activePointer=e.pointerId;$('board').setPointerCapture(e.pointerId);selectTile(i);});
$('board').addEventListener('pointermove',e=>{if(dragging&&e.pointerId===activePointer)selectTile(getTile(e));});
$('board').addEventListener('pointerup',e=>{if(!dragging||e.pointerId!==activePointer)return;selectTile(getTile(e));dragging=false;activePointer=null;if(chain.length>=2)resolveChain();else clearChain();});
$('board').addEventListener('pointercancel',()=>{dragging=false;activePointer=null;clearChain();});
$('board').addEventListener('click',e=>{if(ended||(!$('tapMode').checked&&e.detail!==0))return;const b=e.target.closest('.tile');if(!b)return;const i=Number(b.dataset.index);if(chain.length&&board[i]!==board[chain[0]])chain=[];selectTile(i);});
$('tapMode').addEventListener('change',clearChain);$('clear').onclick=clearChain;$('commit').onclick=resolveChain;$('ultimate').onclick=ultimate;$('restart').onclick=()=>{begin();document.querySelector('.setup').open=false;};$('mode').onchange=()=>{modeChanged();};$('character').onchange=()=>{$('passive').textContent=heroes[$('character').value].passive;};
$('retry').onclick=()=>setup(runMode,runSeed,c.floor);$('next').onclick=()=>{if(ended&&won)setup(runMode,runSeed,c.floor+1,true);};
$('copySeed').onclick=async()=>{const url=new URL(location.href);url.searchParams.set('mode',runMode);url.searchParams.set('seed',runSeed);url.searchParams.set('floor',String(c.floor));url.searchParams.set('hero',hero);url.searchParams.set('rules',String(R.VERSION));try{await navigator.clipboard.writeText(url.href);$('copyStatus').textContent='Encounter link copied.';}catch{$('copyStatus').textContent=url.href;}};
window.addEventListener('resize',drawTrace);
const query=new URLSearchParams(location.search),requested=query.get('mode');if(modes.includes(requested))$('mode').value=requested;const requestedHero=query.get('hero');if(Object.hasOwn(heroes,requestedHero))$('character').value=requestedHero;modeChanged();if(!['campaign','daily'].includes($('mode').value)&&query.has('seed'))$('seed').value=query.get('seed').slice(0,64);if(query.has('floor')&&$('mode').value!=='daily')$('floor').value=query.get('floor');
// A shared historical daily link replays in Laboratory rather than silently changing its seed.
if(requested==='daily'&&query.has('seed')&&query.get('seed')!==day()){$('mode').value='daily';$('seed').value=query.get('seed').slice(0,64);setup('daily',$('seed').value,1);}else begin();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
