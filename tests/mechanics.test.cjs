const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Evaluate the actual game functions before their browser event-loop setup.
function run(game,marker,body){
 const src=fs.readFileSync('games/'+game+'/script.js','utf8'),i=src.indexOf(marker);assert.ok(i>=0,'Missing seam: '+game);
 const nodes=new Map();
 function element(){return {value:'',children:[],style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},appendChild(x){this.children.push(x);return x;},append(...xs){this.children.push(...xs);},replaceChildren(...xs){this.children=xs;},querySelectorAll(){return this.children;},addEventListener(){},setAttribute(){},getContext(){return {};}};}
 const document={readyState:'complete',getElementById(id){if(!nodes.has(id)){const n=element();if(id==='character')n.value='vanguard';if(id==='build')n.value='attack';nodes.set(id,n);}return nodes.get(id);},createElement:element,createTextNode:x=>x,querySelectorAll:()=>[],querySelector:element};
 let seed=42;const math=Object.create(Math);math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const context={document,assert,Math:math,URLSearchParams,location:{search:''},localStorage:{getItem:()=>null,setItem(){}},ObsidianStorage:{keys:{numeriaBest:'numeria-best-v1'},read:()=>0,write(){}},window:{addEventListener(){}},requestAnimationFrame(){}};
 const end=game==='evolutia'?'} init();})();':'} init();';
 vm.runInNewContext(src.slice(0,i)+body+'\n'+end,context,{timeout:5000,filename:game});
}
const CB=require('../games/chainbound/rules.js');
test('Chainbound adjacency, valid chains, combos, refill and available moves',()=>{
 assert.equal(CB.adjacent(4,5,5),false);assert.equal(CB.adjacent(0,6,5),true);
 assert.equal(CB.multiplier(3),1);assert.equal(CB.multiplier(4),1.5);assert.equal(CB.multiplier(6),2);
 const b=Array(25).fill(0);b[1]=1;assert.equal(CB.validChain(b,[0,1],5),false);assert.equal(CB.validChain(b,[0,6],5),true);assert.equal(CB.validChain(b,[0,6,0],5),false);
 const next=CB.refill(Array.from({length:25},(_,i)=>i%5),[0,5],5,CB.rng('test'));assert.equal(next.length,25);assert.equal(next[20],0);assert.ok(CB.findMove(next,5));
});
test('Chainbound v2: 72 combat stages and 1200 deterministic seeded encounters',()=>{
 const sizes=new Set(),missions=new Set();let last=0;
 for(let floor=1;floor<=72;floor++){
  const c=CB.config('campaign','awakening',floor);assert.equal(c.region,Math.floor((floor-1)/12));assert.equal(c.boss,floor%12===0);
  assert.equal(c.objective,c.boss?'boss':'combat');assert.equal(c.moveLimit,null);assert.ok(c.enemyMax>0&&c.heroMax>0);
  const regular=CB.config('campaign','awakening',Math.max(1,floor-1));if(!c.boss&&floor%12!==1)assert.ok(c.enemyMax>=regular.enemyMax);
  sizes.add(c.size);missions.add(c.mission.kind);
 }
 assert.equal(missions.size,4);assert.equal(sizes.size,3);
 for(const mode of ['campaign','endless','daily','laboratory'])for(let i=1;i<=300;i++){
  const c=CB.config(mode,'seed-'+i,i),a=CB.generate(c),b=CB.generate(c);assert.deepEqual(a.board,b.board);assert.equal(a.board.length,c.size*c.size);
  assert.ok(a.board.every(x=>Number.isInteger(x)&&x>=0&&x<5));assert.ok(CB.findMove(a.board,c.size));
  for(const type of [0,1])assert.ok(a.board.some((v,j)=>v===type&&a.board.some((w,k)=>w===type&&CB.adjacent(j,k,c.size))));
  const move=CB.findMove(a.board,c.size);
  assert.deepEqual(CB.refill(a.board,move,c.size,a.random,c.pressure),CB.refill(b.board,move,c.size,b.random,c.pressure));
 }
 const extreme=CB.config('endless','seed',Number.MAX_SAFE_INTEGER);assert.equal(extreme.floor,Number.MAX_SAFE_INTEGER);assert.ok(Number.isFinite(extreme.enemyMax)&&extreme.enemyMax>0);
});
test('Chainbound difficulty curve, telegraphs and optional reward rules',()=>{
 const early=CB.config('campaign','awakening',1),last=CB.config('campaign','awakening',72);
 assert.ok(last.enemyMax>=early.enemyMax*8);assert.ok(last.attack>=early.attack*3);assert.ok(last.heroMax>early.heroMax);
 for(const hero of ['vanguard','mystic','architect']){
  assert.ok(CB.chainEffect(early,hero,0,5).amount<early.enemyMax);
  assert.ok(CB.ultimateEffect(last,hero).damage<last.enemyMax/4);
 }
 assert.equal(CB.intent(last,2,last.enemyMax).kind,'guard');assert.equal(CB.intent(last,2,last.enemyMax).guard,.40);
 assert.ok(CB.intent(last,3,last.enemyMax).damage>CB.intent(last,0,last.enemyMax).damage);
 assert.ok(CB.intent(last,0,last.enemyMax/2).damage>CB.intent(last,0,last.enemyMax).damage);
 assert.ok(CB.intent(last,4,last.enemyMax).drain>0);
 const m={kind:'variety',target:3};let s={mask:0,progress:0};for(const type of [0,0,1,2])s=CB.advanceMission(m,s,type,2);assert.equal(s.progress,3);
 assert.equal(CB.advanceMission({kind:'combo',target:5},{mask:0,progress:0},1,6).progress,5);
 assert.equal(CB.advanceMission({kind:'collect',element:3,target:5},{mask:0,progress:0},1,5).progress,0);
 let easy=0,hard=0;for(let i=0;i<100;i++){
  const c=CB.config('laboratory','pressure-'+i,72),count=b=>b.reduce((sum,v,k)=>sum+b.filter((w,j)=>j>k&&v===w&&CB.adjacent(k,j,c.size)).length,0);
  easy+=count(CB.generate({...c,pressure:0}).board);hard+=count(CB.generate(c).board);
 }
 assert.ok(hard<easy,'advanced boards should reduce automatic neighboring matches');
});
const EV=require('../games/evolutia/rules.js');
function perfect(c){return c.rounds.map(r=>c.kind==='memory'?r.sequence:c.kind==='timing'?r.center:r.answer);}
function playLife(s,a){const c=EV.challenge(s,a);assert.ok(c,'available '+a);const result=EV.complete(s,c,perfect(c));assert.equal(result.success,true);assert.equal(result.hits,3);return result;}
test('Evolutia: seven adaptation families, 8/24 thresholds, hybrid, and inherited traits do not count as imprints',()=>{
 const s=EV.fresh();assert.equal(EV.traitKeys.length,7);assert.equal(EV.total(s),0);
 s.traits.aquatic=7;EV.evolve(s);assert.equal(s.tier,0);s.traits.aquatic++;EV.evolve(s);assert.equal(s.tier,1);assert.equal(EV.formName(s),'Tidefin');
 s.traits.aquatic=12;s.traits.aerial=12;EV.evolve(s);assert.equal(s.tier,2);assert.equal(EV.artKey(s),'hybrid');assert.match(EV.formName(s),/Chimera/);
 const h=EV.fresh();h.inherited.aerial=8;EV.evolve(h);assert.equal(h.tier,0);assert.equal(EV.total(h),0);assert.ok(EV.unlocked(h,'sky'));
 for(const k of EV.traitKeys){const q=EV.fresh();q.traits[k]=24;EV.evolve(q);assert.equal(q.tier,2);assert.equal(EV.artKey(q),k);assert.equal(EV.portraitKey(q),'adult-'+k);assert.equal(EV.formName(q),EV.traits[k].adult);}
});
test('Evolutia: deterministic playable challenges, outcomes and no duplicate rewards',()=>{
 const s=EV.fresh('test-seed');const c=EV.challenge(s,'forage');assert.deepEqual(c,EV.challenge(s,'forage'));assert.equal(c.rounds.length,3);
 const original=s.food;assert.equal(EV.complete(s,c,perfect(c)).imprints,3);assert.equal(s.traits.botanical,3);assert.ok(s.food>original);assert.ok(s.discoveries.includes('meadow'));assert.equal(EV.complete(s,c,perfect(c)),null);
 const c2=EV.challenge(s,'forage');assert.notEqual(c.id,c2.id);const failed=c2.rounds.map(r=>(r.answer+1)%3),n=EV.total(s);assert.equal(EV.complete(s,c2,failed).success,false);assert.equal(EV.total(s),n);assert.ok(s.vitality<100);
 for(const h of ['forest','coast']){assert.ok(EV.travel(s,h));const a=h==='forest'?'echo':'swim';const x=EV.challenge(s,a);assert.equal(x.kind,h==='forest'?'memory':'route');for(let i=0;i<3;i++)assert.ok(EV.correct(x,i,perfect(x)[i]));}
 EV.travel(s,'meadow');const wind=EV.challenge(s,'wind');assert.equal(wind.kind,'timing');assert.ok(EV.correct(wind,0,wind.rounds[0].center));assert.ok(!EV.correct(wind,0,0));
});
test('Evolutia: activity and habitat gates, needs, personality, day cycle and persistent shelter',()=>{
 const s=EV.fresh('world');assert.equal(EV.unlocked(s,'sky'),false);assert.equal(EV.travel(s,'dunes'),false);assert.equal(EV.available(s,'garden'),false);
 playLife(s,'forage');playLife(s,'forage');assert.ok(EV.available(s,'garden'));assert.equal(EV.dominantPersonality(s),'cautious');assert.equal(EV.preferred(s),'forage');
 EV.travel(s,'forest');playLife(s,'climb');playLife(s,'climb');assert.ok(EV.unlocked(s,'dunes'));assert.ok(EV.unlocked(s,'mountain'));assert.equal(s.day,2);assert.ok(s.materials>=3);
 assert.ok(EV.care(s,'build'));assert.equal(s.shelter,1);const before=s.stamina;EV.care(s,'rest');assert.ok(s.stamina>before);s.nourishment=0;assert.equal(EV.challenge(s,'climb'),null);assert.ok(EV.care(s,'feed'));assert.ok(s.nourishment>0);
 s.traits.sensory=4;s.traits.aerial=8;s.traits.cognition=4;assert.ok(EV.unlocked(s,'cavern'));assert.ok(EV.unlocked(s,'sky'));assert.ok(EV.unlocked(s,'ruins'));assert.equal(Object.keys(EV.habitats).length,8);
});
test('Evolutia: a complete non-combat life cycle and bounded inheritance',()=>{
 const s=EV.fresh('family','Aster');assert.equal(EV.canInherit(s),false);
 function task(h,a){EV.travel(s,h);if(s.stamina<30)EV.care(s,'rest');if(s.nourishment<25)EV.care(s,'feed');playLife(s,a);}
 for(let i=0;i<3;i++)task('meadow','forage');for(let i=0;i<3;i++)task('forest','climb');for(let i=0;i<2;i++)task('coast','swim');
 assert.equal(EV.total(s),24);assert.equal(s.tier,2);assert.equal(s.discoveries.length,3);assert.ok(EV.care(s,'build'));assert.ok(EV.canInherit(s));
 const child=EV.offspring(s,'Iris');assert.equal(child.name,'Iris');assert.equal(child.generation,2);assert.equal(child.tier,0);assert.equal(EV.total(child),0);assert.equal(child.lineage[0].name,'Aster');assert.ok(child.codex.includes(EV.formName(s)));assert.equal(child.shelter,1);assert.ok(Object.values(child.inherited).some(n=>n>0));assert.equal(EV.offspring(child,'No'),null);
 const copy=EV.sanitize(JSON.parse(JSON.stringify(child)));assert.deepEqual(copy,child);assert.equal(EV.sanitize({version:1}).tier,0);
});
test('Hive Protocol resource transfer, role preference, trail decay and victory',()=>run('hive-protocol',' document.querySelectorAll("[data-mode]").forEach(b=>b.onclick',`
 renderUI=()=>{};reset();const c=colonies[0],a=agents.find(a=>a.c===c&&a.role==='worker');a.x=c.x;a.y=c.y;a.carry=5;const stock=c.stock;worker(a,.05);assert.equal(c.stock,stock+5);assert.equal(a.carry,0);c.mode='scout';assert.equal(roleToBirth(c),'scout');
 c.trail[0]=10;update(.05);assert.ok(c.trail[0]<10&&c.trail[0]>0);assert.ok(colonies.every(c=>c.stock>=0));colonies[1].hp=-1;update(.05);assert.match(result,/VICTORY/);
`));
const NR=require('../games/numeria/rules.js'),NP=require('../games/numeria/progress.js');
test('Numeria exact arithmetic across ten mathematical kingdoms',()=>{
 const {rat,calc,kingdoms:k,evaluate,prime,square}=NR;
 assert.deepEqual(calc(rat(8),rat(2),'÷',k[1]),rat(4));assert.equal(calc(rat(7),rat(2),'÷',k[1]),null);
 assert.equal(calc(rat(2),rat(8),'−',k[0]),null);assert.deepEqual(calc(rat(2),rat(8),'−',k[2]),rat(-6));
 assert.deepEqual(calc(rat(-4),rat(-3),'×',k[2]),rat(12));
 assert.deepEqual(calc(rat(1,3),rat(1,6),'+',k[3]),rat(1,2));assert.deepEqual(calc(rat(3,4),rat(2,5),'÷',k[3]),rat(15,8));assert.equal(calc(rat(1),rat(0),'÷',k[3]),null);
 assert.equal(prime(1),false);assert.equal(prime(97),true);assert.equal(prime(91),false);assert.ok(square(49));
 assert.deepEqual(calc(rat(2),rat(3),'^',k[5]),rat(8));assert.equal(calc(rat(9),rat(3),'^',k[5]),null);
 assert.deepEqual(calc(rat(27),rat(3),'√',k[5]),rat(3));assert.equal(calc(rat(7),rat(2),'√',k[5]),null);
 assert.deepEqual(calc(rat(-7),rat(3),'mod',k[6]),rat(2));assert.equal(calc(rat(7),rat(0),'mod',k[6]),null);
 assert.deepEqual(calc(rat(5),rat(3),'Triangle',k[7]),rat(15,2));assert.deepEqual(calc(rat(4),rat(7),'Perim',k[7]),rat(22));
 assert.deepEqual(calc(rat(7),rat(2),'x+',k[8]),rat(-5));assert.deepEqual(calc(rat(3),rat(7),'x×',k[8]),rat(7,3));
 assert.deepEqual(calc(rat(5),rat(3),'x÷',k[8]),rat(15));assert.equal(calc(rat(0),rat(4),'x÷',k[8]),null);
 assert.deepEqual(evaluate([rat(2),rat(3),rat(4)],[0,1,2],['+','×'],k[9]).result,rat(20));assert.equal(evaluate([rat(2),rat(3)],[0,0],['+'],k[9]),null);
});
test('Numeria campaign, boss schedule, all 1,000 generated hands and 51 daily trials are attainable',()=>{
 const seen=new Set();
 for(let stage=1;stage<=100;stage++){const c=NR.config('campaign',stage),rng=NR.rng('stage-'+stage);assert.equal(c.region,Math.floor((stage-1)/10));assert.equal(c.boss,stage%10===0);seen.add(c.k.name);
  for(let j=0;j<10;j++){const h=NR.hand(c.k,rng),s=NR.target(h,c.k,rng,c.chain),sol=NR.solve(h,c.k,s.result,c.chain);assert.ok(sol);assert.ok(NR.equal(NR.evaluate(h,sol.picks,sol.ops,c.k).result,s.result));}}
 assert.equal(seen.size,10);
 const epoch=17*Math.floor(Date.parse('2026-12-29T00:00:00Z')/86400000/17),ids=[];
 for(let d=0;d<17;d++){const day=new Date((epoch+d)*86400000).toISOString().slice(0,10),schedule=NR.dailySchedule(day);assert.equal(new Set(schedule).size,3);assert.deepEqual(schedule,NR.dailySchedule(day));ids.push(...schedule);
  for(let slot=0;slot<3;slot++){const c=NR.config('daily',1,0,day,slot),a=NR.hand(c.k,NR.rng(day+slot)),b=NR.hand(c.k,NR.rng(day+slot));assert.deepEqual(a,b);assert.ok(NR.target(a,c.k,NR.rng(day),c.chain));}}
 assert.equal(new Set(ids).size,51);
});
test('Numeria four class bonuses, spell costs, weaknesses and different ultimate abilities',()=>{
 const x={r:NR.rat(7),ops:['+'],match:true,spell:'strike',cls:'arithmancer',streak:2,weak:true,region:0};
 const base=NR.effect({...x,cls:'geometer'}),a=NR.effect(x);assert.equal(a.damage-base.damage,5);assert.ok(a.bonus.includes('Prime power'));assert.ok(a.bonus.includes('Weakness exposed'));
 assert.ok(NR.effect({...x,r:NR.rat(6),spell:'ward',cls:'geometer'}).shield>NR.effect({...x,r:NR.rat(6),spell:'ward',cls:'arithmancer'}).shield);
 assert.ok(NR.effect({...x,r:NR.rat(-3,2),cls:'algebrist',match:false}).damage>NR.effect({...x,r:NR.rat(-3,2),cls:'geometer',match:false}).damage);
 assert.equal(NR.effect({...x,cls:'probabilist',turn:3}).damage-NR.effect({...x,cls:'probabilist',turn:2}).damage,12);
 assert.equal(NR.effect({...x,spell:'nova'}).cost,3);assert.ok(NR.effect({...x,spell:'siphon'}).heal>0);
 assert.equal(NR.ultimate('geometer').shield,24);assert.ok(NR.ultimate('algebrist').pierce);assert.equal(NR.ultimate('probabilist').heal,18);assert.equal(NR.ultimate('arithmancer',2).damage,60);
 assert.ok(NR.config('practice',1,8).training);assert.ok(NR.config('sandbox',1,9).chain);assert.ok(NR.config('bossrush',10).boss);assert.equal(NR.config('survival',50).training,false);
});
const PRules=require('../games/paradox/rules.js'),PCatalog=require('../games/paradox/catalog.js'),PProgress=require('../games/paradox/progress.js');
test('Paradox gravity, shards, portals and immutable snapshots',()=>{
 const l=PRules.parse(['#####','#P*E#','#####']),start=PRules.start(l),t=PRules.slide(l,start,3,true);assert.equal(t.result,'win');assert.equal(t.m,1);assert.equal(start.m,0);assert.equal(PRules.solve(l,start).length,1);
 const portal=PRules.parse(['#######','#PA#BE#','#######']),p=PRules.slide(portal,PRules.start(portal),3,true);assert.equal(p.result,'win');assert.ok(p.path.some(x=>x.i===portal.B));
});
const SpinC=require('../games/spinfinity/catalog.js'),SpinP=require('../games/spinfinity/physics.js');
test('Spinfinity impulse, spin drain, lock loss, dash cooldown and victory',()=>{
 const s=SpinP.make();assert.ok(SpinP.start(s));s.p.x=170;s.p.y=180;s.e.x=190;s.e.y=180;s.p.vx=100;s.e.vx=-100;s.p.vy=s.e.vy=0;assert.ok(SpinP.collide(s));
 assert.ok(s.p.vx<100&&s.e.vx>-100);assert.ok(s.p.hp<100&&s.e.hp<100);assert.ok(s.p.lock<100&&s.e.lock<100);assert.equal(s.energy,14);
 const hp=s.p.hp;assert.ok(SpinP.dash(s,1,0));assert.equal(s.p.hp,hp-3);assert.equal(SpinP.dash(s,1,0),false);
 s.e.hp=0;SpinP.step(s,.001);assert.equal(s.state,'end');assert.equal(s.result,'win');assert.equal(s.reason,'Spin finish');
 const b=SpinP.make();SpinP.start(b);b.e.lock=0;SpinP.step(b,.001);assert.equal(b.reason,'Burst finish');
 const r=SpinP.make();SpinP.start(r);r.e.x=330.99;r.e.vx=200;r.e.vy=0;SpinP.step(r,.001);assert.equal(r.reason,'Ring out');
});
test('Spinfinity garage validates saves, prices and persistent loadouts',()=>{
 const profile=SpinC.fresh();assert.equal(Object.keys(SpinC.cores).length,7);assert.equal(Object.keys(SpinC.arenas).length,24);assert.equal(profile.credits,300);
 assert.ok(SpinC.buyOrEquip(profile,'function','wings').ok);assert.equal(profile.credits,160);assert.equal(profile.loadouts.attack.function,'wings');
 assert.ok(SpinC.buyOrEquip(profile,'function','wings').ok);assert.equal(profile.credits,160);assert.equal(SpinC.buyOrEquip(profile,'function','shield').ok,false);assert.equal(profile.credits,160);
 const old=SpinC.build('attack');const upgraded=SpinC.build('attack',profile.loadouts.attack);assert.ok(upgraded.dash>old.dash);assert.ok(upgraded.drain<old.drain);
 profile.core='defense';assert.equal(profile.loadouts.defense.function,'none');assert.ok(SpinC.buyOrEquip(profile,'function','wings').ok);assert.equal(profile.credits,160);
 const saved=SpinC.sanitize(JSON.parse(JSON.stringify(profile)));assert.equal(saved.loadouts.attack.function,'wings');assert.equal(saved.loadouts.defense.function,'wings');assert.equal(saved.credits,160);
 const corrupt=SpinC.sanitize({version:1,credits:-50,stage:0,core:'__proto__',owned:['function:nope'],loadouts:{attack:{function:'shield'}}});assert.equal(corrupt.credits,0);assert.equal(corrupt.stage,1);assert.equal(corrupt.core,'attack');assert.equal(corrupt.loadouts.attack.function,'none');
 assert.equal(SpinC.award(saved,'training','win',1),0);assert.equal(SpinC.award(saved,'exhibition','win',1),0);assert.equal(SpinC.award(saved,'duel','lose',1),0);saved.stage=5;const reward=SpinC.award(saved,'duel','win',5);assert.ok(reward>0);assert.equal(saved.stage,6);assert.equal(saved.wins,1);
});
test('Spinfinity all seven reusable move families work across each move category',()=>{
 for(const style of Object.keys(SpinC.styles)){
  const load=SpinC.freshLoadout('dark');load.burst=load.raw=load.dark=style;
  const build=SpinC.build('dark',load),s=SpinP.make({player:build,mode:'training'});SpinP.start(s);
  s.p.x=170;s.e.x=193;s.p.y=s.e.y=180;
  assert.ok(SpinP.canUse(s,'burst'));assert.ok(SpinP.ability(s,'burst',{x:190,y:180}));assert.equal(s.energy,70);
  assert.equal(s.burstCD,3);
  for(let k=0;k<60;k++)SpinP.tick(s,1/120);
  const raw=SpinP.make({player:build,mode:'training'});SpinP.start(raw);assert.ok(SpinP.ability(raw,'raw',{x:190,y:180}));assert.equal(raw.rawCD,10);assert.equal(SpinP.ability(raw,'raw',{x:190,y:180}),false);
  const dark=SpinP.make({player:build,mode:'training'});SpinP.start(dark);assert.equal(SpinP.canUse(dark,'dark'),false);dark.p.hp=30;assert.ok(SpinP.ability(dark,'dark',{x:190,y:180}));assert.equal(dark.energy,35);assert.equal(dark.darkUsed,true);assert.equal(SpinP.ability(dark,'dark',{x:190,y:180}),false);
 }
});
test('Spinfinity all starter/arena combinations simulate without non-finite physics',()=>{
 for(const core of Object.keys(SpinC.cores))for(const arena of Object.keys(SpinC.arenas)){
  const s=SpinP.make({player:SpinC.build(core),arena,stage:14});SpinP.start(s);
  for(let i=0;i<2000&&s.state==='battle';i++){if(i%90===0)SpinP.dash(s,s.e.x-s.p.x,s.e.y-s.p.y);if(SpinP.canUse(s,'burst'))SpinP.ability(s,'burst',{x:190,y:180});if(SpinP.canUse(s,'dark'))SpinP.ability(s,'dark',{x:s.e.x,y:s.e.y});SpinP.tick(s,1/60);for(const t of [s.p,s.e])for(const k of ['x','y','vx','vy','hp','lock'])assert.ok(Number.isFinite(t[k]));}
 }
});

