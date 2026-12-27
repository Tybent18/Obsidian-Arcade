// Original Spinfinity mechanics and content. No real-world product assets.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SpinCatalog = api;
})(typeof globalThis === 'object' ? globalThis : this, () => {
  'use strict';
  const version = 1, storageKey = 'spinfinity-garage-v1';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const types = {
    attack:{label:'Attack',desc:'High contact force; costly movement.',color:'#ff875e'},
    defense:{label:'Defense',desc:'Heavy, stable and resistant to recoil.',color:'#77b9ff'},
    stamina:{label:'Stamina',desc:'Low energy loss and long spin life.',color:'#78e3af'},
    speed:{label:'Speed',desc:'Rapid repositioning and short dash cooldown.',color:'#ffcc63'},
    balance:{label:'Balance',desc:'Versatile across the main combat traits.',color:'#c7a0ff'},
    control:{label:'Control',desc:'Precise handling and deliberate counters.',color:'#7de7e5'},
    dark:{label:'Dark',desc:'Reverse rotation, attack absorption, Dark Move and Dark Awakening.',color:'#cc80ff'}
  };
  const themes = {animal:'Animal',plant:'Plant',mythology:'Mythology',deity:'Celestial / deity',mechanical:'Mechanical',elemental:'Elemental',cosmic:'Cosmic',abstract:'Abstract',zodiac:'Zodiac'};
  const cores = {
    attack:{name:'Ember Kestrel',type:'attack',theme:'animal',art:'attack',color:'#ff7a3d',mass:1.04,atk:1.30,drain:2.65,dash:248,guard:.96,lock:1,desc:'Sweeping talons and explosive impact.'},
    defense:{name:'Azure Bulwark',type:'defense',theme:'animal',art:'defense',color:'#73baff',mass:1.42,atk:.91,drain:2.25,dash:190,guard:.76,lock:1.18,desc:'Broad shield plates protect its central lock.'},
    stamina:{name:'Verdant Halo',type:'stamina',theme:'plant',art:'stamina',color:'#68eba6',mass:1.02,atk:.87,drain:1.35,dash:210,guard:.94,lock:1.06,desc:'Rotational efficiency outlasts the opposition.'},
    speed:{name:'Volt Mirage',type:'speed',theme:'animal',art:'speed',color:'#ffcf63',mass:.94,atk:1.13,drain:2.75,dash:285,guard:1.01,lock:.92,desc:'Quick acceleration, sharp angles and evasive dashes.'},
    balance:{name:'Lunar Aegis',type:'balance',theme:'deity',art:'balance',color:'#c2a1ff',mass:1.15,atk:1.04,drain:2.04,dash:230,guard:.88,lock:1.08,desc:'Balanced contact geometry and a reinforced lock.'},
    control:{name:'Prism Warden',type:'control',theme:'mythology',art:'control',color:'#76e4e3',mass:1.1,atk:1.01,drain:1.95,dash:235,guard:.9,lock:1.12,desc:'Fine handling and controlled defensive responses.'},
    dark:{name:'Dark Revenant',type:'dark',theme:'cosmic',art:'dark',color:'#c380ff',mass:1.08,atk:1.24,drain:2.6,dash:244,guard:1.05,lock:.94,desc:'A volatile void drake that awakens when spin is low.'}
  };
  // The fusion wheel is the combat archetype and prefix, not the faceplate or contact ring.
  const wheels=Object.fromEntries(Object.entries(cores).map(([id,core])=>[id,{prefix:core.name.split(' ')[0],nativeName:core.name.split(' ').slice(1).join(' '),name:core.name.split(' ')[0]+' Fusion Wheel',type:id,spin:id==='dark'?-1:1}]));
  const pilots = {
    riven:{name:'Riven Sol',role:'The Challenger',art:'attack',core:'attack',desc:'Direct, fearless and always chasing a clean strike.'},
    kaia:{name:'Kaia Venn',role:'The Anchor',art:'defense',core:'defense',desc:'Patient strategist who reads the opponent.'},
    oren:{name:'Oren Vale',role:'The Endurance Ace',art:'stamina',core:'stamina',desc:'Trusts rhythm, stamina and long battles.'},
    jace:{name:'Jace Flint',role:'The Sprinter',art:'speed',core:'speed',desc:'Lives for angles, timing and fast repositioning.'},
    selene:{name:'Selene Rook',role:'The Tactician',art:'balance',core:'balance',desc:'Combines offense and defense with precision.'},
    noa:{name:'Noa Vey',role:'The Engineer',art:'control',core:'control',desc:'Experiments with mechanical interactions.'},
    dax:{name:'Dax Umbra',role:'The Eclipse',art:'dark',core:'dark',desc:'Turns desperate situations into decisive counters.'}
  };
  // Cosmetic faceplates are independent of chassis and combat class.
  const faceplateThemes = {
    animal:[['wolf','Moonfang','◆','#8ed6ff'],['eagle','Sunwing','✦','#ffb570']],
    plant:[['rose','Crimson Briar','✿','#ff82a1'],['lotus','Jade Lotus','❋','#79efba']],
    mythology:[['dragon','Runed Wyrm','✧','#a6a0ff'],['phoenix','Ash Phoenix','✶','#ff9461']],
    deity:[['sun','Solar Throne','☼','#ffdb80'],['moon','Lunar Oracle','☾','#c3d3ff']],
    mechanical:[['gear','Clockwork Crown','⚙','#a2ebdf'],['circuit','Circuit Heart','⊞','#69cfff']],
    elemental:[['flame','Cinder Crest','▲','#ff856a'],['frost','Frost Sigil','❄','#8de9ff']],
    cosmic:[['nebula','Nebula Eye','◎','#ca91ff'],['comet','Comet Seal','✵','#92e4ff']],
    abstract:[['spiral','Infinite Spiral','◉','#ec83d2'],['fracture','Fractal Prism','◇','#94f3e9']],
    zodiac:[['aries','Aries Ram','♈','#ff9b80'],['taurus','Taurus Bull','♉','#a8ed98'],['gemini','Gemini Twins','♊','#94ddff'],['cancer','Cancer Crab','♋','#e0b8ff'],['leo','Leo Lion','♌','#ffd06e'],['virgo','Virgo Maiden','♍','#a9e4b8'],['libra','Libra Scales','♎','#f4c2e3'],['scorpio','Scorpio Sting','♏','#f0849e'],['sagittarius','Sagittarius Archer','♐','#f9c780'],['capricorn','Capricorn Goat','♑','#b3bfd9'],['aquarius','Aquarius Tide','♒','#73e7ff'],['pisces','Pisces Pair','♓','#c1a4ff']]
  };
  const faces={native:{name:'Original Emblem',price:0,desc:'Use the default faceplate identity of the equipped fusion wheel.',stats:{},theme:null,color:'#a7c1dc',glyph:'✦'}};
  for(const [theme,entries] of Object.entries(faceplateThemes))for(const [id,name,glyph,color] of entries)faces[id]={name,identity:theme==='zodiac'?name.split(' ')[0]:name,price:theme==='zodiac'?85:65,desc:themes[theme]+' faceplate · changes name and emblem, not combat class.',theme,glyph,color,stats:{}};
  const items = {
    face:faces,
    ring:{
      talon:{name:'Talon Ring',price:0,desc:'Angular contact points; strong knockback.',stats:{atk:.12,lock:-.04}},
      shield:{name:'Shield Ring',price:0,desc:'Rounded, broad contact edge.',stats:{guard:-.09,mass:.09,atk:-.05}},
      orbit:{name:'Orbit Ring',price:0,desc:'Evenly distributed outer weight.',stats:{drain:-.16,mass:.03}},
      razor:{name:'Razor Ring',price:0,desc:'Light, sharp and fast.',stats:{dash:18,mass:-.05,lock:-.04}},
      crescent:{name:'Crescent Ring',price:0,desc:'Versatile curved contact geometry.',stats:{atk:.03,guard:-.025}},
      prism:{name:'Prism Ring',price:0,desc:'Segmented surfaces for controlled deflection.',stats:{guard:-.035,lock:.045}},
      hammer:{name:'Hammer Ring',price:160,desc:'High impact at the expense of energy and stability.',stats:{atk:.26,mass:.13,drain:.3,lock:-.12}},
      smooth:{name:'Glide Ring',price:145,desc:'Low recoil and efficient contact.',stats:{drain:-.28,guard:-.06,atk:-.12}},
      trident:{name:'Trident Ring',price:210,desc:'Three aggressive contact lobes for heavy strikes.',stats:{atk:.34,drain:.35,lock:-.15}},
      fortress:{name:'Fortress Ring',price:220,desc:'Reinforced perimeter absorbs impact.',stats:{guard:-.16,mass:.18,dash:-24}},
      cyclone:{name:'Cyclone Ring',price:200,desc:'Light swept edges favor quick movement.',stats:{dash:39,mass:-.12,drain:.17}}
    },
    weight:{
      standard:{name:'Alloy Weight',price:0,desc:'Neutral mass distribution.',stats:{}},
      dense:{name:'Dense Tungsten Weight',price:180,desc:'Higher mass and recoil resistance; slower dashes.',stats:{mass:.25,dash:-19,drain:.13,guard:-.025}},
      perimeter:{name:'Perimeter Weight',price:150,desc:'More rotational inertia; vulnerable to heavy contact.',stats:{drain:-.33,mass:.08,lock:-.045}},
      light:{name:'Hollow Alloy Weight',price:120,desc:'Less mass, faster movement, easier to knock away.',stats:{mass:-.17,dash:36,guard:.07}},
      coreballast:{name:'Core Ballast',price:205,desc:'Centered weight improves lock and protection.',stats:{mass:.17,lock:.15,guard:-.065,dash:-15}},
      flywheel:{name:'Titan Flywheel',price:245,desc:'Heavy outer flywheel conserves spin.',stats:{mass:.3,drain:-.46,dash:-29}}
    },
    coupler:{
      mid:{name:'Standard Coupler',price:0,desc:'Neutral height and lock strength.',stats:{height:0}},
      low:{name:'Low Coupler',price:110,desc:'Low center of gravity; stable lock, limited reach.',stats:{height:-.45,lock:.1,atk:-.06,guard:-.035}},
      high:{name:'High Coupler',price:110,desc:'Greater upper impact reach; more exposed.',stats:{height:.45,atk:.14,lock:-.12,guard:.04}},
      reinforced:{name:'Reinforced Coupler',price:180,desc:'Improved burst resistance; additional mass.',stats:{height:0,lock:.29,mass:.1,dash:-9}},
      flex:{name:'Flex Coupler',price:195,desc:'Flexible coupling protects against recoil but weakens reach.',stats:{height:-.2,guard:-.09,lock:.17,atk:-.06}},
      striker:{name:'Striker Coupler',price:210,desc:'Elevated impact alignment; vulnerable lock.',stats:{height:.3,atk:.21,lock:-.15,dash:8}}
    },
    tip:{
      flat:{name:'Flat Drive Tip',price:0,desc:'Aggressive movement; high energy use.',stats:{dash:21,drain:.22,friction:-.055}},
      round:{name:'Ball Tip',price:0,desc:'Stable movement and low recoil.',stats:{guard:-.035,friction:.06}},
      needle:{name:'Needle Tip',price:0,desc:'Low contact friction; reduced movement.',stats:{drain:-.21,dash:-23,friction:.02}},
      glide:{name:'Glide Tip',price:0,desc:'Fast travel, more difficult braking.',stats:{dash:24,drain:.12,friction:-.15}},
      hybrid:{name:'Hybrid Tip',price:0,desc:'Consistent all-round traction.',stats:{}},
      grip:{name:'Grip Tip',price:0,desc:'Improved control at the cost of spin.',stats:{friction:.22,drain:.18,guard:-.04}},
      anchor:{name:'Anchor Tip',price:135,desc:'Strong braking and stability; lower dash power.',stats:{friction:.27,dash:-25,guard:-.095}},
      ceramic:{name:'Ceramic Needle',price:175,desc:'Exceptional endurance; less aggressive movement.',stats:{drain:-.42,dash:-30,lock:.03}},
      sprint:{name:'Sprint Driver',price:210,desc:'Maximum acceleration and expensive spin loss.',stats:{dash:49,drain:.36,friction:-.18}},
      pivot:{name:'Pivot Driver',price:195,desc:'Precise braking and better defensive positioning.',stats:{friction:.24,guard:-.09,dash:12,drain:.14}},
      bearing:{name:'Bearing Driver',price:240,desc:'Low-loss bearing favors endurance over aggression.',stats:{drain:-.52,atk:-.08,dash:-15}}
    },
    function:{
      none:{name:'Empty Mount',price:0,desc:'No special function. Clean and lightweight.',stats:{}},
      wings:{name:'Aero Wings',price:140,desc:'Deploy wings for 4s: faster dashes, reduced traction and cheaper dashes.',cost:4,cooldown:8,duration:4,color:'#73e8ff',stats:{dash:13,drain:-.08}},
      horns:{name:'Impact Horns',price:155,desc:'Arm the horns for 4s: the next fast clash deals extra damage and knockback.',cost:5,cooldown:9,duration:4,color:'#ff9a64',stats:{atk:.08,lock:-.06}},
      thorns:{name:'Reactive Thorns',price:165,desc:'Extend thorns for 4s: reflect 40% of incoming clash damage.',cost:4,cooldown:9,duration:4,color:'#e5a4ff',stats:{guard:.03,mass:.04}},
      gyro:{name:'Gyro Stabilizer',price:185,desc:'Stabilize for 6s: reduce spin drain by 60% and improve braking.',cost:3,cooldown:11,duration:6,color:'#85f6bf',stats:{drain:-.18,mass:.07}},
      springs:{name:'Recoil Springs',price:160,desc:'Brace for 3s: absorb heavy recoil and outward momentum.',cost:4,cooldown:8,duration:3,color:'#ffd38a',stats:{guard:-.045,mass:.05}},
      shield:{name:'Lock Cage',price:195,desc:'Engage the cage for 5s: dramatically reduce lock damage.',cost:5,cooldown:10,duration:5,color:'#a6caff',stats:{lock:.22,mass:.11,dash:-8}}
    }
  };
  const slots = {face:'Faceplate',ring:'Contact ring',weight:'Weight disc',coupler:'Height coupler',tip:'Drive tip',function:'Special function'};
  const styles = {
    ram:{name:'Ramming',desc:'Aim at the rival and empower the next collision.',icon:'↗'},
    pulse:{name:'Detonation',desc:'Release a radial shockwave; stronger close to the rival.',icon:'◉'},
    charge:{name:'Acceleration',desc:'Accelerate sharply and sustain a powered rush.',icon:'»'},
    dive:{name:'Sky Descent',desc:'Aim at a point, leap, then land with a local shockwave.',icon:'↓'},
    guard:{name:'Barrier',desc:'Raise a temporary guard to reduce damage and lock loss.',icon:'⬡'},
    recover:{name:'Spin Recovery',desc:'For a limited time, recover stamina from each incoming damaging attack. Costs charge, not stamina.',icon:'↺'},
    vortex:{name:'Vortex',desc:'Pull the rival closer while delivering a contact pulse.',icon:'⊙'}
  };
  const arenas = {
    nexus:{name:'Nexus Circuit',art:'nexus',color:'#75dcff',desc:'Balanced footing and neutral traction.',friction:1,pull:1,edge:1,radius:151},
    foundry:{name:'Ember Foundry',art:'foundry',color:'#ff9b57',desc:'Wide, slippery rim with stronger outward drift.',friction:.91,pull:.91,edge:.91,radius:151},
    glacier:{name:'Glacier Basin',art:'glacier',color:'#96e8ff',desc:'Low friction; momentum and braking matter.',friction:.69,pull:1.02,edge:1.07,radius:151},
    astral:{name:'Astral Ring',art:'astral',color:'#d1a1ff',desc:'Strong central pull keeps clashes close.',friction:1.07,pull:1.31,edge:1.06,radius:151}
  };
  const modes = {
    duel:{label:'Rival Duel',desc:'Advance one tile per victory; clear all battles in an area to reach a new location and earn credits and stat points.'},
    exhibition:{label:'Exhibition',desc:'Choose any rival and difficulty. No progression rewards.'},
    training:{label:'Training',desc:'Free sparring against a passive dummy. Visit Practice Gyms for permanent faceplate mastery.'}
  };
  // Four distinct geographic zones form a twenty-battle expedition. Each zone ends with a gatekeeper.
  const regions=[
    {id:'nexus',name:'Nexus District',subtitle:'Circuit district',arena:'nexus',color:'#75dcff',rivals:['defense','stamina','speed','control','balance'],faces:['native','native','native','native','gemini']},
    {id:'foundry',name:'Cinder Wastes',subtitle:'Volcanic industrial basin',arena:'foundry',color:'#ff9b57',rivals:['attack','speed','defense','dark','attack'],faces:['flame','eagle','gear','scorpio','leo']},
    {id:'glacier',name:'Frostveil Peaks',subtitle:'High glacial basin',arena:'glacier',color:'#96e8ff',rivals:['stamina','control','defense','speed','stamina'],faces:['frost','lotus','taurus','aquarius','pisces']},
    {id:'astral',name:'Astral Celestium',subtitle:'Celestial arena',arena:'astral',color:'#d1a1ff',rivals:['balance','control','dark','attack','dark'],faces:['moon','libra','nebula','sagittarius','gemini']}
  ];
  // Each set of five areas introduces a longer route and new stadium physics.
  const chapterNames=['Frontier Circuit','Wildlands Circuit','Elemental Circuit','Ancient Circuit','Celestial Circuit'];
  const extraRegions=[
    ['neon','Neon Causeway','High-speed illuminated transport lanes','nexus','#00e9dc',.82,1.10,1.03,'circuit','speed'],
    ['jade','Jadewood Canopy','Root-lined woodland amphitheater','nexus','#79d67b',1.15,.80,1.11,'leaf','stamina'],
    ['thorn','Thornveil Hollow','Bramble-ringed ruins','foundry','#b8eb67',1.17,.97,.95,'thorn','defense'],
    ['dune','Sunscorch Dunes','Wind-swept sandstone bowl','foundry','#f4bf72',1.12,.73,.92,'dune','speed'],
    ['tide','Tideglass Harbor','Tidal glass floor and seafoam','glacier','#31dbd0',.73,.91,1.01,'wave','control'],
    ['storm','Stormspire Ridge','Electrified mountain circuit','nexus','#efdc64',.88,1.17,.96,'bolt','attack'],
    ['magma','Molten Crucible','Lava-lit caldera','foundry','#ff5c47',.89,1.16,.89,'lava','attack'],
    ['crystal','Cryostone Cavern','Glowing crystalline ice gallery','glacier','#80c5ff',.61,1.03,1.08,'crystal','defense'],
    ['mist','Mistfall Terrace','Cloud-covered terraces','glacier','#c4e4e8',.94,.69,.97,'mist','control'],
    ['bloom','Verdant Sanctum','Luminous garden sanctuary','astral','#98f7a2',1.25,1.05,1.16,'petal','stamina'],
    ['sandclock','Hourglass Citadel','Ancient brass clockworks','nexus','#f2c568',1.04,1.24,1.12,'clock','balance'],
    ['rune','Runestone Forum','Carved stone and teal glyphs','astral','#6fd9b7',1.15,1.04,1.14,'rune','control'],
    ['obsidian','Obsidian Labyrinth','Dark glass labyrinth','foundry','#bd88f8',.82,1.30,.96,'fracture','dark'],
    ['bronze','Bronze Colossus','Monumental mechanical ruins','nexus','#e49b65',1.28,.95,1.18,'gear','defense'],
    ['moon','Moonlit Pagoda','Moonlit silver terraces','astral','#b3c5ff',.91,1.12,1.07,'moon','balance'],
    ['comet','Comet Raceway','Meteor trail orbital track','glacier','#66dafd',.56,1.18,.90,'comet','speed'],
    ['aurora','Aurora Crown','Prismatic polar lights','astral','#ef8bdc',.78,1.32,1.09,'aurora','stamina'],
    ['nebula','Nebula Vault','Violet nebula chamber','astral','#c184ff',.87,1.40,1.11,'nebula','dark'],
    ['solar','Solar Bastion','Radiant golden fortress','foundry','#ffbd45',1.14,1.31,1.19,'sun','attack'],
    ['eclipse','Eclipse Throne','The final shadow observatory','astral','#d276ff',.91,1.45,1.05,'eclipse','dark']
  ];
  const rivalOrder=['attack','defense','stamina','speed','balance','control','dark'];
  const themedFaces=['circuit','lotus','rose','leo','pisces','comet','flame','frost','aquarius','virgo','gear','dragon','scorpio','taurus','moon','comet','nebula','spiral','sun','gemini'];
  for(const [i,[id,name,subtitle,base,color,friction,pull,edge,pattern,boss]] of extraRegions.entries()){
    arenas[id]={name:name+' Arena',art:base,color,desc:subtitle+' · '+(friction<.85?'Low traction':friction>1.1?'Heavy traction':'Balanced traction')+' · '+(pull>1.18?'Strong center pull':pull<.9?'Loose center pull':'Moderate center pull'),friction,pull,edge,radius:151,pattern,variant:i+1};
    regions.push({id,name,subtitle,arena:id,color,rivals:[...Array(9)].map((_,k)=>rivalOrder[(i*3+k)%rivalOrder.length]),faces:[...Array(9)].map((_,k)=>themedFaces[(i+k*3)%themedFaces.length]),boss,bossFace:themedFaces[i]});
  }
  let routeOffset=0;
  regions.forEach((region,i)=>{region.chapter=Math.floor(i/5);region.length=5+region.chapter;region.offset=routeOffset;routeOffset+=region.length;});
  const tilesPerRegion=5,expeditionLength=routeOffset,chapterCount=chapterNames.length;
  function journey(stage){
    const n=Number.isSafeInteger(stage)?clamp(stage,1,999999):1,offset=(n-1)%expeditionLength,regionIndex=regions.findIndex(r=>offset<r.offset+r.length),region=regions[regionIndex],tile=offset-region.offset+1,cycle=Math.floor((n-1)/expeditionLength)+1,gate=tile===region.length,first=(cycle-1)*expeditionLength+1;
    return {stage:n,cycle,regionIndex,tile,region,arena:region.arena,gate,rival:gate&&region.boss?region.boss:region.rivals[tile-1],face:gate&&region.bossFace?region.bossFace:region.faces[tile-1],cleared:offset,first,chapter:region.chapter,chapterName:chapterNames[region.chapter],regionStart:first+region.offset,regionEnd:first+region.offset+region.length-1,length:region.length};
  }
  const gyms={
    atk:{name:'Attack Gym',color:'#ff8865',step:.015,bonus:'+0.015 attack',skill:'Break moving impact targets before spin expires.'},
    mass:{name:'Mass Gym',color:'#ffc77c',step:.015,bonus:'+0.015 mass',skill:'Counter the knockback pulses and hold your ground.'},
    drain:{name:'Endurance Gym',color:'#7ce8ad',step:-.025,bonus:'−0.025 spin loss/s',skill:'Survive, collect energy and avoid the drain zones.'},
    dash:{name:'Speed Gym',color:'#ffdd72',step:2,bonus:'+2 speed',skill:'Race through a sequence of checkpoints.'},
    guard:{name:'Defense Gym',color:'#8ec9ff',step:-.012,bonus:'−1.2% incoming damage multiplier',skill:'Time your barrier against incoming shots.'},
    lock:{name:'Lock Gym',color:'#79e0f2',step:.012,bonus:'+0.012 lock',skill:'Launch through the wobbling reticle onto targets.'},
    spirit:{name:'Spirit / Dark Gym',color:'#d9afff',step:.03,bonus:'+3% meter gain',skill:'Match charged pulses to build focus.'}
  };
  const masteryKey=(core,face)=>face==='native'?'native:'+core:face;
  const countMask=mask=>{let n=0;for(let i=0;i<10;i++)if(mask&(1<<i))n++;return n;};
  function masteryProgress(profile,key,gym){return countMask(profile.mastery?.[key]?.[gym]||0);}
  function gymCleared(profile,key,gym,level){return !!((profile.mastery?.[key]?.[gym]||0)&(1<<(level-1)));}
  function gymUnlocked(profile,key,gym,level){return has(gyms,gym)&&Number.isInteger(level)&&level>=1&&level<=10&&(level===1||gymCleared(profile,key,gym,level-1));}
  function completeGym(profile,core,face,gym,level){
    if(!has(cores,core)||!has(faces,face)||!profile.owned.includes('face:'+face))return false;
    const key=masteryKey(core,face);if(!gymUnlocked(profile,key,gym,level)||gymCleared(profile,key,gym,level))return false;
    const row=profile.mastery[key]||(profile.mastery[key]={});row[gym]=(row[gym]||0)|(1<<(level-1));return true;
  }
  function missionFor(stage){
    if(!Number.isSafeInteger(stage)||stage<1||stage>=999999)return null;
    const j=journey(stage);if(!j.gate)return null;
    const ids=Object.keys(gyms),gym=ids[(j.regionIndex+j.cycle-1)%ids.length],level=Math.min(10,1+j.chapter*2+Math.floor(j.regionIndex%5/2));
    return {stage,gym,level,name:j.region.name+' · Bonus trial',credits:45+15*j.chapter,points:1+Math.floor(j.chapter/2),region:j.region.name};
  }
  function missionUnlocked(profile,stage){return stage<profile.stage&&!!missionFor(stage);}
  function missionCleared(profile,stage){return profile.missions.includes(stage);}
  function completeMission(profile,stage){const m=missionFor(stage);if(!m||!missionUnlocked(profile,stage)||missionCleared(profile,stage))return false;profile.missions.push(stage);profile.credits=Math.min(999999,profile.credits+m.credits);return true;}
  function playerBuild(profile,core=profile.core,load=profile.loadouts[core]){return build(core,load,profile.mastery?.[masteryKey(core,load.face||'native')]);}
  const defaultRing={attack:'talon',defense:'shield',stamina:'orbit',speed:'razor',balance:'crescent',control:'prism',dark:'crescent'};
  const defaultTip={attack:'flat',defense:'round',stamina:'needle',speed:'glide',balance:'hybrid',control:'grip',dark:'hybrid'};
  const defaultStyle={attack:'ram',defense:'guard',stamina:'recover',speed:'charge',balance:'pulse',control:'vortex',dark:'pulse'};
  function freshLoadout(core){return {face:'native',points:{},ring:defaultRing[core],weight:'standard',coupler:'mid',tip:defaultTip[core],function:'none',burst:defaultStyle[core],raw:'ram',dark:core==='dark'?'dive':null};}
  const free = Object.entries(items).flatMap(([slot,parts])=>Object.entries(parts).filter(([,p])=>p.price===0).map(([id])=>slot+':'+id));
  // A replay selects an already-unlocked battle without moving the saved frontier.
  function journeySelection(frontier,requested=frontier){
    return Number.isSafeInteger(frontier)&&Number.isSafeInteger(requested)&&frontier>=1&&frontier<=999999&&requested>=1&&requested<=frontier?requested:null;
  }
  function nextJourneyBattle(frontier,completed){
    return journeySelection(frontier,completed)===null?null:Math.min(frontier,completed+1);
  }
  function fresh(){return {version,credits:300,stage:1,wins:0,pilot:'riven',core:'attack',arena:'nexus',owned:[...free],mastery:{},missions:[],loadouts:Object.fromEntries(Object.keys(cores).map(id=>[id,freshLoadout(id)]))};}
  function has(dict,id){return typeof id==='string'&&Object.hasOwn(dict,id);}
  // Canonical six-stat scale: low drain and low incoming-damage multiplier are better.
  const attributes={atk:{name:'Attack',min:.6,max:1.85,step:.035},mass:{name:'Mass',min:.65,max:2.1,step:.035},drain:{name:'Endurance',min:.65,max:3.7,step:-.055},dash:{name:'Speed',min:155,max:365,step:5},guard:{name:'Defense',min:.48,max:1.2,step:-.015},lock:{name:'Burst resistance',min:.65,max:1.85,step:.04}};
  const pointCap=10;
  const pointBudget=profile=>3+2*profile.wins+(profile.missions||[]).reduce((sum,stage)=>sum+(missionFor(stage)?.points||0),0);
  const availablePoints=profile=>Math.max(0,pointBudget(profile)-Object.values(profile.loadouts).reduce((n,l)=>n+Object.values(l.points||{}).reduce((a,b)=>a+b,0),0));
  function allocate(profile,core,key,delta){
    if(!has(cores,core)||!has(attributes,key)||![1,-1].includes(delta))return false;
    const points=profile.loadouts[core].points,old=points[key]||0;
    if(old+delta<0||old+delta>pointCap||(delta>0&&availablePoints(profile)<1))return false;
    // Do not spend a point on a stat already clamped at its effective build limit.
    if(delta>0){const a=build(core,profile.loadouts[core]);const b=build(core,{...profile.loadouts[core],points:{...points,[key]:old+1}});if(a[key]===b[key])return false;}
    points[key]=old+delta;return true;
  }
  function strongest(b){
    let winner='atk',best=-Infinity;
    for(const [key,a] of Object.entries(attributes)){const score=a.step<0?(a.max-b[key])/(a.max-a.min):(b[key]-a.min)/(a.max-a.min);if(score>best){best=score;winner=key;}}
    return winner;
  }
  function sanitize(value){
    const out=fresh();if(!value||value.version!==version)return out;
    for(const k of ['credits','wins','stage'])if(Number.isSafeInteger(value[k]))out[k]=clamp(value[k],k==='stage'?1:0,999999);
    for(const [k,d] of [['pilot',pilots],['core',cores],['arena',arenas]])if(has(d,value[k]))out[k]=value[k];
    if(Array.isArray(value.owned))for(const part of value.owned){if(typeof part!=='string')continue;const [slot,id,...extra]=part.split(':');if(!extra.length&&has(items,slot)&&has(items[slot],id)&&!out.owned.includes(part))out.owned.push(part);}
    if(value.mastery&&typeof value.mastery==='object')for(const [key,row] of Object.entries(value.mastery)){
      if(!row||typeof row!=='object'||!(has(faces,key)&&key!=='native'&&out.owned.includes('face:'+key)||key.startsWith('native:')&&has(cores,key.slice(7))))continue;
      const clean={};for(const gym of Object.keys(gyms)){const mask=row[gym];if(Number.isInteger(mask)&&mask>0&&mask<1024){const n=countMask(mask);if(mask===(1<<n)-1)clean[gym]=mask;}}
      if(Object.keys(clean).length)out.mastery[key]=clean;
    }
    if(Array.isArray(value.missions))out.missions=[...new Set(value.missions.filter(stage=>missionUnlocked(out,stage)))];
    let remaining=pointBudget(out);
    for(const core of Object.keys(cores)){
      const load=value.loadouts?.[core];if(!load)continue;
      for(const slot of Object.keys(items))if(has(items[slot],load[slot])&&out.owned.includes(slot+':'+load[slot]))out.loadouts[core][slot]=load[slot];
      for(const key of Object.keys(attributes)){const n=load.points?.[key];if(Number.isSafeInteger(n)&&n>0){const count=Math.min(n,pointCap,remaining);out.loadouts[core].points[key]=count;remaining-=count;}}
      for(const key of ['burst','raw','dark'])if((key!=='dark'||core==='dark')&&has(styles,load[key]))out.loadouts[core][key]=load[key];
    }
    return out;
  }
  function selectWheel(profile,id){
    if(!has(wheels,id))return false;
    if(profile.core===id)return true;
    const face=profile.loadouts[profile.core].face;
    profile.core=id;
    if(has(faces,face)&&profile.owned.includes('face:'+face))profile.loadouts[id].face=face;
    return true;
  }
  function buyOrEquip(profile,slot,id){
    if(!has(items,slot)||!has(items[slot],id))return {ok:false,reason:'Unknown part.'};
    const key=slot+':'+id,part=items[slot][id];let purchased=false;
    if(!profile.owned.includes(key)){if(profile.credits<part.price)return {ok:false,reason:'Not enough credits.'};profile.credits-=part.price;profile.owned.push(key);purchased=true;}
    profile.loadouts[profile.core][slot]=id;return {ok:true,purchased,reason:(purchased?'Purchased & equipped: ':'Equipped: ')+part.name};
  }
  function build(core,load=freshLoadout(core),mastery={}){
    const b={...cores[core],id:core,friction:.62,height:0,function:load.function,burst:load.burst,raw:load.raw,dark:load.dark,face:load.face||'native',parts:{...load}};
    for(const slot of Object.keys(items)){const part=items[slot][load[slot]]||items[slot][freshLoadout(core)[slot]];for(const [stat,n] of Object.entries(part.stats))b[stat]=(b[stat]||0)+n;}
    const face=has(faces,b.face)?faces[b.face]:faces.native;b.face=has(faces,b.face)?b.face:'native';b.theme=face.theme||b.theme;
    const wheel=wheels[core];b.wheel=core;b.prefix=wheel.prefix;b.identity=face.identity||wheel.nativeName;b.name=b.prefix+' '+b.identity;b.spin=wheel.spin;
    for(const [key,a] of Object.entries(attributes)){const count=Number.isSafeInteger(load.points?.[key])?clamp(load.points[key],0,pointCap):0;b[key]=clamp(b[key]+count*a.step,a.min,a.max);}
    // Earned faceplate mastery applies after ordinary tuning caps.
    b.mastery={};for(const [key,gym] of Object.entries(gyms)){const mask=mastery?.[key]||0,completed=countMask(mask);b.mastery[key]=completed;if(key!=='spirit')b[key]+=completed*gym.step;}
    b.spiritRate=1+b.mastery.spirit*gyms.spirit.step;
    b.friction=clamp(b.friction,.28,1);b.height=clamp(b.height,-.5,.5);
    b.dashCooldown=core==='speed'?.62:core==='control'?.78:.9;
    b.burst=has(styles,b.burst)?b.burst:defaultStyle[core];b.raw=has(styles,b.raw)?b.raw:'ram';b.dark=core==='dark'?(has(styles,b.dark)?b.dark:'dive'):null;
    return b;
  }
  function award(profile,mode,result,stage){
    if(mode!=='duel'||result!=='win'||stage!==profile.stage||profile.stage>=999999)return 0;
    const amount=65+Math.min(45,Math.floor(Math.max(1,stage)/3)*5);
    profile.credits=Math.min(999999,profile.credits+amount);profile.wins=Math.min(999999,profile.wins+1);profile.stage=Math.min(999999,stage+1);return amount;
  }
  return {version,storageKey,types,themes,cores,wheels,pilots,items,slots,styles,arenas,modes,regions,tilesPerRegion,expeditionLength,chapterNames,chapterCount,journey,gyms,masteryKey,masteryProgress,gymCleared,gymUnlocked,completeGym,missionFor,missionUnlocked,missionCleared,completeMission,playerBuild,journeySelection,nextJourneyBattle,selectWheel,attributes,pointCap,pointBudget,availablePoints,allocate,strongest,clamp,fresh,sanitize,freshLoadout,buyOrEquip,build,award};
});


