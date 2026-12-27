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
test('Chainbound adjacency, valid chains, combos, refill and available moves',()=>run('chainbound',"$('ultimate').addEventListener",`
 renderBoard=()=>{};renderStats=()=>{};startGame();
 assert.equal(adjacent(4,5),false);assert.equal(adjacent(0,6),true);
 assert.equal(multiplier(3),1);assert.equal(multiplier(4),1.5);assert.equal(multiplier(6),2);
 board=Array(25).fill(0);board[1]=1;selectTile(0);selectTile(1);assert.equal(chain.length,1);
 selectTile(6);assert.equal(chain.length,2);selectTile(0);assert.equal(chain.length,1);
 board=Array.from({length:25},(_,i)=>i%5);chain=[0,5];refillBoard();assert.equal(board.length,25);assert.ok(board.every(x=>Number.isInteger(x)&&x>=0&&x<5));assert.equal(board[20],0);
 for(let n=0;n<100;n++){newBoard();assert.ok(board.some((x,a)=>board.some((y,b)=>x===y&&adjacent(a,b))));}
`));
test('Evolutia evolution thresholds, dominant branch and hybrid',()=>run('evolutia',"$('training').addEventListener",`
 render=()=>{};say=()=>{};fresh();gain('power',7);evolve();assert.equal(s.tier,0);gain('power');evolve();assert.equal(s.tier,1);assert.equal(s.form,'power');gain('power',16);evolve();assert.equal(s.tier,2);assert.equal(s.form,'power');
 fresh();gain('power',8);evolve();gain('power',4);gain('guard',12);evolve();assert.equal(s.form,'hybrid');assert.equal(s.tier,2);
`));
test('Hive Protocol resource transfer, role preference, trail decay and victory',()=>run('hive-protocol',' document.querySelectorAll("[data-mode]").forEach(b=>b.onclick',`
 renderUI=()=>{};reset();const c=colonies[0],a=agents.find(a=>a.c===c&&a.role==='worker');a.x=c.x;a.y=c.y;a.carry=5;const stock=c.stock;worker(a,.05);assert.equal(c.stock,stock+5);assert.equal(a.carry,0);c.mode='scout';assert.equal(roleToBirth(c),'scout');
 c.trail[0]=10;update(.05);assert.ok(c.trail[0]<10&&c.trail[0]>0);assert.ok(colonies.every(c=>c.stock>=0));colonies[1].hp=-1;update(.05);assert.match(result,/VICTORY/);
`));
test('Numeria arithmetic, primes, divisibility bonuses and attainable targets',()=>run('numeria','  buildButtons();',`
 assert.equal(calculate(8,2,'÷'),4);assert.equal(calculate(7,2,'÷'),null);assert.equal(calculate(2,8,'−'),null);assert.equal(calculate(9,3,'^'),null);assert.equal(calculate(2,3,'^'),8);assert.equal(prime(1),false);assert.equal(prime(97),true);assert.equal(prime(91),false);
 target=999;spell='ward';assert.match(effect(6).bonus,/Even/);spell='mend';assert.match(effect(9).bonus,/Triple/);
 for(let t=0;t<100;t++){hand=Array.from({length:6},random);const n=newTarget();assert.ok(hand.some((a,i)=>hand.some((b,j)=>i!==j&&ops.some(o=>calculate(a,b,o)===n))));}
`));
test('Paradox gravity, shards, portals and reversible snapshots',()=>run('paradox',"document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener",`
 const l=parse(['#####','#P*E#','#####']);const start={i:l.start,m:0,g:0};const t=slide(l,start,3,true);assert.equal(t.result,'win');assert.equal(t.m,1);assert.equal(start.m,0);assert.equal(solve(l,start).length,1);
 const portal=parse(['#######','#PA#BE#','#######']);const p=slide(portal,{i:portal.start,m:0,g:0},3,true);assert.equal(p.result,'win');assert.ok(p.path.some(x=>x.i===portal.B));
 render=()=>{};say=()=>{};state={i:4,m:1,g:1,moves:1};history=[{i:1,m:0,g:0,moves:0}];rewinds=0;locked=false;undo();assert.equal(state.i,1);assert.equal(state.m,0);assert.equal(state.g,0);assert.equal(rewinds,1);
`));
test('Spinfinity collision, stamina, dash cooldown and battle outcomes',()=>run('spinfinity',"$('special').addEventListener",`
 setup();start();p.x=170;p.y=180;e.x=190;e.y=180;p.vx=100;e.vx=-100;p.vy=e.vy=0;collide();assert.ok(p.vx<100&&e.vx>-100);assert.ok(p.hp<100&&e.hp<100);assert.equal(energy,14);
 const hp=p.hp;dash(1,0);assert.equal(p.hp,hp-3);dash(1,0);assert.equal(p.hp,hp-3);
 e.hp=0;update(0);assert.equal(state,'end');assert.equal(won,true);assert.equal(wins,1);
`));
