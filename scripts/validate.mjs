import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const exists=p=>existsSync(new URL(p,root));
const games=JSON.parse(read('games.json')), media=JSON.parse(read('showcases.json'));
const unique=(items,label)=>{const seen=new Set();for(const g of items){assert.match(g.slug,/^[a-z0-9-]+$/);assert(!seen.has(g.slug),label+' duplicate '+g.slug);seen.add(g.slug);}};
const checkJs=p=>{assert(exists(p),'Missing '+p);const r=spawnSync(process.execPath,['--check',fileURLToPath(new URL(p,root))],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);};
unique(games,'Game');unique(media,'Media');
assert.deepEqual(games.map(g=>g.title),games.map(g=>g.title).sort((a,b)=>a.localeCompare(b,'en')));
for(const g of games){
  for(const key of ['title','genre','category','description','controls','technical','version','path','original','cover','demo'])assert(typeof g[key]==='string'&&g[key],g.slug+' missing '+key);
  assert.equal(g.path,'games/'+g.slug+'/index.html');
  for(const p of [g.path,'games/'+g.slug+'/style.css',g.cover,g.demo])assert(exists(p),p);
  checkJs('games/'+g.slug+'/script.js');
  const m=media.find(v=>v.slug===g.slug);assert(m&&m.video===g.demo&&m.cover===g.cover&&m.details==='index.html?game='+g.slug,'Registry mismatch '+g.slug);
}
assert.equal(media.filter(v=>v.details).length,games.length);
for(const slug of ['arcade-interface','arcade-collection'])assert(media.some(v=>v.slug===slug));
for(const v of media){for(const p of [v.video,v.cover,v.preview])assert(typeof p==='string'&&exists(p),'Missing media '+p);assert(statSync(new URL(v.video,root)).size>0);const gif=readFileSync(new URL(v.preview,root));assert(/^GIF8[79]a$/.test(gif.subarray(0,6).toString()),'Invalid GIF '+v.preview);assert(gif.length<=3000000,'Oversized GIF '+v.preview);}
for(const theme of ['retro','cyber','steam','future','aether','cosmic','obsidian','monolith']){
 for(const p of ['assets/worlds/'+theme+'.webp','assets/music/'+theme+'.mp3'])assert(exists(p)&&statSync(new URL(p,root)).size>1000,'Missing theme asset '+p);
}
const manifest=JSON.parse(read('demos/recordings.json'));
assert.equal(manifest.method,'Playwright Chromium browser gameplay');
assert.equal(manifest.audio,'none');
assert.match(manifest.sourceCommit,/^[a-f0-9]{40}$/);
assert.equal(manifest.recordings.length,media.length);
for(const v of media){
  const captured=manifest.recordings.find(r=>r.slug===v.slug);
  assert(captured&&captured.seconds>4,'Missing/short recording '+v.slug);
  assert.equal(captured.bytes,statSync(new URL(v.video,root)).size,'Video provenance mismatch '+v.slug);
  assert.equal(captured.version,games.find(g=>g.slug===v.slug)?.version??null,'Stale recording '+v.slug);
  assert(v.poster&&exists(v.poster),'Missing poster '+v.slug);
  const image=readFileSync(new URL(v.poster,root));
  assert(image[0]===0xff&&image[1]===0xd8,'Invalid JPEG poster '+v.slug);
}
for(const f of ['rules.js','progress.js'])checkJs('games/numeria/'+f);
for(const name of ['characters','kingdoms']){const p='games/numeria/visuals/'+name+'.webp';assert(exists(p),'Missing Numeria artwork '+p);const bytes=readFileSync(new URL(p,root));assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Invalid Numeria WebP '+p);assert(bytes.length<=300000,'Oversized Numeria artwork '+p);}
checkJs('games/hive-protocol/art.js');checkJs('games/hive-protocol/camera.js');
for(const name of ['creatures','props','surface','underground']){const p='games/hive-protocol/visuals/'+name+'.webp';assert(exists(p),'Missing Hive artwork '+p);const bytes=readFileSync(new URL(p,root));assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Invalid Hive WebP '+p);assert(bytes.length<=300000,'Oversized Hive artwork '+p);}
for(const p of ['games/chainbound/rules.js','games/chainbound/art.js','games/chainbound/effects.js','games/chainbound/visuals.js'])checkJs(p);
for(const [names,kinds] of [[['vanguard','mystic','architect'],['idle','action','ultimate']],[['ignis','aquaris','verdantia','tempest','abyssia','aether'],['arena','enemy','boss']]])for(const name of names)for(const kind of kinds){const p='games/chainbound/visuals/'+name+'-'+kind+'.webp';assert(exists(p),'Missing artwork '+p);const bytes=readFileSync(new URL(p,root));assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Invalid WebP '+p);assert(bytes.length<=350000,'Oversized artwork '+p);}
for(const p of ['ecosystem.js','homestead.js','expanse.js','rules.js','camera.js','world.js'])checkJs('games/evolutia/'+p);
for(const [kind,names] of [['creature',['origin','aquatic','aerial','terrestrial','botanical','sensory','social','cognition','hybrid','adult-aquatic','adult-aerial','adult-terrestrial','adult-botanical','adult-sensory','adult-social','adult-cognition','adult-hybrid','adult-grovewing']],['habitat',['meadow','forest','coast','dunes','mountain','cavern','sky','ruins','sanctuary']]])for(const name of names){const p='games/evolutia/visuals/'+kind+'-'+name+'.webp';assert(exists(p),'Missing Evolutia artwork '+p);const bytes=readFileSync(new URL(p,root));assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Invalid WebP '+p);assert(bytes.length<=150000,'Oversized Evolutia artwork '+p);}
for(const [kind,names] of [['sprite',['origin','aquatic','aerial','terrestrial','botanical','sensory','social','cognition','moonveil','reefstar','bloomhart','sunshard']],['field',['meadow','forest','coast','dunes','mountain','cavern','sky','ruins','sanctuary']],['prop',['garden','pond','perch','lantern','guest','mosaic','berries','spring','branches']]])for(const name of names){const p='games/evolutia/visuals/'+kind+'-'+name+'.webp';assert(exists(p),'Missing living world artwork '+p);const bytes=readFileSync(new URL(p,root));assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Invalid WebP '+p);assert(bytes.length<=150000,'Oversized living world artwork '+p);}
for(const [kind,names] of [['terrain',['meadow','forest','coast','dunes','mountain','cavern','sky','ruins']],['station',['kitchen','lodge','hatchery','grove']],['scenic',['meadow','forest','coast','dunes','mountain','cavern','sky','ruins','waterfall','bridge','marker','stones']]])for(const name of names){const p='games/evolutia/visuals/'+kind+'-'+name+'.webp';assert(exists(p),'Missing expanded-world artwork '+p);const bytes=readFileSync(new URL(p,root));assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Invalid WebP '+p);assert(bytes.length<=150000,'Oversized expanded-world artwork '+p);}
for(const p of ['assets/arcade.js','assets/showcase.js','assets/game-launch.js','assets/storage.js','assets/media-status.js','assets/themes.js','assets/lobby-audio.js','assets/game-shell.js'])checkJs(p);
for(const p of ['README.md','docs/GAMES.md','docs/DEVELOPMENT.md','docs/DEPLOYMENT.md','docs/MEDIA.md','demos/README.md']){
  for(const match of read(p).matchAll(/\]\(([^)\s]+)\)/g)){const target=match[1];if(/^(https?:|#|mailto:)/.test(target))continue;const url=new URL(target,new URL(p,root));url.hash='';assert(existsSync(url),'Broken link '+p+' -> '+target);}
}
for(const file of ['rules.js','catalog-data.js','catalog.js','progress.js'])checkJs('games/paradox/'+file);
const {default:ParadoxRules}=await import('../games/paradox/rules.js'),{default:ParadoxCatalog}=await import('../games/paradox/catalog.js');
const uniqueParadox=new Set();
for(const p of [...Array.from({length:ParadoxCatalog.COUNT},(_,i)=>ParadoxCatalog.level(i)),...Array.from({length:ParadoxCatalog.DAILIES},(_,i)=>ParadoxCatalog.daily(i))]){
 assert(ParadoxRules.validRows(p.rows),'Invalid Paradox board');const id=p.rows.join('');assert(!uniqueParadox.has(id),'Duplicate Paradox board');uniqueParadox.add(id);
 const l=ParadoxRules.parse(p.rows),path=ParadoxRules.solve(l,ParadoxRules.start(l));assert(path&&path.length===p.par,'Unsolvable or invalid par: '+p.name);
}
assert.equal(uniqueParadox.size,1051);console.log('Paradox: verified 1,000 campaign and 51 distinct daily levels.');
console.log('Validated '+games.length+' games, '+media.length+' showcases, local documentation links and JavaScript syntax.');