test('Spinfinity Dark is exclusive, aim validates before spending, and rim momentum matters',()=>{
 const normal=SpinC.freshLoadout('attack');normal.dark='dive';const b=SpinC.build('attack',normal);assert.equal(b.dark,null);
 const old=SpinC.fresh();old.loadouts.attack.dark='dive';delete old.loadouts.dark;const migrated=SpinC.sanitize(old);assert.equal(migrated.loadouts.attack.dark,null);assert.equal(migrated.loadouts.dark.dark,'dive');
 const n=SpinP.make({player:b,mode:'training'});SpinP.start(n);n.p.hp=30;assert.equal(SpinP.canUse(n,'dark'),false);assert.equal(SpinP.ability(n,'dark'),false);
 const load=SpinC.freshLoadout('dark');load.burst='dive';const s=SpinP.make({player:SpinC.build('dark',load),mode:'training'});SpinP.start(s);assert.equal(SpinP.ability(s,'burst'),false);assert.equal(SpinP.ability(s,'burst',{x:0,y:0}),false);assert.equal(s.energy,100);
 assert.ok(SpinP.ability(s,'burst',{x:160,y:100}));for(let i=0;i<79;i++)SpinP.step(s,1/120);assert.ok(Math.hypot(s.p.x-160,s.p.y-100)<1);assert.equal(s.p.leap,0);
 const rim=SpinP.make({mode:'training'});SpinP.start(rim);rim.p.x=330.99;rim.p.y=180;rim.p.vx=20;rim.p.vy=0;SpinP.step(rim,.02);assert.equal(rim.state,'battle');assert.ok(rim.p.x<331);assert.ok(rim.p.vx<0);
 rim.p.x=330.99;rim.p.vx=230;SpinP.step(rim,.02);assert.equal(rim.reason,'Ring out');assert.equal(rim.result,'lose');
});

