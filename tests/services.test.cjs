const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function storage(initial={},search=''){const values=new Map(Object.entries(initial)),ctx={location:{search},URLSearchParams,localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}};vm.runInNewContext(fs.readFileSync('assets/storage.js','utf8'),ctx);return {s:ctx.ObsidianStorage,values};}
test('legacy preferences migrate, malformed data recovers, score stays compatible',()=>{const {s,values}=storage({'obsidian-preferences-v1':'{"theme":"cyber"}','obsidian-history-v1':'invalid','numeria-best-v1':'50'});assert.equal(s.read(s.keys.preferences,{}).theme,'cyber');assert.ok(values.has(s.keys.preferences));assert.equal(s.read(s.keys.history,[]).length,0);assert.equal(s.read(s.keys.numeriaBest,0),50);assert.equal(s.write(s.keys.numeriaBest,-1),false);});
test('tour does not read, write or reset real user data',()=>{const {s,values}=storage({'numeria-best-v1':'50'},'?tour=1');assert.equal(s.read(s.keys.numeriaBest,0),0);assert.equal(s.write(s.keys.numeriaBest,10),false);assert.equal(s.reset(),false);assert.equal(values.get(s.keys.numeriaBest),'50');});
test('reset only touches arcade keys',()=>{const {s,values}=storage({'numeria-best-v1':'50','other-app':'keep'});assert.equal(s.reset(),true);assert.equal(values.has(s.keys.numeriaBest),false);assert.equal(values.get('other-app'),'keep');});
test('media distinguishes available, missing and unknown',async()=>{for(const [response,want] of [[{ok:true,status:200},'available'],[{ok:false,status:404},'unavailable'],[{ok:false,status:503},'unknown'],[null,'unknown']]){const ctx={fetch:async()=>{if(!response)throw Error('offline');return response;}};vm.runInNewContext(fs.readFileSync('assets/media-status.js','utf8'),ctx);assert.equal(await ctx.ObsidianMedia.status('demo.mp4'),want);}});

test('Chainbound v2 progression starts fresh without deleting v1 saves',()=>{const {s,values}=storage({'chainbound-progress-v1':'{"unlocked":72,"best":999}'});assert.equal(s.read(s.keys.chainboundProgressV2,{unlocked:1,best:0}).unlocked,1);assert.equal(s.read(s.keys.chainboundProgress,{}).unlocked,72);assert.equal(s.write(s.keys.chainboundProgressV2,{unlocked:2,best:100}),true);assert.equal(values.get(s.keys.chainboundProgress),'{"unlocked":72,"best":999}');});


test('Evolutia saves participate in the arcade reset and tour protection',()=>{const key='evolutia-life-v2',raw=JSON.stringify({version:2,seed:'world'});const normal=storage({[key]:raw,'other-app':'retain'});assert.equal(normal.s.read(normal.s.keys.evolutiaLife,{}).version,2);assert.ok(normal.s.reset());assert.ok(!normal.values.has(key));assert.equal(normal.values.get('other-app'),'retain');const tour=storage({[key]:raw},'?tour=1');assert.equal(tour.s.read(tour.s.keys.evolutiaLife,null),null);assert.equal(tour.s.reset(),false);assert.equal(tour.values.get(key),raw);});

test('Paradox medal records validate, reset and remain isolated in tour mode',()=>{
 const key='paradox-medals-v2',data={'campaign:0':{medal:3,moves:2}},raw=JSON.stringify(data);
 const normal=storage({[key]:raw,'other-app':'keep'});assert.equal(normal.s.read(normal.s.keys.paradoxMedals,{})['campaign:0'].medal,3);
 assert.equal(normal.s.write(key,{'campaign:0':{medal:4,moves:2}}),false);
 assert.equal(normal.s.reset(),true);assert.equal(normal.values.has(key),false);assert.equal(normal.values.get('other-app'),'keep');
 const tour=storage({[key]:raw},'?tour=1');assert.equal(Object.keys(tour.s.read(key,{})).length,0);assert.equal(tour.s.write(key,data),false);assert.equal(tour.values.get(key),raw);
});

test('Paradox V3 progress persists economy, all campaign medals, and tour/reset isolation',()=>{
 const p=require('../games/paradox/progress.js').fresh({'campaign:0':{medal:3,moves:2}});
 p.medals['campaign:999']={medal:3,moves:12};p.medals['daily:2026-12-29:50']={medal:1,moves:6};p.hints['campaign:999']=3;p.credits=7;
 const key='paradox-progress-v3',raw=JSON.stringify(p),legacy='{"campaign:0":{"medal":3,"moves":2}}',normal=storage({'paradox-medals-v2':legacy});
 assert.ok(normal.s.write(normal.s.keys.paradoxProgressV3,p));assert.equal(normal.s.read(key,{}).credits,7);assert.equal(normal.s.read(key,{}).hints['campaign:999'],3);assert.equal(normal.s.write(key,{...p,credits:-1}),false);
 const tour=storage({[key]:raw},'?tour=1');assert.equal(tour.s.read(key,null),null);assert.equal(tour.s.write(key,p),false);assert.equal(tour.values.get(key),raw);
 assert.ok(normal.s.reset());assert.ok(!normal.values.has(key));assert.ok(!normal.values.has('paradox-medals-v2'));
});

test('Numeria V3 checkpoint profile validates, preserves legacy best, and honors tour/reset',()=>{
 const P=require('../games/numeria/progress.js'),p=P.fresh(81);P.reward(p,'campaign:1',1,3,100);const key='numeria-progress-v3',raw=JSON.stringify(p),normal=storage({'numeria-best-v1':'81'});
 assert.ok(normal.s.write(normal.s.keys.numeriaProgressV3,p));assert.equal(normal.s.read(key,null).unlocked,2);assert.equal(normal.s.write(key,{...p,credits:-10}),false);
 const tour=storage({[key]:raw},'?tour=1');assert.equal(tour.s.read(key,null),null);assert.equal(tour.s.write(key,p),false);assert.equal(tour.values.get(key),raw);
 assert.ok(normal.s.reset());assert.equal(normal.values.has(key),false);assert.equal(normal.values.has('numeria-best-v1'),false);
});
