'use strict';
globalThis.ObsidianMedia=Object.freeze({
 async status(url){try{const r=await fetch(url,{method:'HEAD',cache:'no-cache'});return r.ok?'available':[404,410].includes(r.status)?'unavailable':'unknown';}catch{return 'unknown';}},
 async catalog(){
  const get=async url=>{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(url+' unavailable');return r.json();};
  const [items,manifest]=await Promise.all([get('showcases.json'),get('demos/recordings.json').catch(()=>null)]);
  const versioned=(url,rev)=>url&&rev?url+(url.includes('?')?'&':'?')+'rev='+encodeURIComponent(rev):url;
  return new Map(items.map(v=>{
   const record=manifest?.recordings?.find(r=>r.slug===v.slug);
   const current=!!record&&(!v.version||record.version===v.version);
   const rev=current?manifest.sourceCommit?.slice(0,12):null;
   return [v.slug,{...v,current,seconds:record?.seconds,video:versioned(v.video,rev),poster:versioned(v.poster,rev),preview:versioned(v.preview,rev)}];
  }));
 }
});