test('Spinfinity move hierarchy: shared charge, stamina, cooldown and real damage',()=>{
 const tier=SpinP.tiers;assert.ok(tier.burst.mult<tier.dark.mult&&tier.dark.mult<tier.raw.mult);
 assert.ok(tier.burst.charge<tier.dark.charge&&tier.dark.charge<tier.raw.charge);
 assert.ok(tier.burst.cost<tier.dark.cost&&tier.dark.cost<tier.raw.cost);
 const load=SpinC.freshLoadout('dark');load.burst=load.dark=load.raw='pulse';const player=SpinC.build('dark',load);
 const pulseDamage={};
 for(const cat of ['burst','dark','raw']){
  const s=SpinP.make({player,mode:'training'});SpinP.start(s);s.p.hp=35;s.p.x=155;s.e.x=190;s.p.y=s.e.y=180;s.p.vx=s.e.vx=s.p.vy=s.e.vy=0;
  s.energy=tier[cat].charge-1;assert.equal(SpinP.ability(s,cat),false);assert.equal(s.p.hp,35);
  s.energy=tier[cat].charge;s.p.hp=tier[cat].cost;assert.equal(SpinP.ability(s,cat),false);s.p.hp=35;
  assert.ok(SpinP.ability(s,cat));assert.equal(s.energy,0);assert.equal(s.p.hp,35-tier[cat].cost);pulseDamage[cat]=100-s.e.hp;
  s.energy=100;assert.equal(SpinP.ability(s,cat),false);
 }
 assert.ok(pulseDamage.raw>pulseDamage.dark*1.5);assert.ok(pulseDamage.dark>pulseDamage.burst*1.5);
 const ramDamage={};
 for(const cat of ['burst','dark','raw']){
  const l={...load,burst:'ram',dark:'ram',raw:'ram'};const s=SpinP.make({player:SpinC.build('dark',l),mode:'training'});SpinP.start(s);s.p.hp=35;s.p.x=170;s.e.x=195;s.p.y=s.e.y=180;s.e.vx=-100;s.e.vy=0;
  assert.ok(SpinP.ability(s,cat));assert.ok(SpinP.collide(s));ramDamage[cat]=100-s.e.hp;
 }
 assert.ok(ramDamage.raw>ramDamage.dark*1.2);assert.ok(ramDamage.dark>ramDamage.burst*1.2);
});
test('Spinfinity installed special functions work immediately and have independent costs and cooldowns',()=>{
 const build=id=>SpinC.build('attack',{...SpinC.freshLoadout('attack'),function:id});
 const base=SpinP.make({player:build('none')});SpinP.start(base);assert.equal(SpinP.useFunction(base),false);
 for(const id of ['wings','horns','thorns','gyro','springs','shield']){
  const s=SpinP.make({player:build(id)}),part=SpinC.items.function[id];assert.equal(SpinP.canUseFunction(s),false);SpinP.start(s);assert.equal(s.energy,0);
  s.p.hp=part.cost;assert.equal(SpinP.useFunction(s),false);s.p.hp=100;
  assert.ok(SpinP.useFunction(s));assert.equal(s.energy,0);assert.equal(s.p.hp,100-part.cost);assert.equal(s.p.functionTime,part.duration);assert.equal(s.p.functionCD,part.cooldown);assert.equal(s.stats.functions,1);assert.equal(SpinP.useFunction(s),false);
  SpinP.consume(s);SpinP.step(s,.01);assert.ok(s.p.functionCD<part.cooldown);assert.ok(s.p.functionTime<part.duration);
 }
 const clash=(id,on)=>{const s=SpinP.make({player:build(id)});SpinP.start(s);if(on)SpinP.useFunction(s);s.p.x=170;s.e.x=190;s.p.y=s.e.y=180;s.p.vx=150;s.e.vx=-150;s.p.vy=s.e.vy=0;SpinP.collide(s);return s;};
 assert.ok(clash('horns',true).e.hp<clash('horns',false).e.hp);
 assert.ok(clash('thorns',true).e.hp<clash('thorns',false).e.hp);
 assert.ok(clash('springs',true).p.vx>clash('springs',false).p.vx);
 assert.ok(clash('shield',true).p.lock>clash('shield',false).p.lock);
 const w=SpinP.make({player:build('wings')});SpinP.start(w);SpinP.useFunction(w);const hp=w.p.hp;SpinP.dash(w,1,0);assert.equal(w.p.hp,hp-2);assert.ok(w.p.vx>w.p.b.dash);
 const g=SpinP.make({player:build('gyro'),mode:'training'});SpinP.start(g);SpinP.useFunction(g);g.p.hp=50;SpinP.step(g,.1);assert.ok(g.p.hp>50-g.p.b.drain*.05);
});
test('Spinfinity moderately stronger rim catches intermediate impacts but ejects hard outward hits',()=>{
 const s=SpinP.make({mode:'training'});SpinP.start(s);s.p.x=330.99;s.p.y=180;s.p.vx=85;s.p.vy=0;SpinP.step(s,.001);assert.equal(s.state,'battle');assert.ok(s.p.vx<0);
 s.p.x=330.99;s.p.vx=130;SpinP.step(s,.001);assert.equal(s.result,'lose');assert.equal(s.reason,'Ring out');
});

