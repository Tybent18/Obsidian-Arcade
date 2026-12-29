/* Original fantasy creature and environment artwork for Hive Protocol.
   Four compact, transparent/opaque atlases; all gameplay remains in script.js. */
(function(root){
 "use strict";
 const species=["ant","bee","termite","wasp"],roles=["queen","worker","scout","guard","builder","medic"];
 const biomes=["meadow","forest","desert","marsh"];
 const props=["ant","bee","termite","wasp","royal","nursery","storage","engineering","food","resin","mineral","tunnel","thorns","pond","flower","gate"];
 const names=["creatures","props","surface","underground"],images={},states={},listeners=new Set();
 const assetRoot=root.HIVE_ASSET_ROOT||"visuals/";
 for(const name of names){
  states[name]="loading";
  const img=new Image();
  images[name]=img;
  img.onload=()=>{states[name]="ready";listeners.forEach(fn=>fn());};
  img.onerror=()=>{states[name]="failed";listeners.forEach(fn=>fn());};
  img.src=(root.HIVE_INLINE_ART||{})[name]||assetRoot+name+".webp";
 }
 function tile(ctx,name,col,row,w,h,x,y,dw,dh){
  if(states[name]!=="ready")return false;
  ctx.drawImage(images[name],col*w,row*h,w,h,x,y,dw,dh);
  return true;
 }
 function sprite(ctx,kind,role,x,y,size,flip=false){
  const col=roles.indexOf(role),row=species.indexOf(kind);
  if(col<0||row<0)return false;
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
  const ok=tile(ctx,"creatures",col,row,128,128,-size/2,-size/2,size,size);
  ctx.restore();return ok;
 }
 function prop(ctx,name,x,y,size){
  const i=props.indexOf(name);
  return i>=0&&tile(ctx,"props",i%4,Math.floor(i/4),136,136,x-size/2,y-size/2,size,size);
 }
 function terrain(ctx,biome,layer,w,h){
  const i=biomes.indexOf(biome);
  return i>=0&&tile(ctx,layer?"underground":"surface",i%2,Math.floor(i/2),576,432,0,0,w,h);
 }
 function status(){return {loaded:names.filter(n=>states[n]==="ready").length,failed:names.filter(n=>states[n]==="failed").length,total:names.length};}
 root.HiveArt=Object.freeze({sprite,prop,terrain,status,onChange:fn=>listeners.add(fn)});
})(globalThis);
