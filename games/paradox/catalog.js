/* Authored originals and deterministic 1,000-reality campaign. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./rules.js'):root.ParadoxRules,typeof module==='object'&&module.exports?require('./catalog-data.js'):root.ParadoxCatalogData);if(typeof module==='object'&&module.exports)module.exports=api;else root.ParadoxCatalog=api;})(globalThis,function(R,data){
'use strict';
const original=[["#######", "#P....#", "#.##..#", "#....E#", "#######"], ["#######", "#P.*..#", "#.###.#", "#...*E#", "#######"], ["#######", "#.P.X##", "#..E..#", "####..#", "###X..#", "#.#..*#", "#######"], ["########", "##..#.P#", "#....#.#", "#.B.A..#", "#.*...##", "#.E....#", "########"], ["########", "#A.*.#.#", "###....#", "#..XE..#", "#......#", "#B.P#..#", "#..*...#", "########"], ["########", "##P....#", "#.....##", "#....E##", "#....G.#", "#XS##*.#", "#......#", "########"], ["#########", "#....#..#", "#X.**..##", "#P.G...##", "##.E..X##", "#S......#", "#...#.#.#", "#########"], ["#########", "#.*.....#", "##XBP.G.#", "#X..#..##", "#...###.#", "#......##", "#A#S....#", "#.E*....#", "#########"], ["##########", "#.#.X.#.E#", "#..*...G##", "#B..*...##", "#.#..X#..#", "###.A.S..#", "#X..*#P..#", "#.##.....#", "##########"]];
original.push(...[["#########","#...#...#","#.....O##","#*#.O...#","#..O#..##","#...X...#","#....#.*#","#.XE.#*P#","#########"],["#########","#P.**O..#","##.....##","##O#....#","#....E.##","#....O..#","#...X...#","#.*....X#","#########"],["#########","#...X...#","#.......#","#....#.##","#P..E.*O#","#..O..O.#","###...*.#","#.X.*...#","#########"],["#########","#.P..#d.#","#...*...#","#l....#.#","#..X#..##","#....u**#","##.r#...#","#X..#..E#","#########"],["#########","#.P*..X##","#.......#","#*.#.#.##","#d...#.l#","##....#r#","#XE.*.#.#","#u......#","#########"],["#########","###...u.#","#....##.#","#X..l.#X#","#....r###","#d##**#*#","#....#P.#","#......E#","#########"],["#########","###..#*.#","#.....G.#","#P..S*.##","##.E...##","#.....TX#","#.*.X##.#","##......#","#########"],["#########","#...#X..#","#.T..*P.#","#..#...##","#.#X...S#","#E......#","#*.....##","#.#*...G#","#########"],["#########","#..S..*.#","#P#T#.#.#","#**.....#","##.#..#.#","#G#X.#..#","##X.....#","##.E....#","#########"],["#########","#.O....E#","#..S#A#u#","##.###G.#","#*P.#.#.#","#.rT...##","##..*XX.#","#.#*B...#","#########"],["#########","#....#*.#","#X#X..A.#","#O..TP..#","#..*.G.E#","##..S...#","#B#.....#","#*u.#.r.#","#########"],["#########","#.X#...T#","#..#.SrG#","#...#..*#","#*A#X...#","#*..P..E#","#.B..O..#","###..#u.#","#########"]]);
const originalNames=['First Shift','Fragments','The Abyss','Wormhole','Event Horizon','The Lock','Causality','Fractured Reality','Final Paradox'];
originalNames.push(...["Still Point", "Anchor Field", "The Long Fall", "Vector Lock", "One-Way Wound", "Directional Rift", "Counterphase", "Mirror Gates", "Inverted Cause", "Broken Continuum", "Spacetime Knot", "The Last Dimension"]);
const originalIntros=['Change gravity to slide to the exit.','Collect both shards before entering the exit.','Red fractures destroy you. Rewind to recover.','Blue and violet portals are linked.','Combine portals, shards and hazard avoidance.','Cross a gold switch to toggle the gate.','Plan your route through the gate.','Portals and gates reshape your path.','Bring every rule together.'];
originalIntros.push(...["Anchors stop momentum even in open space. Plan where gravity ends.", "Use anchors like temporary stopping points to reach hidden shards.", "Cross the anchor field and collect every fragment.", "One-way membranes admit only their displayed direction.", "Find the correct approach to each membrane.", "Combine directional constraints with hazards and shards.", "A switch opens regular gates and closes inverse gates.", "Alternate gate states to reach both sides of reality.", "Plan carefully when gates share a switch.", "Anchors, membranes, portals and paired gates collide.", "Every shift reshapes the possible route.", "Restore the final fractured dimension."]);
const COUNT=1000,DAILIES=51;
const realmNames=['Amethyst Observatory','Emerald Wilds','Cinder Citadel','Abyssal Ocean','Golden Dunes','Moonlit Glacier','Crimson Foundry','Jade Sanctum','Storm Cathedral','Obsidian Expanse'];
const variants=['Outer Reach','Echo','Labyrinth','Crossing','Hollow','Citadel','Nexus','Deep Rift','Ascension','Infinity'];
const hues=[270,145,18,206,43,190,340,164,232,295];
function theme(n){const index=Math.max(0,Math.min(99,Math.floor((n-1)/10))),family=index%10,variant=Math.floor(index/10);return {index,family,variant,hue:(hues[family]+variant*6)%360,accent:(hues[family]+45+variant*13)%360,name:realmNames[family]+' · '+variants[variant]};}
function level(index){
 if(!Number.isInteger(index)||index<0||index>=COUNT)throw RangeError('Invalid campaign level');
 const n=index+1,t=theme(n);
 if(index<original.length){const rows=original[index],l=R.parse(rows);return {rows,par:R.solve(l,R.start(l)).length,name:originalNames[index],intro:originalIntros[index],n,theme:t};}
 const [nonce,par]=data.campaign[index-original.length],rows=R.candidate('campaign-v3',n,nonce);
 const intro=n===31?'Collect the moon key to open sealed doors.':n===71?'Cracked bridges collapse behind you. Plan your route before crossing.':n===121?'Rotors turn gravity clockwise as you pass through.':n%10===0?'A Rift Sentinel guards this reality. Shards damage it; counter attacks with a Ward or Pulse.':'Collect every shard, then reach the exit.';
 return {rows,par,name:t.name.split(' · ')[0]+' '+((index%10)+1),intro,n,theme:t};
}
function daily(id){
 if(!Number.isInteger(id)||id<0||id>=DAILIES)throw RangeError('Invalid daily reality');
 const [n,nonce,par]=data.daily[id];return {rows:R.candidate('daily-v3:'+id,n,nonce),par,name:'Daily Reality '+(id+1),intro:'Solve this daily reality to earn crystals once today.',n,theme:theme(n),id};
}
function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
function schedule(date=dayKey()){
 const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
 if(!Number.isFinite(day))throw RangeError('Invalid daily date');
 const cycle=Math.floor(day/17),slot=((day%17)+17)%17,random=R.seeded('daily-rotation-v3:'+cycle),ids=Array.from({length:DAILIES},(_,i)=>i);
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
 return ids.slice(slot*3,slot*3+3);
}
function seededReality(seed){
 const n=22+Math.floor(R.seeded(seed)()*979);
 for(let nonce=0;nonce<240;nonce++){
  const rows=R.candidate('seed-v3:'+seed,n,nonce);if(!R.validRows(rows))continue;
  const l=R.parse(rows),path=R.solve(l,R.start(l));if(path&&path.length>=R.tierMin(n)&&path.length<=35)return {rows,par:path.length,name:'Seeded Reality',intro:'Practice freely. Seeded realities earn medals, but do not generate currency.',n,theme:theme(n)};
 }
 const p=level(n-1);return {...p,name:'Seeded Reality',intro:'Practice reality. Collect all shards and reach the exit.'};
}
return Object.freeze({COUNT,DAILIES,level,daily,dayKey,schedule,seededReality,theme,original});
});