test('Spinfinity rivals use genuine charge, costs, cooldowns and Dark eligibility',()=>{
 const dl={...SpinC.freshLoadout('dark'),burst:'pulse',dark:'pulse',raw:'pulse',function:'horns'};
 const s=SpinP.make({player:SpinC.build('attack'),rival:SpinC.build('dark',dl),stage:5});
 SpinP.start(s);s.p.x=150;s.e.x=195;s.p.y=s.e.y=180;s.e.hp=30;s.aiMoves.energy=65;
 assert.ok(SpinP.canUse(s,'dark','rival'));assert.ok(SpinP.ability(s,'dark',null,'rival'));assert.equal(s.aiMoves.energy,0);assert.equal(s.e.hp,18);assert.equal(s.aiMoves.darkUsed,true);assert.equal(s.energy,0);assert.equal(s.stats.abilities,0);assert.ok(s.p.weak>0);
 assert.ok(SpinP.consume(s).some(e=>e.type==='ability'&&e.side==='rival'&&e.category==='dark'));assert.equal(s.e.lastAction,'dark');
 const n=SpinP.make({rival:SpinC.build('attack')});SpinP.start(n);n.aiMoves.energy=100;n.e.hp=30;assert.equal(SpinP.canUse(n,'dark','rival'),false);
 const dummy=SpinP.make({rival:SpinC.build('dark',dl),mode:'training'});SpinP.start(dummy);dummy.aiMoves.energy=100;dummy.e.hp=30;assert.equal(SpinP.canUse(dummy,'dark','rival'),false);assert.equal(SpinP.useFunction(dummy,'rival'),false);
 const ai=SpinP.make({rival:SpinC.build('defense'),stage:5});SpinP.start(ai);ai.aiMoves.energy=30;ai.aiThinkCD=0;ai.p.x=150;ai.e.x=195;ai.p.y=ai.e.y=180;SpinP.step(ai,.001);
 assert.ok(ai.e.guard>0);assert.equal(ai.e.lastAction,'burst');assert.ok(ai.aiMoves.burstCD>0);assert.ok(ai.aiMoves.energy<1);
});
test('Spinfinity stat debuffs alter mechanics, display values, and expire',()=>{
 const make=(style)=>{const p=SpinC.build('attack',{...SpinC.freshLoadout('attack'),burst:style});const s=SpinP.make({player:p,mode:'training'});SpinP.start(s);s.p.x=150;s.e.x=205;s.p.y=s.e.y=180;s.p.vx=s.p.vy=s.e.vx=s.e.vy=0;return s;};
 const pulse=make('pulse');assert.ok(SpinP.ability(pulse,'burst'));assert.ok(pulse.e.weak>0);assert.equal(SpinP.effectiveStats(pulse.e).atk,pulse.e.b.atk*.82);assert.ok(SpinP.consume(pulse).some(e=>e.type==='debuff'&&e.key==='weak'));
 // A weakened contact really does less damage; isolate the collision from the earlier pulse.
 const collide=(weakened)=>{const s=make('pulse');s.e.weak=weakened?2:0;s.p.x=165;s.e.x=189;s.p.vx=150;s.e.vx=-150;SpinP.collide(s);return s.p.hp;};assert.ok(collide(true)>collide(false));
 const vortex=make('vortex');assert.ok(SpinP.ability(vortex,'burst'));assert.equal(SpinP.effectiveStats(vortex.e).dash,vortex.e.b.dash*.75);
 const dive=make('dive');assert.ok(SpinP.ability(dive,'burst',{x:185,y:180}));for(let i=0;i<80;i++)SpinP.step(dive,1/120);assert.ok(dive.e.exposed>0);assert.ok(SpinP.effectiveStats(dive.e).guard>dive.e.b.guard);
 const recover=make('pulse');recover.e.weak=.01;SpinP.step(recover,.02);assert.equal(SpinP.effectiveStats(recover.e).atk,recover.e.b.atk);
});


test('Spinfinity shared tuning points are earned, transferable, capped and migrated',()=>{
 const p=SpinC.fresh();assert.equal(SpinC.availablePoints(p),3);
 const old=SpinC.build('attack',p.loadouts.attack);
 assert.ok(SpinC.allocate(p,'attack','atk',1));assert.ok(SpinC.build('attack',p.loadouts.attack).atk>old.atk);
 assert.ok(SpinC.allocate(p,'stamina','drain',1));assert.ok(SpinC.allocate(p,'defense','guard',1));assert.equal(SpinC.availablePoints(p),0);
 assert.equal(SpinC.allocate(p,'speed','dash',1),false);assert.equal(SpinC.allocate(p,'attack','atk',2),false);
 assert.ok(SpinC.allocate(p,'attack','atk',-1));assert.ok(SpinC.allocate(p,'speed','dash',1));assert.equal(SpinC.availablePoints(p),0);
 SpinC.award(p,'training','win',1);assert.equal(SpinC.availablePoints(p),0);SpinC.award(p,'duel','win',1);assert.equal(SpinC.availablePoints(p),2);
 const saved=SpinC.sanitize(JSON.parse(JSON.stringify(p)));assert.equal(saved.loadouts.speed.points.dash,1);assert.equal(SpinC.availablePoints(saved),2);
 saved.loadouts.attack.points={atk:9999};const safe=SpinC.sanitize(saved);assert.ok(safe.loadouts.attack.points.atk<=SpinC.pointCap);assert.equal(SpinC.availablePoints(safe),0);
 const legacy=SpinC.sanitize({version:1,wins:8,credits:91,stage:9});assert.equal(SpinC.availablePoints(legacy),19);assert.equal(legacy.credits,91);
});
test('Spinfinity shop has independent component slots and complete collectible zodiac',()=>{
 const p=SpinC.fresh(),base=SpinC.build('attack',p.loadouts.attack);
 assert.equal(Object.values(SpinC.items.face).filter(f=>f.theme==='zodiac').length,12);
 for(const theme of Object.keys(SpinC.themes))assert.ok(Object.values(SpinC.items.face).some(f=>f.theme===theme));
 assert.ok(SpinC.buyOrEquip(p,'face','leo').ok);assert.equal(p.credits,215);
 const b=SpinC.build('attack',p.loadouts.attack);assert.equal(b.theme,'zodiac');assert.equal(b.type,base.type);
 for(const key of Object.keys(SpinC.attributes))assert.equal(b[key],base[key]);
 assert.ok(SpinC.buyOrEquip(p,'ring','trident').ok);assert.equal(p.credits,5);assert.ok(SpinC.build('attack',p.loadouts.attack).atk>base.atk);
 assert.equal(SpinC.buyOrEquip(p,'tip','bearing').ok,false);
 const restored=SpinC.sanitize(p);assert.equal(restored.loadouts.attack.face,'leo');assert.equal(restored.loadouts.attack.ring,'trident');assert.equal(restored.loadouts.defense.face,'native');
});
test('Spinfinity spirit awakens one normalized strongest stat, expires and works in actual dash and drain',()=>{
 for(const [core,key] of [['attack','atk'],['stamina','drain'],['speed','dash']]){
  const s=SpinP.make({player:SpinC.build(core),mode:'training'});SpinP.start(s);assert.equal(s.p.spiritStat,key);
  const baseline=SpinP.effectiveStats(s.p);SpinP.gainSpirit(s,s.p,99);assert.equal(s.p.spiritTime,0);SpinP.gainSpirit(s,s.p,1);
  assert.equal(s.p.spiritTime,8);assert.equal(s.p.spirit,100);assert.ok(SpinP.consume(s).some(e=>e.type==='spirit'&&e.stat===key));
  const active=SpinP.effectiveStats(s.p);for(const stat of Object.keys(SpinC.attributes))if(stat!==key)assert.equal(active[stat],baseline[stat]);assert.equal(active[key],baseline[key]*(key==='drain'?.75:1.25));
  if(key==='dash'){SpinP.dash(s,1,0);assert.equal(s.p.vx,active.dash);}
  if(key==='drain'){s.p.x=60;s.e.x=280;s.p.vx=s.e.vx=s.p.vy=s.e.vy=0;const hp=s.p.hp;SpinP.step(s,.01);assert.ok(Math.abs(hp-s.p.hp-active.drain*.01)<1e-8);}
  s.p.spiritTime=.01;SpinP.step(s,.02);assert.equal(s.p.spiritTime,0);assert.equal(s.p.spirit,0);assert.equal(SpinP.effectiveStats(s.p)[key],baseline[key]);
  SpinP.gainSpirit(s,s.e,100);assert.equal(s.e.spiritTime,0);
 }
});
test('Spinfinity Spin Recovery costs charge only, refunds attack damage and cannot stack',()=>{
 const load={...SpinC.freshLoadout('dark'),burst:'recover',dark:'recover',raw:'recover'};
 for(const [cat,ratio,duration] of [['burst',.35,6],['dark',.5,9],['raw',.7,12]]){
  const s=SpinP.make({player:SpinC.build('dark',load),mode:'training'});SpinP.start(s);s.p.hp=35;s.energy=100;
  assert.equal(SpinP.abilityCost(s,cat),0);assert.ok(SpinP.ability(s,cat));assert.equal(s.p.hp,35);assert.equal(s.p.recoverRatio,ratio);assert.equal(s.p.recoverTime,duration);assert.equal(s.energy,100-SpinP.tiers[cat].charge);
  s.energy=100;assert.equal(SpinP.ability(s,'raw'),false); // cannot stack with another recovery
  s.p.x=170;s.e.x=190;s.p.y=s.e.y=180;s.p.vx=100;s.e.vx=-100;s.p.vy=s.e.vy=0;
  assert.ok(SpinP.collide(s));const ev=SpinP.consume(s),clash=ev.find(e=>e.type==='clash'),refund=ev.find(e=>e.type==='recover');
  assert.ok(refund.amount>0);assert.ok(Math.abs(refund.amount-Math.min(14,clash.received*ratio))<1e-8);const darkRefund=ev.find(e=>e.type==='absorb');assert.ok(darkRefund.amount>0);assert.ok(refund.amount+darkRefund.amount<=clash.received*.8+1e-8);assert.ok(Math.abs(s.p.hp-(35-clash.received+refund.amount+darkRefund.amount))<1e-8);
  s.p.x=60;s.e.x=280;s.p.vx=s.e.vx=s.p.vy=s.e.vy=0;s.p.recoverTime=.01;SpinP.step(s,.02);
  assert.equal(s.p.recoverTime,0);assert.equal(SpinP.consume(s).some(e=>e.type==='recover'),false);
 }
});


