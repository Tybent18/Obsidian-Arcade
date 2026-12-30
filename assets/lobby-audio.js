'use strict';
// User-initiated playback only. One active loop; switching themes cannot stack tracks.
globalThis.ObsidianLobbyAudio=(()=>{
 function create({button,volume,status,getTheme,blocked,tourMode=false}){
  let wanted=false,active=null,theme='',generation=0;
  const saved=Number(ObsidianStorage.read('obsidian-preferences-v2',{})?.musicVolume);
  if(Number.isFinite(saved)&&saved>=0&&saved<=100)volume.value=String(saved);
  const title=()=>ObsidianThemes.tracks[getTheme()];
  function label(error=false){
   button.textContent=wanted?'♪ Audio on':'♪ Audio off';button.setAttribute('aria-pressed',String(wanted));
   status.textContent=(error?'Music unavailable · ':wanted?(blocked()?'Music paused · ':'Now playing · '):'♪ ')+title();
  }
  function pause(){generation++;active?.pause();}
  async function sync(){
   const id=++generation;
   if(!wanted||blocked()){active?.pause();label();return;}
   if(theme!==getTheme()||!active){active?.pause();theme=getTheme();active=new Audio('assets/music/'+theme+'.mp3');active.loop=true;active.preload='none';}
   const track=active;track.volume=Number(volume.value)/100;
   try{await track.play();if(id!==generation||!wanted||blocked()){if(track!==active||!wanted||blocked())track.pause();return;}label();}
   catch{if(id===generation){wanted=false;track.pause();label(true);}}
  }
  button.addEventListener('click',()=>{wanted=!wanted;sync();});
  volume.addEventListener('input',()=>{if(active)active.volume=Number(volume.value)/100;if(!tourMode){const prefs=ObsidianStorage.read('obsidian-preferences-v2',{})||{};ObsidianStorage.write('obsidian-preferences-v2',{...prefs,musicVolume:Number(volume.value)});}});
  function select(){if(active&&theme!==getTheme()){pause();active=null;}label();if(wanted)sync();}
  return Object.freeze({sync,select,pause});
 }
 return Object.freeze({create});
})();
