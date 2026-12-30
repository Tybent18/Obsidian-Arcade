// Shared arcade appearance preferences. Existing theme IDs remain compatible.
'use strict';
globalThis.ObsidianThemes=(()=>{
 const themes={
 obsidian:{name:'Obsidian Elite · Luxury',color:'#090b11'},
 cyber:{name:'Cyber Nexus · Cyberpunk',color:'#070b1b'},
 steam:{name:'Brass Frontier · Steampunk',color:'#211710'},
 future:{name:'Orbital Horizon · Futuristic',color:'#071b26'},
 retro:{name:'Retro Genesis · 80s Arcade',color:'#16101f'},
 aether:{name:'Aether Grove · Fantasy',color:'#101d17'},
 cosmic:{name:'Void Atlas · Cosmic',color:'#160d2c'},
 monolith:{name:'Monolith · Minimalist',color:'#111111'}
 };
 const tracks={retro:'Midnight Token Hall',cyber:'Neon Circuit',steam:'Clockwork Exchange',future:'Beyond the Stars',aether:'Glade of Lanterns',cosmic:'Across the Eventide',obsidian:'Black Diamond Lounge',monolith:'Museum After Hours'};
 const descriptions={retro:'Step into the glow of an eighties arcade.',cyber:'Play beneath the neon skyline.',steam:'Explore the clockwork gaming hall.',future:'Discover the orbital recreation deck.',aether:'Enter an enchanted woodland sanctuary.',cosmic:'Discover a gaming hall beyond the stars.',obsidian:'Enter the private obsidian lounge.',monolith:'Explore a gallery of interactive worlds.'};
 const key=v=>Object.hasOwn(themes,v)?v:'retro';
 function apply(v){v=key(v);document.documentElement.dataset.theme=v;const select=document.getElementById('theme');if(select)select.value=v;const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=themes[v].color;}
 function populate(){const select=document.getElementById('theme');if(!select)return;select.replaceChildren(...Object.entries(themes).map(([value,t])=>new Option(t.name,value)));}
 return Object.freeze({keys:Object.keys(themes),key,apply,populate,themes,tracks,descriptions});
})();