test('Spinfinity fusion wheel controls prefix and Dark eligibility independently of purchased faceplates',()=>{
 const profile=SpinC.fresh();assert.ok(SpinC.buyOrEquip(profile,'face','gemini').ok);assert.equal(SpinC.build('attack',profile.loadouts.attack).name,'Ember Gemini');
 assert.ok(SpinC.selectWheel(profile,'dark'));assert.equal(profile.loadouts.dark.face,'gemini');
 const dark=SpinC.build('dark',profile.loadouts.dark);assert.equal(dark.name,'Dark Gemini');assert.equal(dark.type,'dark');assert.equal(dark.spin,-1);assert.ok(dark.dark);
 assert.ok(SpinC.selectWheel(profile,'defense'));const normal=SpinC.build('defense',profile.loadouts.defense);assert.equal(normal.name,'Azure Gemini');assert.equal(normal.dark,null);assert.equal(normal.spin,1);assert.equal(normal.theme,'zodiac');
 for(const wheel of Object.keys(SpinC.wheels))for(const face of Object.keys(SpinC.items.face)){
  const b=SpinC.build(wheel,{...SpinC.freshLoadout(wheel),face});assert.equal(b.prefix,SpinC.wheels[wheel].prefix);assert.equal(b.name,b.prefix+' '+b.identity);assert.equal(Boolean(b.dark),wheel==='dark');assert.equal(b.spin,wheel==='dark'?-1:1);
 }
 assert.equal(SpinC.sanitize(profile).loadouts.defense.face,'gemini');
});
test('Spinfinity Dark absorption, manual awakening, opposite angular rotation and field lifetime',()=>{
 const d=SpinC.build('dark',{...SpinC.freshLoadout('dark'),face:'gemini'}),s=SpinP.make({player:d,rival:SpinC.build('attack'),mode:'training'});
 SpinP.start(s);s.p.hp=60;assert.equal(SpinP.awakenDark(s),false);
 SpinP.gainSpirit(s,s.p,100);assert.equal(s.p.spirit,0);assert.equal(s.p.spiritTime,0);
 s.p.x=170;s.e.x=190;s.p.y=s.e.y=180;s.p.vx=100;s.e.vx=-100;s.p.vy=s.e.vy=0;
 assert.ok(SpinP.collide(s));const events=SpinP.consume(s),damage=events.find(e=>e.type==='clash').received,absorb=events.find(e=>e.type==='absorb');
 assert.ok(absorb.amount>0);assert.ok(Math.abs(absorb.amount-Math.min(damage*.12,5))<1e-8);assert.ok(Math.abs(s.p.hp-(60-damage+absorb.amount))<1e-8);
 assert.ok(SpinP.effectiveStats(s.p).atk>d.atk);assert.ok(s.p.darkMeter>0);
 SpinP.gainDark(s,s.p,100);assert.equal(s.p.darkMeter,100);assert.equal(s.p.darkTime,0);assert.ok(SpinP.awakenDark(s));assert.equal(s.p.darkMeter,0);assert.equal(s.p.darkTime,8);assert.equal(SpinP.darkField(s),true);assert.equal(SpinP.awakenDark(s),false);assert.ok(SpinP.effectiveStats(s.p).atk>d.atk*1.25);
 s.p.x=70;s.e.x=290;s.p.vx=s.e.vx=s.p.vy=s.e.vy=0;const a=s.p.angle,b=s.e.angle,spin=s.p.hp;SpinP.step(s,.02);assert.ok(s.p.angle<a);assert.ok(s.e.angle>b);assert.ok(s.p.hp<spin); // no recovery from passive drain
 s.p.darkTime=.01;s.p.darkPowerTime=.01;SpinP.step(s,.02);assert.equal(SpinP.darkField(s),false);assert.equal(SpinP.effectiveStats(s.p).atk,d.atk);
 const r=SpinP.make({rival:d,stage:5});SpinP.start(r);SpinP.gainDark(r,r.e,100);assert.ok(r.e.darkTime>0);assert.ok(SpinP.darkField(r));
 const dummy=SpinP.make({rival:d,mode:'training'});SpinP.start(dummy);SpinP.gainDark(dummy,dummy.e,100);assert.equal(dummy.e.darkMeter,0);assert.equal(SpinP.awakenDark(dummy,'rival'),false);
 const n=SpinP.make();SpinP.start(n);SpinP.gainDark(n,n.p,100);assert.equal(n.p.darkMeter,0);assert.equal(SpinP.awakenDark(n),false);SpinP.step(n,.02);assert.ok(n.p.angle>0&&n.e.angle>0);
});
test('Spinfinity journey advances one tile per actual victory, new region every five to nine, expedition after 166',()=>{
 const profile=SpinC.fresh();assert.equal(SpinC.journey(1).region.name,'Nexus District');assert.equal(SpinC.journey(5).gate,true);assert.equal(SpinC.journey(6).arena,'foundry');assert.equal(SpinC.journey(11).arena,'glacier');assert.equal(SpinC.journey(16).arena,'astral');assert.equal(SpinC.journey(20).rival,'dark');assert.equal(SpinC.journey(20).face,'gemini');
 for(let stage=1;stage<=166;stage++){
  const before=profile.credits;assert.equal(SpinC.award(profile,'duel','lose',stage),0);assert.equal(SpinC.award(profile,'exhibition','win',stage),0);assert.equal(profile.stage,stage);assert.ok(SpinC.award(profile,'duel','win',stage)>0);assert.equal(profile.stage,stage+1);assert.ok(profile.credits>before);
  assert.equal(SpinC.award(profile,'duel','win',stage),0);
 }
 assert.equal(SpinC.journey(profile.stage).cycle,2);assert.equal(SpinC.journey(profile.stage).tile,1);assert.equal(SpinC.journey(profile.stage).arena,'nexus');assert.equal(SpinC.sanitize(profile).stage,167);
});

test('Spinfinity Journey replay selection and sequential continuation never bypass the frontier',()=>{
 const profile=SpinC.fresh();profile.stage=42;profile.wins=41;
 const old=JSON.stringify(profile);assert.equal(SpinC.journeySelection(profile.stage,1),1);assert.equal(SpinC.journeySelection(profile.stage,20),20);assert.equal(SpinC.journeySelection(profile.stage),42);
 for(const invalid of [-1,0,43,NaN,1.5,'2',999999])assert.equal(SpinC.journeySelection(profile.stage,invalid),null);
 assert.equal(SpinC.nextJourneyBattle(42,20),21);assert.equal(SpinC.nextJourneyBattle(42,41),42);assert.equal(SpinC.nextJourneyBattle(42,43),null);
 assert.equal(SpinC.award(profile,'duel','win',20),0);assert.equal(JSON.stringify(profile),old);
 assert.ok(SpinC.award(profile,'duel','win',42)>0);assert.equal(SpinC.nextJourneyBattle(profile.stage,42),43);assert.equal(SpinC.nextJourneyBattle(999999,999999),999999);
});

const SpinG=require('../games/spinfinity/training.js');
test('Spinfinity 24 themed areas span five increasing chapters with unique bonus trials',()=>{
 assert.equal(SpinC.expeditionLength,166);assert.equal(SpinC.regions.length,24);
 assert.deepEqual(SpinC.regions.map(r=>r.length),[5,5,5,5,5,6,6,6,6,6,7,7,7,7,7,8,8,8,8,8,9,9,9,9]);
 const profile=SpinC.fresh();const m=SpinC.missionFor(5);assert.equal(SpinC.missionUnlocked(profile,5),false);assert.equal(SpinC.completeMission(profile,5),false);profile.stage=6;
 const old=SpinC.pointBudget(profile);assert.ok(SpinC.completeMission(profile,5));assert.equal(profile.credits,300+m.credits);assert.equal(SpinC.pointBudget(profile),old+m.points);assert.equal(SpinC.completeMission(profile,5),false);assert.deepEqual(SpinC.sanitize(profile).missions,[5]);
 assert.equal(SpinC.journey(25).chapter,0);assert.equal(SpinC.journey(26).chapter,1);assert.equal(SpinC.journey(166).region.name,'Eclipse Throne');assert.equal(SpinC.journey(167).cycle,2);
});
test('Spirit and other masteries are faceplate-specific, sequential, permanent and post-cap',()=>{
 const p=SpinC.fresh();const b=SpinC.playerBuild(p);assert.equal(SpinC.completeGym(p,'attack','native','atk',2),false);
 for(let level=1;level<=10;level++)assert.ok(SpinC.completeGym(p,'attack','native','atk',level));
 assert.equal(SpinC.completeGym(p,'attack','native','atk',10),false);assert.ok(Math.abs(SpinC.playerBuild(p).atk-b.atk-.15)<1e-8);
 assert.equal(SpinC.playerBuild(p,'defense').mastery.atk,0);assert.ok(SpinC.buyOrEquip(p,'face','gemini').ok);
 assert.ok(SpinC.completeGym(p,'attack','gemini','spirit',1));assert.ok(SpinC.selectWheel(p,'dark'));assert.equal(SpinC.playerBuild(p).spiritRate,1.03);
 const s=SpinP.make({player:SpinC.playerBuild(p),mode:'training'});SpinP.start(s);SpinP.gainDark(s,s.p,10);assert.ok(Math.abs(s.p.darkMeter-10.3)<.0001);
 const saved=SpinC.sanitize(JSON.parse(JSON.stringify(p)));assert.equal(SpinC.masteryProgress(saved,'gemini','spirit'),1);assert.equal(SpinC.masteryProgress(saved,'native:attack','atk'),10);
 saved.mastery.gemini.guard=4;assert.equal(SpinC.masteryProgress(SpinC.sanitize(saved),'gemini','guard'),0);
});
test('Every gym drill is playable through the actual deterministic controls; idle practice cannot award completion',()=>{
 for(const gym of Object.keys(SpinC.gyms))for(let level=1;level<=10;level++){
  const s=SpinG.create(gym,level,271+level);SpinG.begin(s);
  for(let i=0;i<2200&&s.status==='active';i++){
   if(gym==='atk'&&s.cooldown===0)SpinG.point(s,s.objects[0].x,s.objects[0].y);
   if(gym==='mass'){if(s.pulse>0&&s.cooldown===0)SpinG.action(s);SpinG.point(s,180,180);}
   if(gym==='drain'){const o=[...s.objects].sort((x,y)=>SpinG.dist(x,s.p)-SpinG.dist(y,s.p))[0];SpinG.point(s,o.x,o.y);}
   if(gym==='dash'){const o=s.gates[s.score];SpinG.point(s,o.x,o.y);if(s.cooldown===0)SpinG.action(s);}
   if(gym==='guard'&&s.projectile.duration-s.projectile.age<.34-level*.012&&s.cooldown===0&&!s.barrierUsed)SpinG.action(s);
   if(gym==='lock'&&s.cooldown===0){const o=s.objects[0];SpinG.point(s,o.x,o.y);if(SpinG.dist(SpinG.reticle(s),o)<=o.r)SpinG.action(s);}
   if(gym==='spirit'){const f=SpinG.focusPhase(s);if(Math.abs(f.phase-.5)<.05&&s.usedBeat!==f.beat)SpinG.action(s);}
   SpinG.tick(s,.025);
  }
  assert.equal(s.status,'passed',gym+' '+level+' '+s.feedback);
  const idle=SpinG.create(gym,level,7);SpinG.begin(idle);for(let i=0;i<1600&&idle.status==='active';i++)SpinG.tick(idle,.05);assert.equal(idle.status,'failed',gym+' idle '+level);
 }
});
test('Sky Descent aims at an off-center selected point; outside targets are clamped to the playable ring',()=>{
 const l=SpinC.freshLoadout('attack');l.burst='dive';const s=SpinP.make({player:SpinC.build('attack',l),mode:'training'});SpinP.start(s);
 const target=SpinP.aimTarget(s,271,112);assert.deepEqual(target,{x:271,y:112});assert.ok(SpinP.ability(s,'burst',target));assert.equal(s.p.leapToX,271);assert.equal(s.p.leapToY,112);assert.ok(SpinP.validTarget(s,SpinP.aimTarget(s,450,-190)));
});


test('Evolutia: seeded activities yield valid, solvable rounds in every habitat at every mastery level',()=>{
 let checked=0;for(let seed=0;seed<40;seed++)for(const [h,habitat] of Object.entries(EV.habitats))for(const a of habitat.activities){
  const s=EV.fresh('validation-'+seed);for(const k of EV.traitKeys)s.inherited[k]=12;
  assert.ok(EV.travel(s,h));s.mastery[h+':'+a]=seed%4;
  const c=EV.challenge(s,a);assert.ok(c);assert.equal(c.rounds.length,3);
  if(c.kind==='choice')assert.equal(new Set(c.rounds.map(r=>r.prompt)).size,3);
  for(const [i,r] of c.rounds.entries()){
   assert.ok(EV.correct(c,i,perfect(c)[i]));
   if(c.kind==='choice'||c.kind==='route'){assert.ok(r.answer>=0&&r.answer<3);assert.equal(r.options.length,3);}
   if(c.kind==='timing'){assert.ok(r.center-r.width/2>=0&&r.center+r.width/2<=1);}
   if(c.kind==='memory')assert.ok(r.sequence.every(x=>x>=0&&x<EV.symbols.length));
  }
  assert.equal(EV.complete(s,c,perfect(c)).hits,3);checked++;
 }
 assert.ok(checked>=1000);
 const h=EV.fresh();h.traits.botanical=12;h.traits.aerial=12;EV.evolve(h);assert.equal(EV.portraitKey(h),'adult-grovewing');
});


