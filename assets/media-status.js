'use strict';
globalThis.ObsidianMedia=Object.freeze({async status(url){try{const r=await fetch(url,{method:'HEAD',cache:'no-cache'});return r.ok?'available':[404,410].includes(r.status)?'unavailable':'unknown';}catch{return 'unknown';}}});
