'use strict';
// Shared exit route and fullscreen control, without modifying any simulation state.
(()=>{
 const $=id=>document.getElementById(id),doc=document.documentElement,body=document.body;
 const home='../../index.html'+(new URLSearchParams(location.search).get('tour')==='1'?'?tour=1':'');
 const full=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const make=(tag,label,cls)=>{const e=document.createElement(tag);e.className=cls;e.textContent=label;return e;};
 const exit=(compact=false)=>{const a=make('a',compact?'↩':'↩ Exit to arcade','arcade-exit');a.href=home;a.title='Exit to arcade';a.setAttribute('aria-label','Exit to arcade');return a;};
 const screenButtons=[];
 function fullscreen(compact=false,delegate=null){
  const b=make('button',compact?'⛶':'⛶ Fullscreen','arcade-fullscreen');b.type='button';b.title='Fullscreen';b.setAttribute('aria-label','Fullscreen');b.setAttribute('aria-pressed','false');
  screenButtons.push({b,compact,delegate});
  b.addEventListener('click',async()=>{
   if(delegate){$(delegate).click();return;}
   if(full()){const leave=document.exitFullscreen||document.webkitExitFullscreen;if(leave)await Promise.resolve(leave.call(document)).catch(()=>{});}
   else if(body.dataset.arcadeFullscreen==='true'){delete body.dataset.arcadeFullscreen;}
   else{try{const enter=doc.requestFullscreen||doc.webkitRequestFullscreen;if(!enter)throw Error('Unavailable');await enter.call(doc);}catch{body.dataset.arcadeFullscreen='true';}}
   update();document.dispatchEvent(new Event('arcadefullscreenchange'));
  });return b;
 }
 function update(){
  const expanded=!!full()||body.dataset.arcadeFullscreen==='true'||body.dataset.immersive==='true';
  body.dataset.arcadeExpanded=String(expanded);
  for(const {b,compact,delegate} of screenButtons){
   const active=!!full()||body.dataset.arcadeFullscreen==='true'||(delegate==='fullscreen'&&$('game')?.dataset.fullscreenMode==='native');
   const name=active?'Exit fullscreen':'Fullscreen';b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',name);b.title=body.dataset.arcadeFullscreen==='true'&&!full()?'Browser fullscreen unavailable — exit expanded view':name;if(!compact)b.textContent='⛶ '+(active&&!full()?'Exit expanded view':name);
  }
 }
 for(const nav of document.querySelectorAll('.arcade-nav')){
  const old=nav.querySelector('a');if(old){old.href=home;old.textContent='↩ Exit to arcade';old.setAttribute('aria-label','Exit to arcade');}
  // Hive already has a feature-tested fullscreen button in its menu.
  if(!$('worldFrame')){nav.append(fullscreen());nav.classList.add('arcade-shell-nav');
   const measure=()=>doc.style.setProperty('--arcade-nav-height',Math.ceil(nav.getBoundingClientRect().height)+'px');measure();if(typeof ResizeObserver==='function')new ResizeObserver(measure).observe(nav);window.addEventListener('resize',measure);
  }
 }
 const evo=$('worldHud');
 if(evo){const group=make('div','','arcade-world-actions');group.append(fullscreen(true,'worldFullscreen'),exit(true));evo.prepend(group);}
 const hive=$('hud');
 if($('worldFrame')&&hive){const group=make('div','','arcade-world-actions hive-world-actions');group.append(fullscreen(true,'fullscreen'),exit(true));hive.querySelector('.hud-main').append(group);}
 const spin=document.querySelector('.battle-header-actions');
 if(spin){const a=exit(true);a.id='battleExitArcade';spin.append(a);}
 document.addEventListener('fullscreenchange',update);document.addEventListener('webkitfullscreenchange',update);document.addEventListener('arcadefullscreenchange',update);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&body.dataset.arcadeFullscreen==='true'){delete body.dataset.arcadeFullscreen;update();document.dispatchEvent(new Event('arcadefullscreenchange'));}});
 // Gym sessions hide the usual navigation, so expose a dedicated escape route.
 if(spin){const gymTools=make('div','','arcade-gym-tools');gymTools.append(fullscreen(true),exit(true));body.append(gymTools);}
 update();
})();