const ECO=require('../games/evolutia/ecosystem.js');
test('Evolutia ecosystem migrates V0.2 saves without losing companions, traits, resources or lineage',()=>{
 const old=EV.fresh('old','Aster');delete old.ecosystem;old.traits.aquatic=9;old.food=17;old.materials=5;old.shelter=2;EV.evolve(old);const restored=EV.sanitize(old);
 assert.equal(restored.name,'Aster');assert.equal(restored.traits.aquatic,9);assert.equal(restored.food,17);assert.equal(restored.shelter,2);assert.equal(restored.tier,1);assert.equal(restored.ecosystem.version,1);assert.equal(Object.keys(restored.ecosystem.habitats).length,8);
 assert.deepEqual(EV.sanitize(JSON.parse(JSON.stringify(restored))),restored);
 const bad=EV.sanitize({...old,ecosystem:{version:1,layout:['guest','guest'],owned:['guest'],habitats:{meadow:{flora:888,water:-4,animals:[{id:'invalid'}]}}}});
 assert.equal(bad.ecosystem.habitats.meadow.flora,100);assert.equal(bad.ecosystem.habitats.meadow.water,0);assert.equal(bad.ecosystem.habitats.meadow.animals.length,3);assert.equal(bad.ecosystem.layout.filter(x=>x==='guest').length,1);
});
test('Evolutia field activities consume stamina, change ecology, and enforce daily resource cooldowns',()=>{
 const s=EV.fresh('ecology'),b=s.ecosystem.habitats.meadow,food=s.food,flora=b.flora,stamina=s.stamina;
 assert.ok(EV.worldAction(s,'berries','harvest'));assert.equal(s.food,food+2);assert.equal(s.traits.botanical,1);assert.equal(b.flora,flora-10);assert.equal(s.stamina,stamina-4);
 assert.equal(EV.worldAction(s,'berries','harvest'),null);assert.ok(EV.worldAction(s,'branches','gather'));assert.equal(s.materials,2);
 assert.ok(EV.worldAction(s,'seedling','restore'));assert.equal(s.materials,1);assert.equal(b.flora,flora+5);assert.equal(EV.worldAction(s,'seedling','restore'),null);
 const water=b.water;assert.ok(EV.worldAction(s,'spring','water'));assert.ok(b.water>=water+9);
 assert.equal(s.day,2);assert.ok(EV.worldAction(s,'berries','harvest'));assert.equal(EV.worldAction(s,'unrecognized','harvest'),null);
});
test('Evolutia social trust, daily greetings, sanctuary invitations, and furnishings',()=>{
 const s=EV.fresh('social'),a=s.ecosystem.habitats.meadow.animals[0];s.shelter=1;s.materials=20;s.food=20;
 assert.ok(EV.worldAction(s,a.id,'observe'));assert.equal(a.observed,true);assert.equal(s.traits.sensory,1);assert.ok(s.discoveries.includes('meadow'));assert.equal(EV.worldAction(s,a.id,'observe'),null);
 assert.ok(EV.worldAction(s,a.id,'greet'));assert.equal(EV.worldAction(s,a.id,'greet'),null);assert.ok(EV.worldAction(s,a.id,'help'));
 EV.wait(s);assert.ok(EV.worldAction(s,a.id,'greet'));assert.ok(a.trust>=4);assert.ok(EV.worldAction(s,a.id,'invite'));assert.equal(ECO.visitors(s).length,1);
 assert.ok(ECO.purchase(s,'perch'));assert.equal(ECO.purchase(s,'perch'),false);s.stamina=10;EV.care(s,'rest');assert.equal(s.stamina,54);
 assert.ok(ECO.purchase(s,'guest'));const slots=s.ecosystem.layout;assert.ok(ECO.arrange(s,'guest',0));assert.equal(slots[0],'guest');assert.equal(new Set(slots.filter(Boolean)).size,2);assert.ok(ECO.arrange(s,'guest',-1));assert.ok(!ECO.placed(s,'guest'));
 assert.ok(ECO.dismiss(s,'meadow',a.id));assert.equal(ECO.visitors(s).length,0);
});
test('Evolutia rare species require specific habitat conditions and only reward discovery once',()=>{
 const s=EV.fresh('rare-test');const b=s.ecosystem.habitats.meadow;
 assert.equal(ECO.rareAvailable(s,'meadow',EV.weather).length,0);b.flora=85;assert.ok(ECO.rareAvailable(s,'meadow',EV.weather).some(r=>r.id==='bloomhart'));
 assert.ok(EV.worldAction(s,'bloomhart','rare'));assert.ok(s.codex.includes('Bloomhart'));assert.equal(s.traits.botanical,1);assert.equal(EV.worldAction(s,'bloomhart','rare'),null);
 s.traits.sensory=4;assert.ok(EV.travel(s,'cavern'));s.slot=3;s.ecosystem.habitats.cavern.flora=75;assert.ok(EV.worldAction(s,'moonveil','rare'));
 assert.equal(Object.keys(s.ecosystem.rare).length,2);assert.deepEqual(EV.sanitize(JSON.parse(JSON.stringify(s))).ecosystem,s.ecosystem);
});
test('Evolutia autonomous ecology runs deterministically, forms families and respects population bounds',()=>{
 const s=EV.fresh('families'),t=EV.fresh('families');for(let i=0;i<120;i++){EV.wait(s);EV.wait(t);}
 assert.deepEqual(s.ecosystem,t.ecosystem);const b=s.ecosystem.habitats.meadow;assert.ok(b.animals.length>3);assert.ok(b.animals.some(a=>a.parents.length===2));
 for(const habitat of Object.values(s.ecosystem.habitats)){assert.ok(habitat.animals.length<=ECO.MAX_WILDLIFE);assert.ok([habitat.flora,habitat.water].every(v=>v>=0&&v<=100));for(const a of habitat.animals){assert.ok(a.energy>=0&&a.energy<=100);assert.ok(a.parents.every(id=>habitat.animals.some(p=>p.id===id)));}}
 assert.deepEqual(EV.sanitize(JSON.parse(JSON.stringify(s))).ecosystem,s.ecosystem);
 s.traits.botanical=24;EV.evolve(s);s.shelter=1;s.discoveries=['meadow','forest','coast'];s.materials=4;ECO.purchase(s,'pond');const child=EV.offspring(s,'Iris');assert.ok(child);assert.deepEqual(child.ecosystem,s.ecosystem);assert.notEqual(child.ecosystem,s.ecosystem);
});

const HOME=require('../games/evolutia/homestead.js'),CAM=require('../games/evolutia/camera.js');
test('Evolutia connected geography is reciprocal, gates cannot skip locked or non-adjacent biomes, and openings persist',()=>{
 const s=EV.fresh();for(const h of Object.keys(EV.habitats)){const gates=HOME.neighbors(h);assert.ok(gates.length);for(const g of gates){assert.ok(HOME.crossing(g.to,h));const p=HOME.arrival(g.direction);assert.ok(p.x>.06&&p.x<.94&&p.y>.07&&p.y<.93);}}
 assert.equal(EV.cross(s,'sky'),null);assert.equal(EV.cross(s,'dunes'),null);assert.ok(EV.cross(s,'forest'));assert.equal(s.habitat,'forest');assert.equal(EV.cross(s,'cavern'),null);
 s.traits.sensory=4;assert.ok(EV.cross(s,'cavern'));assert.equal(s.habitat,'cavern');assert.ok(s.opened.includes('cavern'));assert.ok(EV.cross(s,'forest'));s.traits.sensory=0;assert.ok(EV.cross(s,'cavern'));assert.ok(EV.sanitize(s).opened.includes('cavern'));
 const open=EV.fresh();for(const k of EV.traitKeys)open.traits[k]=12;EV.evolve(open);const reached=new Set(['meadow']),queue=['meadow'];while(queue.length){for(const g of HOME.neighbors(queue.shift()))if(!reached.has(g.to)){assert.ok(EV.unlocked(open,g.to));reached.add(g.to);queue.push(g.to);}}assert.equal(reached.size,8);
});
test('Evolutia food crafting consumes real ingredients, collects regional harvests and feeds the chosen companion',()=>{
 const s=EV.fresh(),w=HOME.home(s);assert.ok(HOME.canCook(s,'salad'));assert.ok(HOME.cook(s,'salad'));assert.equal(w.ingredients.berries,0);assert.equal(w.ingredients.leaves,0);assert.equal(w.meals.salad,1);assert.equal(HOME.cook(s,'salad'),false);assert.equal(HOME.cook(s,'bogus'),false);
 s.nourishment=40;s.mood=60;assert.ok(HOME.serve(s,'salad'));assert.equal(s.nourishment,90);assert.equal(s.mood,72);assert.equal(HOME.serve(s,'salad'),false);
 assert.ok(EV.worldAction(s,'berries','harvest'));assert.equal(w.ingredients.berries,2);assert.equal(w.ingredients.leaves,1);
 EV.travel(s,'coast');assert.ok(EV.worldAction(s,'berries','harvest'));assert.equal(w.ingredients.kelp,1);
 const friend=s.ecosystem.habitats.coast.animals[0];friend.trust=4;assert.ok(HOME.welcome(s,friend,'aquatic'));const c=HOME.roster(s)[1];c.nourishment=20;assert.ok(HOME.cook(s,'salad'));assert.ok(HOME.serve(s,'salad',c.id));assert.equal(c.nourishment,70);assert.equal(HOME.home(s).meals.salad,0);assert.ok(HOME.restore(w).creatures.length);
});
test('Evolutia reserve retains individual growth, compatible parents incubate exactly once, and eggs survive a save',()=>{
 let s=EV.fresh('reserve','Juniper');const w=HOME.home(s);s.traits.botanical=24;EV.evolve(s);s.food=20;
 const friend=s.ecosystem.habitats.forest.animals[0];assert.equal(HOME.welcome(s,friend,'terrestrial'),false);friend.trust=4;assert.ok(HOME.welcome(s,friend,'terrestrial'));assert.equal(HOME.welcome(s,friend,'terrestrial'),false);
 const other=w.creatures[0].id;assert.equal(HOME.breed(s,w.active,other),null);assert.ok(HOME.switchTo(s,other));assert.equal(s.traits.terrestrial,8);s.traits.terrestrial=24;EV.evolve(s);assert.ok(HOME.switchTo(s,'c1'));assert.equal(s.name,'Juniper');assert.equal(s.traits.botanical,24);assert.equal(HOME.breed(s,'c1','c1'),null);
 const egg=HOME.breed(s,'c1',other,'Acorn');assert.ok(egg);assert.equal(s.food,17);assert.equal(HOME.remaining(s,egg),8);assert.equal(HOME.hatch(s,egg.id),null);assert.equal(HOME.breed(s,'c1',other),null);
 for(let i=0;i<7;i++)EV.wait(s);s=EV.sanitize(JSON.parse(JSON.stringify(s)));assert.equal(HOME.remaining(s,HOME.home(s).eggs[0]),1);assert.equal(HOME.hatch(s,egg.id),null);EV.wait(s);
 const child=HOME.hatch(s,egg.id);assert.ok(child);assert.equal(child.name,'Acorn');assert.equal(EV.total(child),0);assert.equal(child.inherited.botanical,3);assert.equal(child.inherited.terrestrial,3);assert.equal(HOME.hatch(s,egg.id),null);assert.equal(HOME.roster(s).length,3);
 child.tier=2;child.traits.botanical=24;child.form=['botanical'];assert.match(HOME.breedingReason(s,'c1',child.id),/unrelated/);assert.deepEqual(EV.sanitize(JSON.parse(JSON.stringify(s))),s);
});
test('Evolutia legacy generation archives its parent without discarding meals or eggs and old saves migrate',()=>{
 const s=EV.fresh();s.traits.aerial=24;EV.evolve(s);s.shelter=1;s.discoveries=['meadow','forest','coast'];assert.ok(HOME.cook(s,'salad'));
 const next=EV.offspring(s,'Fern');assert.ok(next);assert.equal(HOME.roster(next).length,2);assert.equal(HOME.roster(next)[1].tier,2);assert.equal(HOME.home(next).meals.salad,1);assert.ok(EV.unlocked(next,'sky'));assert.ok(HOME.switchTo(next,'c1'));assert.equal(next.tier,2);
 const prior=EV.fresh();delete prior.homestead;delete prior.opened;prior.traits.social=4;const migrated=EV.sanitize(prior);assert.ok(EV.unlocked(migrated,'ruins'));assert.equal(HOME.roster(migrated).length,1);assert.equal(migrated.homestead.ingredients.berries,2);
});
test('Evolutia immersive camera covers or fits the viewport and correctly transforms touch positions',()=>{
 for(const [w,h] of [[1280,720],[390,844],[800,800]])for(const mode of ['follow','fit'])for(const x of [.06,.5,.94])for(const y of [.07,.5,.93]){
  const t=CAM.layout(w,h,{x,y},mode);if(mode==='fit'){assert.ok(t.size<=w&&t.size<=h);assert.equal(t.x,(w-t.size)/2);assert.equal(t.y,(h-t.size)/2);}else{assert.ok(t.size>=w&&t.size>=h&&t.x<=0&&t.y<=0&&t.x+t.size>=w&&t.y+t.size>=h);}
  const p=CAM.toWorld({left:t.x,top:t.y,width:t.size,height:t.size},t.x+x*t.size,t.y+y*t.size);assert.ok(Math.abs(p.x-x)<1e-8&&Math.abs(p.y-y)<1e-8);
 }
});

