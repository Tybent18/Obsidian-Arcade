/* Approved original Chainbound artwork. Rendering only: no puzzle state or RNG. */
globalThis.ChainboundVisuals=(()=>{
 'use strict';
 const heroes=['vanguard','mystic','architect'],regions=['ignis','aquaris','verdantia','tempest','abyssia','aether'];
 const $=id=>document.getElementById(id);
 const asset=(name,kind)=>'visuals/'+name+'-'+kind+'.webp';
 let poseTimer,ultimateTimer;
 function image(name,kind,cls){
  const img=document.createElement('img');
  img.className=cls;img.alt='';img.draggable=false;img.decoding='async';img.src=asset(name,kind);
  return img;
 }
 function reset(){
  clearTimeout(poseTimer);clearTimeout(ultimateTimer);
  $('heroIcon').dataset.pose='idle';
  $('ultimateArt').classList.remove('show');
  $('ultimateTitle').classList.remove('reveal');
 }
 function setup(hero,region){
  reset();
  const key=heroes.includes(hero)?hero:heroes[0],world=regions[region]||regions[0];
  const portrait=$('heroIcon'),landscape=$('landscape'),cutin=$('ultimateImage');
  const idle=image(key,'idle','hero-idle'),action=image(key,'action','hero-action');
  idle.addEventListener('error',()=>{if(idle.isConnected)portrait.innerHTML=ChainboundArt.hero(key);},{once:true});
  action.addEventListener('error',()=>{if(action.isConnected)action.remove();},{once:true});
  portrait.replaceChildren(idle,action);portrait.dataset.hero=key;
  const bg=image(world,'arena','arena-image');
  bg.addEventListener('error',()=>{if(bg.isConnected)landscape.innerHTML=ChainboundArt.landscape(region);},{once:true});
  landscape.replaceChildren(bg);
  cutin.hidden=false;
  cutin.onerror=()=>{cutin.hidden=true;};
  cutin.src=asset(key,'ultimate');
 }
 function cast(){
  const portrait=$('heroIcon');
  if(!portrait.querySelector('.hero-action'))return;
  clearTimeout(poseTimer);
  portrait.dataset.pose='action';
  poseTimer=setTimeout(()=>{portrait.dataset.pose='idle';},520);
 }
 function ultimate(){
  cast();
  const el=$('ultimateArt');
  clearTimeout(ultimateTimer);
  el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
  ultimateTimer=setTimeout(()=>el.classList.remove('show'),2600);
 }
 return Object.freeze({setup,reset,cast,ultimate});
})();
