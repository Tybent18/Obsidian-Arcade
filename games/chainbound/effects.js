/* Lightweight, event-driven 2.5D effects. Visual randomness never changes the puzzle seed. */
globalThis.ChainboundFX=(()=>{
'use strict';
let canvas,ctx,frame=0,particles=[],last=0,ratio=1,w=0,h=0;
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const palette=['#ffad65','#85e7ff','#b4ffa3','#d6a7ff','#fff0a0'];
function init(el){canvas=el;ctx=canvas.getContext('2d');resize();if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});}
function resize(){if(!canvas)return;const r=canvas.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;
 ratio=Math.min(window.devicePixelRatio||1,Math.sqrt(4194304/(w*h)),4096/Math.max(w,h));
 const width=Math.ceil(w*ratio),height=Math.ceil(h*ratio);
 if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;if(ctx)ctx.setTransform(ratio,0,0,ratio,0,0);}
function clear(){if(frame)cancelAnimationFrame(frame);frame=0;particles=[];last=0;if(ctx)ctx.clearRect(0,0,w,h);}
function origin(target){const a=canvas.getBoundingClientRect(),b=target.getBoundingClientRect();return{x:b.left-a.left+b.width/2,y:b.top-a.top+b.height*.42};}
function burst(target,type,power=1){if(!ctx||reduced()||document.hidden)return;resize();const o=origin(target),count=Math.min(70,Math.round(12+power*3)),color=palette[type]||palette[0];for(let n=0;n<count;n++){const a=Math.random()*Math.PI*2,s=24+Math.random()*100+power*4;particles.push({x:o.x,y:o.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-14,age:0,life:.25+Math.random()*.45,r:1+Math.random()*2.5,color});}particles.push({x:o.x,y:o.y,age:0,life:.45,r:12,color,ring:true});if(particles.length>180)particles.splice(0,particles.length-180);if(!frame){last=performance.now();frame=requestAnimationFrame(draw);}}
function draw(now){frame=0;if(!ctx)return;const dt=Math.min(.05,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h);for(const p of particles){p.age+=dt;if(p.age>=p.life)continue;const a=1-p.age/p.life;ctx.globalAlpha=a;ctx.strokeStyle=p.color;ctx.fillStyle=p.color;if(p.ring){ctx.lineWidth=2*a;ctx.beginPath();ctx.arc(p.x,p.y,p.r+p.age*100,0,Math.PI*2);ctx.stroke();}else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=40*dt;ctx.shadowColor=p.color;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(p.x,p.y,p.r*a+.4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}}ctx.globalAlpha=1;particles=particles.filter(p=>p.age<p.life);if(particles.length)frame=requestAnimationFrame(draw);else ctx.clearRect(0,0,w,h);}
function float(el,text,kind){el.textContent=text;el.dataset.kind=kind;el.classList.remove('rise');void el.offsetWidth;el.classList.add('rise');}
function cutin(el,title){el.textContent=title;el.classList.remove('reveal');void el.offsetWidth;el.classList.add('reveal');}
return Object.freeze({init,clear,burst,float,cutin});
})();
