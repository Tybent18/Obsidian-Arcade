/* Coordinate transforms for the immersive field. Shared with deterministic tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EvolutiaCamera=api;})(globalThis,function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function layout(width,height,player,mode='follow'){
 const w=Math.max(1,width),h=Math.max(1,height),fit=mode==='fit',size=fit?Math.min(w,h):Math.max(w,h);
 return {size,x:fit?(w-size)/2:clamp(w/2-player.x*size,w-size,0),y:fit?(h-size)/2:clamp(h/2-player.y*size,h-size,0)};
}
function toWorld(rect,x,y){return {x:clamp((x-rect.left)/Math.max(1,rect.width),0,1),y:clamp((y-rect.top)/Math.max(1,rect.height),0,1)};}
function regionLayout(width,height,player,mode,scale,edges={}){
 if(mode==='fit')return layout(width,height,player,mode);
 const w=Math.max(1,width),h=Math.max(1,height),size=Math.max(w,h)*scale,centerX=w/2-player.x*size,centerY=h/2-player.y*size;
 return {size,x:clamp(centerX,edges.east?-size:w-size,edges.west?w/2:0),y:clamp(centerY,edges.south?-size:h-size,edges.north?h/2:0)};
}
return Object.freeze({layout,toWorld,regionLayout});
});