const EXPANSE=require('../games/evolutia/expanse.js');
test('Evolutia continuous landscape spans 8 distinct regions with larger follow camera and reciprocal edge coordinates',()=>{
 assert.equal(Object.keys(EXPANSE.landmarks).length,8);assert.equal(EXPANSE.SCALE,2.65);
 for(const h of Object.keys(EV.habitats)){
  assert.equal(EXPANSE.scenery(h).length,3);assert.equal(EXPANSE.decorations(h).length,38);
  assert.deepEqual(EXPANSE.decorations(h),EXPANSE.decorations(h));
  for(const g of HOME.neighbors(h)){
   const p=EXPANSE.gatePoint(g),q=EXPANSE.transfer(p,g.direction),a=EXPANSE.globalPosition(h,p),b=EXPANSE.globalPosition(g.to,q);
   assert.ok(EXPANSE.dist(a,b)<.005,'coordinate shift is less than one half percent of a region');
   assert.equal(EXPANSE.gateAt(h,p).to,g.to);assert.ok(EXPANSE.canStand(h,p));assert.ok(EXPANSE.canStand(g.to,q));
   const e1=Object.fromEntries(HOME.neighbors(h).map(x=>[x.direction,true])),e2=Object.fromEntries(HOME.neighbors(g.to).map(x=>[x.direction,true]));
   const v1=CAM.regionLayout(1200,800,p,'follow',EXPANSE.SCALE,e1),v2=CAM.regionLayout(1200,800,q,'follow',EXPANSE.SCALE,e2);
   assert.equal(v1.size,v2.size);assert.equal(v1.size,3180);
   const before={x:v1.x+p.x*v1.size,y:v1.y+p.y*v1.size},after={x:v2.x+q.x*v2.size,y:v2.y+q.y*v2.size};assert.ok(EXPANSE.dist(before,after)<1e-7,'player and camera do not jump at shared borders');
  }
 }
});
test('Evolutia automatic walking routes avoid scenery and can reach every actual facility, resource, landmark and border',()=>{
 for(const h of Object.keys(EV.habitats)){
  const start={x:.5,y:.72},targets=[...HOME.landmarks,...Object.values(EXPANSE.resources),...EXPANSE.scenery(h),...HOME.neighbors(h).map(g=>EXPANSE.gatePoint(g))];
  for(const p of targets){const path=EXPANSE.route(h,start,p);assert.ok(path.length,h+' '+JSON.stringify(p));let from=start;for(const q of path){assert.ok(EXPANSE.segment(h,from,q),'route segment crosses a static obstacle');from=q;}assert.ok(EXPANSE.dist(from,p)<EXPANSE.REACH,'target accessible to interaction');}
  for(const o of EXPANSE.obstacles(h))assert.equal(EXPANSE.canStand(h,o),false);
 }
});
test('Evolutia scenic discoveries award knowledge once, cannot be claimed from other habitats, and save valid positions',()=>{
 let s=EV.fresh();const p=EXPANSE.scenery('meadow')[0];assert.equal(EV.discoverScenery(s,'forest-vista-0'),null);assert.ok(EV.discoverScenery(s,p.id));assert.equal(s.knowledge,1);assert.equal(EV.discoverScenery(s,p.id),null);assert.equal(s.scenery.length,1);
 s.positions.meadow={x:.5,y:.54};s.positions.forest={x:1e8,y:-1};s=EV.sanitize(JSON.parse(JSON.stringify(s)));assert.deepEqual(s.positions.meadow,{x:.5,y:.54});assert.equal(s.positions.forest,undefined);assert.deepEqual(s.scenery,[p.id]);assert.equal(EV.discoverScenery(s,p.id),null);
});

test('Hive Protocol living colonies: two layers, five roles, species abilities, research and evolution',()=>run('hive-protocol',' document.querySelectorAll("[data-mode]").forEach(b=>b.onclick',`
 renderUI=()=>{};reset();const p=colonies[0];assert.equal(food.length,44);assert.equal(food.filter(f=>f.layer===1).length,22);assert.equal(new Set(ownAgents(p).map(a=>a.role)).size,5);
 const scoutAgent=ownAgents(p).find(a=>a.role==='scout');scoutAgent.x=tunnels[0].x;scoutAgent.y=tunnels[0].y;scoutAgent.layer=0;travel(scoutAgent,{...tunnels[0],layer:1},63,.1);assert.equal(scoutAgent.layer,1);
 p.resin=100;p.mineral=100;p.stock=100;for(const id of Object.keys(techs))assert.ok(research(p,id));assert.equal(research(p,'logistics'),false);assert.equal(p.tech.size,5);
 assert.ok(activate(p));assert.equal(p.ability,12);assert.equal(activate(p),false);
 for(let i=0;i<food.length;i++)p.known.add(i);for(let i=0;i<3;i++){p.build=0;p.stock=100;p.resin=100;assert.ok(expand(p));}evolve(p);assert.equal(p.tier,3);assert.equal(homes(p).length,4);assert.equal(p.max,140);
 refreshTerritory();assert.ok(p.territory>0);assert.ok(territoryMaps.every(x=>x.length===COLS*ROWS));
`));

test('Hive Protocol objective modes and campaign transitions are distinct',()=>run('hive-protocol',' document.querySelectorAll("[data-mode]").forEach(b=>b.onclick',`
 renderUI=()=>{};for(const mode of Object.keys(scenarios)){$('scenario').value=mode;reset();const p=colonies[0];assert.equal(colonies.length,1+scenarios[mode].rivals);
 if(mode==='classic'){p.stock=GOAL;checkWin();assert.equal(outcome,'victory');}
 else if(mode==='survival'){t=150;checkWin();assert.equal(outcome,'victory');}
 else if(mode==='civilization'){p.tech=new Set(['logistics','senses','medicine']);p.nests=[0,1,2].map(i=>({x:i*30,y:20,layer:0,hp:65,max:65,c:p}));evolve(p);checkWin();assert.equal(outcome,'victory');}
 else if(mode==='conquest'){colonies.slice(1).forEach(c=>c.hp=0);checkWin();assert.equal(outcome,'victory');}
 else if(mode==='ecosystem'){for(let i=0;i<22;i++)p.known.add(i);p.stock=120;p.nests.push({c:p,x:100,y:100,layer:1,hp:65,max:65});checkWin();assert.equal(outcome,'victory');}
 else{t=9999;checkWin();assert.equal(result,'');}}
 $('scenario').value='campaign';reset();assert.equal(campaign.length,5);assert.equal(campaignActive,true);assert.equal(scenario,'classic');mission=1;reset(true);assert.equal(scenario,'ecosystem');assert.equal(biome,'forest');
`));

test('Hive Protocol simulates reproducibly bounded agents and resource transfers',()=>run('hive-protocol',' document.querySelectorAll("[data-mode]").forEach(b=>b.onclick',`
 renderUI=()=>{};for(const kind of Object.keys(species)){$('species').value=kind;reset();const p=colonies[0];p.mode='gather';for(let i=0;i<400&&!result;i++)update(.05);assert.ok(agents.every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=5&&a.x<=W-5&&a.y>=5&&a.y<=H-5&&a.hp>0));assert.ok(colonies.every(c=>c.stock>=0&&c.resin>=0&&c.mineral>=0&&c.nests.length<=5));assert.ok(food.every(f=>f.amount>=0&&f.amount<=f.max));assert.ok(ownAgents(p).length<=28+p.tier*12);}
`));

