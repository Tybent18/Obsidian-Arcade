/* Original character, beast and environment art; effects never affect the seeded rules. */
globalThis.ChainboundVisuals=(()=>{
 'use strict';
 const heroes=['vanguard','mystic','architect'],regions=['ignis','aquaris','verdantia','tempest','abyssia','aether'];
 const $=id=>document.getElementById(id),asset=(name,kind)=>'visuals/'+name+'-'+kind+'.webp';
 let poseTimer,counterTimer,ultimateTimer,counterEnd;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function image(name,kind,cls){
  const img=document.createElement('img');img.className=cls;img.alt='';img.draggable=false;img.decoding='async';img.src=asset(name,kind);return img;
 }
 function reset(){
  for(const timer of [poseTimer,counterTimer,ultimateTimer,counterEnd])clearTimeout(timer);
  $('heroIcon').dataset.pose='idle';$('heroIcon').dataset.casts='0';$('enemyIcon').dataset.pose='idle';$('arena').dataset.phase='idle';
  $('ultimateArt').dataset.releases='0';$('ultimateArt').classList.remove('show');$('ultimateTitle').classList.remove('reveal');
 }
 function setup(hero,region,boss){
  reset();
  const key=heroes.includes(hero)?hero:heroes[0],world=regions[region]||regions[0],portrait=$('heroIcon'),foe=$('enemyIcon'),landscape=$('landscape'),cutin=$('ultimateImage');
  const idle=image(key,'idle','hero-idle'),action=image(key,'action','hero-action');
  idle.addEventListener('error',()=>{if(idle.isConnected)portrait.innerHTML=ChainboundArt.hero(key);},{once:true});
  action.addEventListener('error',()=>{if(action.isConnected)action.remove();},{once:true});
  portrait.replaceChildren(idle,action);portrait.dataset.hero=key;
  action.addEventListener('animationend',()=>{if(action.isConnected)portrait.dataset.pose='idle';});
  const monster=image(world,boss?'boss':'enemy','beast-sprite');
  monster.addEventListener('error',()=>{if(monster.isConnected)foe.innerHTML=ChainboundArt.enemy(region,boss);},{once:true});
  foe.replaceChildren(monster);foe.dataset.boss=String(!!boss);
  const bg=image(world,'arena','arena-image');bg.addEventListener('error',()=>{if(bg.isConnected)landscape.innerHTML=ChainboundArt.landscape(region);},{once:true});landscape.replaceChildren(bg);
  cutin.hidden=false;cutin.onerror=()=>{cutin.hidden=true;};cutin.src=asset(key,'ultimate');
 }
 function phase(name){const arena=$('arena');arena.dataset.phase='idle';void arena.offsetWidth;arena.dataset.phase=name;}
 function cast(type=0){
  const portrait=$('heroIcon');clearTimeout(poseTimer);clearTimeout(counterTimer);clearTimeout(counterEnd);
  $('enemyIcon').dataset.pose='idle';portrait.dataset.casts=String(Number(portrait.dataset.casts||0)+1);
  $('arena').dataset.element=String(type);
  portrait.dataset.pose='idle';void portrait.offsetWidth;portrait.dataset.pose='action';phase('hero');
  poseTimer=setTimeout(()=>{portrait.dataset.pose='idle';if($('arena').dataset.phase==='hero')phase('idle');},reduced()?120:680);
 }
 function counter(kind,taken,blocked,drained,isUltimate=false){
  clearTimeout(counterTimer);clearTimeout(counterEnd);
  const react=()=>{
   const foe=$('enemyIcon');foe.dataset.pose='idle';void foe.offsetWidth;foe.dataset.pose='attack';$('arena').dataset.counter=kind;phase('enemy');
   if(taken){ChainboundFX.float($('playerFloat'),'−'+taken,'damage');ChainboundFX.burst($('player'),3,5);$('player').classList.remove('hit');void $('player').offsetWidth;$('player').classList.add('hit');}
   else if(blocked){ChainboundFX.float($('playerFloat'),'BLOCK','shield');ChainboundFX.burst($('player'),1,4);}
   if(drained)$('arena').dataset.counter='siphon';
   counterEnd=setTimeout(()=>{foe.dataset.pose='idle';if($('arena').dataset.phase==='enemy')phase('idle');},500);
  };
  counterTimer=setTimeout(react,reduced()?0:isUltimate?2650:310);
 }
 function ultimate(type){cast(type);const el=$('ultimateArt');el.dataset.releases=String(Number(el.dataset.releases||0)+1);clearTimeout(ultimateTimer);el.classList.remove('show');void el.offsetWidth;el.classList.add('show');ultimateTimer=setTimeout(()=>el.classList.remove('show'),2600);}
 return Object.freeze({setup,reset,cast,counter,ultimate});
})();
