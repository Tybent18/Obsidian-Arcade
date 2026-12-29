/* Adapted from Evolutia's CSS world camera, preserving Hive's rectangular map. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HiveCamera=api;})(globalThis,function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function layout(width,height,worldW,worldH,center,mode='fill',zoom=1){
 const w=Math.max(1,width),h=Math.max(1,height);
 const fit=Math.min(w/worldW,h/worldH),cover=Math.max(w/worldW,h/worldH);
 const scale=mode==='fit'?fit:mode==='fill'?cover:fit*clamp(zoom,1,Math.max(2.8,cover/fit));
 const sw=worldW*scale,sh=worldH*scale;
 const x=sw<=w?(w-sw)/2:clamp(w/2-center.x*scale,w-sw,0);
 const y=sh<=h?(h-sh)/2:clamp(h/2-center.y*scale,h-sh,0);
 return {width:sw,height:sh,x,y,scale,zoom:scale/fit,centerX:(w/2-x)/scale,centerY:(h/2-y)/scale};
}
function toWorld(rect,x,y,worldW,worldH){return {x:(x-rect.left)/Math.max(1,rect.width)*worldW,y:(y-rect.top)/Math.max(1,rect.height)*worldH};}
return Object.freeze({layout,toWorld});
});