test('Numeria checkpoint progression, hint limits, shop, skill tree and anti-farming',()=>{
 const p=NP.fresh(50);assert.ok(NP.valid(p));assert.equal(p.best,50);assert.equal(p.unlocked,1);
 const reward=NP.reward(p,'campaign:1',1,3,100);assert.ok(reward.first);assert.equal(p.unlocked,2);assert.equal(p.credits,28);
 assert.equal(NP.reward(p,'campaign:1',1,3,100).credits,0);const credit=p.credits;
 for(let i=0;i<3;i++)assert.ok(NP.takeHint(p,'campaign:2'));assert.equal(NP.hintLeft(p,'campaign:2'),0);assert.ok(NP.takeHint(p,'campaign:2'));assert.equal(p.inventory.focus,0);assert.equal(NP.takeHint(p,'campaign:2'),false);
 assert.ok(NP.buy(p,'focus'));assert.equal(p.credits,credit-5);assert.ok(NP.equip(p,'staff',1));assert.equal(NP.gear(p).staff,3);assert.ok(NP.equip(p,'staff',0));assert.equal(NP.gear(p).staff,0);assert.ok(NP.equip(p,'staff',1));assert.equal(p.credits,credit-23);
 for(let n=2;n<=100;n++){const x=NP.reward(p,'campaign:'+n,n,2,n*100);assert.equal(x.points,n%5===0?1:0);assert.equal(p.unlocked,Math.min(100,n+1));}
 assert.equal(NP.ultimateRank(p),2);assert.ok(NP.upgrade(p,'force'));assert.equal(p.skills.force,1);assert.ok(NP.valid(JSON.parse(JSON.stringify(p))));
 const before=p.credits;assert.ok(NP.reward(p,'daily:2026-12-29:21',1,3,300).first);assert.equal(NP.reward(p,'daily:2026-12-29:21',1,3,300).credits,0);assert.equal(p.credits,before+10);assert.equal(NP.valid({...p,credits:-1}),false);
});
test('Numeria exact resonance strategy can win every campaign guardian on normal without purchases',()=>{
 for(let stage=10;stage<=100;stage+=10){const c=NR.config('campaign',stage),rng=NR.rng('boss-test-'+stage);let h=NR.hand(c.k,rng),hp=100,shield=0,enemy=c.maxHP,armor=0,energy=0;
  for(let turn=0;turn<60&&hp>0&&enemy>0;turn++){
   if(energy===12){const u=NR.ultimate('arithmancer');const blocked=Math.min(armor,u.damage);armor-=blocked;enemy-=u.damage-blocked;shield=Math.min(60,shield+u.shield);energy=0;}
   else{const t=NR.target(h,c.k,rng,c.chain),weak=NR.weakness(c.k,t.result,t.ops,true),kind=hp<=40?'mend':shield<10?'ward':'strike',x=NR.effect({r:t.result,ops:t.ops,match:true,spell:kind,cls:'arithmancer',streak:turn,turn,weak,region:c.region});const blocked=Math.min(armor,x.damage);armor-=blocked;enemy-=x.damage-blocked;hp=Math.min(100,hp+x.heal);shield=Math.min(60,shield+x.shield);energy=Math.min(12,energy+x.charge);for(const i of t.picks)h[i]=NR.rune(c.k,rng);}
   if(enemy<=0)break;const move=NR.intent(c,turn);if(move.kind==='heal')enemy=Math.min(c.maxHP,enemy+move.amount);else if(move.kind==='guard')armor=Math.min(60,armor+move.amount);else{const blocked=Math.min(shield,move.amount);shield-=blocked;hp-=move.amount-blocked;}
  }
  assert.ok(enemy<=0&&hp>0,'Guardian failed: '+stage);
 }
});


test('Paradox 1,000 distinct campaign levels and 51 daily boards have verified optimal solutions',()=>{
 const unique=new Set();
 function verify(p){const rows=p.rows;assert.ok(PRules.validRows(rows));const id=rows.join('');assert.ok(!unique.has(id),'Repeated board '+p.name);unique.add(id);const l=PRules.parse(rows),path=PRules.solve(l,PRules.start(l));assert.ok(path&&path.length>0);assert.equal(path.length,p.par);let s=PRules.start(l);for(const d of path){s=PRules.slide(l,s,d);assert.ok(s.result==='stop'||s.result==='win');}assert.equal(s.result,'win');assert.equal(s.m,l.all);}
 assert.equal(PCatalog.COUNT,1000);assert.equal(PCatalog.DAILIES,51);
 for(let i=0;i<PCatalog.COUNT;i++)verify(PCatalog.level(i));for(let i=0;i<PCatalog.DAILIES;i++)verify(PCatalog.daily(i));assert.equal(unique.size,1051);
 for(let i=0;i<50;i++){const a=PCatalog.seededReality('seed-'+i),b=PCatalog.seededReality('seed-'+i);assert.deepEqual(a,b);assert.equal(PRules.solve(PRules.parse(a.rows),PRules.start(PRules.parse(a.rows))).length,a.par);}
});
test('Paradox new obstacles, original anchors, one-way membranes, paired gates and assists',()=>{
 const {parse,start,slide,solve}=PRules;
 const a=parse(['#######','#P.O.E#','#######']);const x=slide(a,start(a),3);assert.equal(x.i,a.a.indexOf('O'));assert.equal(x.result,'stop');assert.equal(slide(a,x,3).result,'win');
 const b=parse(['######','#Pl.E#','######']);assert.equal(slide(b,start(b),3).i,b.start);
 const c=parse(['#######','#P.T.E#','#######']);assert.equal(slide(c,start(c),3).result,'win');assert.equal(slide(c,{...start(c),g:1},3).result,'stop');
 const k=parse(['########','#PK.D.E#','########']);assert.equal(slide(k,start(k),3).result,'win');assert.equal(slide(k,{...start(k),i:k.a.indexOf('D')-1},3).steps,0);
 const q=parse(['#######','#P.C.E#','#######']);const cross=slide(q,start(q),3);assert.equal(cross.b,1);assert.equal(slide(q,{...cross,result:'stop'},1).i,q.a.indexOf('C')+1);assert.equal(start(q).b,0);
 const r=parse(['#####','#PV##','#.E##','#####']);assert.equal(slide(r,start(r),3).result,'win');assert.equal(slide(r,start(r),3).d,2);
 const h=parse(['#######','#P.X.E#','#######']);assert.equal(slide(h,start(h),3).result,'dead');const ward=slide(h,start(h),3,true,{ward:true});assert.equal(ward.result,'stop');assert.equal(ward.wardUsed,true);assert.equal(slide(h,ward,3).result,'win');assert.equal(slide(h,start(h),3,true,{anchor:true}).i,h.start+1);assert.deepEqual(PRules.assistedHint(h,start(h),{ward:true}),[3,3]);
 for(const [n,chars] of [[31,'KD'],[71,'C'],[121,'V']]){const p=PCatalog.level(n-1),l=parse(p.rows),v=PRules.traceSolution(p.rows,solve(l,start(l))).visited;for(const c of chars)assert.ok(v.has(c));}
});
test('Paradox daily rotation, theme regions and sentinel milestones',()=>{
 const epoch=17*Math.floor(Date.parse('2026-12-29T00:00:00Z')/86400000/17),all=[];
 for(let d=0;d<17;d++){const day=new Date((epoch+d)*86400000).toISOString().slice(0,10),ids=PCatalog.schedule(day);assert.equal(new Set(ids).size,3);assert.deepEqual(ids,PCatalog.schedule(day));all.push(...ids);}
 assert.equal(new Set(all).size,51);assert.ok(all.every(i=>i>=0&&i<51));
 assert.equal(new Set(Array.from({length:100},(_,i)=>PCatalog.theme(i*10+1).name)).size,100);
 assert.equal(new Set(Array.from({length:100},(_,i)=>PCatalog.theme(i*10+1).hue+':'+PCatalog.theme(i*10+1).accent)).size,100);
 for(let n=1;n<=1000;n++)assert.equal(!!PProgress.sentinel(n,3),n%10===0);
});
test('Paradox persistent hints, shop, first-clear rewards and anti-farming sentinel counters',()=>{
 const P=PProgress,p=P.fresh({'campaign:0':{medal:3,moves:2}});assert.ok(P.valid(p));assert.equal(p.medals['campaign:0'].medal,3);
 for(let i=0;i<3;i++)assert.equal(P.useHint(p,'campaign:1'),'free');assert.equal(P.hintsLeft(p,'campaign:1'),0);const reload=JSON.parse(JSON.stringify(p));assert.equal(P.useHint(reload,'campaign:1'),'compass');assert.equal(P.useHint(reload,'campaign:1'),null);
 assert.ok(P.buy(p,'ward'));assert.equal(p.credits,7);assert.equal(p.inventory.ward,3);assert.ok(P.use(p,'ward'));assert.equal(p.inventory.ward,2);
 const boss=P.sentinel(10,3);assert.equal(P.encounterTurn(boss,0,false,p).message,'');P.encounterTurn(boss,0,false,p);const hit=P.encounterTurn(boss,0,false,p);assert.match(hit.message,/−1 crystal/);assert.equal(p.credits,6);
 P.encounterTurn(boss,1,false,p);assert.equal(boss.hp,2);P.encounterTurn(boss,0,false,p);const blocked=P.encounterTurn(boss,1,true,p);assert.equal(blocked.wardUsed,true);assert.equal(boss.hp,2);assert.equal(p.credits,6);
 assert.ok(P.pulse(boss));assert.equal(boss.hp,1);P.encounterTurn(boss,3,false,p);assert.equal(boss.hp,0);assert.equal(boss.hits,1);
 const first=P.reward(p,'campaign:9',3,6,{mode:'campaign',n:10,boss});assert.equal(first.crystals,18);assert.equal(first.bonus,6);const after=p.credits;assert.equal(P.reward(p,'campaign:9',3,6,{mode:'campaign',n:10,boss}).crystals,0);assert.equal(p.credits,after);
 assert.equal(P.reward(p,'daily:2026-12-29:5',1,8,{mode:'daily',n:0,boss:null}).crystals,5);assert.equal(P.reward(p,'daily:2026-12-29:5',2,6,{mode:'daily',n:0,boss:null}).crystals,0);
 assert.equal(P.reward(p,'seeded:example',3,3,{mode:'seeded',n:0,boss:null}).crystals,0);assert.equal(P.medal(4,4,0,0,0),3);assert.equal(P.medal(5,4,0,0,0),2);assert.equal(P.medal(4,4,1,0,0),1);assert.equal(P.medal(4,4,0,0,1),1);assert.ok(P.valid(p));
});
test('Hive CSS world camera covers portrait and landscape without distortion or out-of-bounds panning',()=>{
 const {layout,toWorld}=require('../games/hive-protocol/camera.js');
 for(const [w,h] of [[390,844],[844,390],[1280,720],[400,300]]){
  for(const position of [{x:52,y:180},{x:10000,y:-10000},{x:240,y:180}]){
   const fill=layout(w,h,480,360,position,'fill'),fit=layout(w,h,480,360,position,'fit');
   assert.ok(fill.x<=0.001&&fill.y<=0.001&&fill.width+fill.x>=w-.001&&fill.height+fill.y>=h-.001);
   assert.ok(Math.abs(fill.width/fill.height-4/3)<1e-6);
   assert.ok(fit.width<=w+.001&&fit.height<=h+.001&&fit.x>=-.001&&fit.y>=-.001);
   assert.equal(fit.zoom,1);
   const rect={left:fill.x,top:fill.y,width:fill.width,height:fill.height};
   const p=toWorld(rect,rect.left+rect.width*.25,rect.top+rect.height*.75,480,360);
   assert.ok(Math.abs(p.x-120)<1e-6&&Math.abs(p.y-270)<1e-6);
   assert.ok(toWorld(rect,rect.left-5,rect.top,480,360).x<0);
  }
 }
});
