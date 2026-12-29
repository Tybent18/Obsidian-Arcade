function init(){
 const $=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d");
 const W=480,H=360,CELL=12,COLS=40,ROWS=30,GOAL=360;
 const roles=["worker","scout","guard","builder","medic"];
 const modes={balanced:[6,2,3,2,1,"Balance gathering, discovery, defense, construction and healing."],gather:[10,2,1,1,1,"Prioritize gathering food and materials."],expand:[7,3,2,6,1,"Build satellite nests, favor builders and establish territory."],defend:[3,1,8,2,4,"Protect the queen, repair nests and heal injured agents."],scout:[3,9,1,1,1,"Discover resource patches and explore both layers."],raid:[3,1,10,1,2,"Send soldiers toward enemy colonies and contested nests."]};
 const species={ant:{name:"Ant",speed:1,carry:6,armor:1.12,skill:"Foraging surge",detail:"Workers carry twice as much for 12 seconds."},bee:{name:"Bee",speed:1.24,carry:5,armor:.9,skill:"Pollination bloom",detail:"Surface food regrows rapidly and workers move faster for 12 seconds."},termite:{name:"Termite",speed:.93,carry:6,armor:1.1,skill:"Rapid construction",detail:"Nests repair quickly and new nests cost less for 12 seconds."},wasp:{name:"Wasp",speed:1.12,carry:4,armor:1,skill:"Swarm offensive",detail:"Soldiers deal 70% more damage for 12 seconds."}};
 const biomes={meadow:{name:"Wild meadow",bg:"#112b28",under:"#272222",grow:1.15,hazard:1,resin:1,minerals:1},forest:{name:"Fungal forest",bg:"#192f24",under:"#27263d",grow:1,hazard:1.15,resin:1.45,minerals:1},desert:{name:"Arid dunes",bg:"#4a3526",under:"#352c28",grow:.72,hazard:1.4,resin:.9,minerals:1.6},marsh:{name:"Flooded marsh",bg:"#17343b",under:"#282e3b",grow:1.35,hazard:1.25,resin:1.1,minerals:1}};
 const techs={logistics:{name:"Efficient logistics",resin:12,mineral:6,description:"+2 carry capacity, faster return trips"},fortify:{name:"Reinforced nests",resin:18,mineral:10,description:"Reduced damage to queens and nests"},senses:{name:"Advanced senses",resin:9,mineral:14,description:"40% wider discovery radius"},medicine:{name:"Regeneration",resin:15,mineral:12,description:"Medics heal twice as quickly"},engineering:{name:"Social engineering",resin:20,mineral:16,description:"More territory, cheaper expansion"}};
 const scenarios={classic:{name:"Classic duel",limit:120,rivals:1,task:"Reach 360 food, defeat the rival queen, or lead in food at 120 seconds."},survival:{name:"Survival",limit:150,rivals:1,task:"Keep your queen alive for 150 seconds; survive tougher hazards."},civilization:{name:"Civilization",limit:240,rivals:1,task:"Establish 4 nests, research 3 technologies and reach evolution Tier III."},conquest:{name:"Conquest",limit:240,rivals:2,task:"Defeat both rival queens before time expires."},ecosystem:{name:"Ecosystem",limit:180,rivals:1,task:"Discover 22 resource sites, maintain 120 food and occupy both layers."},sandbox:{name:"Sandbox",limit:Infinity,rivals:1,task:"Experiment with self-organizing colonies; no victory timer."}};
 const campaign=[["meadow","classic"],["forest","ecosystem"],["marsh","civilization"],["desert","survival"],["forest","conquest"]];
 let colonies,food,hazards,agents,logs,t,paused,speed,result,last=0,uiClock=0,layer=0,biome="meadow",scenario="classic",mission=0,difficulty="normal",campaignActive=false,territoryClock=0,outcome="",territoryMaps;
 const tunnels=[{x:115,y:180},{x:240,y:90},{x:240,y:270},{x:365,y:180}];
 const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const distance=(a,b)=>dist(a,b)+((a.layer||0)!==(b.layer||0)?95:0);
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 const nearest=(a,list)=>list.reduce((best,b)=>!best||distance(a,b)<distance(a,best)?b:best,null);
 const alive=c=>c.hp>0;
 const homes=c=>[c,...c.nests.filter(n=>n.hp>0)];
 const ownAgents=c=>agents.filter(a=>a.c===c&&a.hp>0);
 function note(s){logs.unshift(Math.floor(t)+"s · "+s);logs=logs.slice(0,7);}
 function cell(a){return clamp(Math.floor(a.y/CELL),0,ROWS-1)*COLS+clamp(Math.floor(a.x/CELL),0,COLS-1);}
 function colony(id,x,y,color,kind){return {id,x,y,layer:0,color,name:id?"RIVAL "+id:"YOUR HIVE",species:kind,stock:48,resin:10,mineral:6,hp:100,max:100,mode:"balanced",known:new Set(),nests:[],trail:new Float32Array(COLS*ROWS*2),birth:2,build:0,tier:1,tech:new Set(),ability:0,cooldown:0,territory:0};}
 function spawn(c,role){const nest=pick(homes(c));const max={guard:36,scout:16,worker:22,builder:28,medic:20}[role];agents.push({c,role,x:clamp(nest.x+rand(-8,8),5,W-5),y:clamp(nest.y+rand(-8,8),5,H-5),layer:nest.layer,hp:max,max,carry:0,resource:"food",target:null,angle:rand(0,Math.PI*2),think:0,hit:0,explore:rand(8,16),portal:0});}
 function reset(next=false){
  if(!next){campaignActive=$("scenario").value==="campaign";mission=0;scenario=scenarios[$("scenario").value]?$("scenario").value:"classic";biome=biomes[$("biome").value]?$("biome").value:"meadow";}
  if(campaignActive){[biome,scenario]=campaign[mission];}
  difficulty=["easy","normal","hard"].includes($("difficulty").value)?$("difficulty").value:"normal";
  const kind=species[$("species").value]?$("species").value:"ant";
  fit();if(immersive){savedCamera={...camera};camera.framing="fill";camera.zoom=fillZoom();clampCamera();}selected=null;dug=new Uint8Array(COLS*ROWS);t=0;paused=false;speed=1;result="";outcome="";uiClock=0;territoryClock=0;layer=0;logs=[];agents=[];colonies=[colony(0,52,180,"#71f5d9",kind),colony(1,428,scenarios[scenario].rivals===2?87:180,"#ff719f",kind==="wasp"?"ant":"wasp")];
  if(scenarios[scenario].rivals===2)colonies.push(colony(2,428,273,"#f2bd70","termite"));
  food=[];hazards=[];territoryMaps=[new Int8Array(COLS*ROWS).fill(-1),new Int8Array(COLS*ROWS).fill(-1)];
  for(let z=0;z<2;z++){
   for(let i=0;i<22;i++){const c=i<colonies.length*3?colonies[Math.floor(i/3)]:null;const x=c?clamp(c.x+(c.id?-1:1)*rand(35,76),15,W-15):rand(105,375),y=c?clamp(c.y+rand(-70,70),15,H-15):rand(20,340);const resource=i%5===3?"resin":i%5===4?"mineral":"food";food.push({id:food.length,x,y,layer:z,resource,amount:rand(30,65),max:65});}
   hazards.push({x:240,y:z?180:57,r:26,layer:z},{x:240,y:z?70:303,r:25,layer:z});
  }
  for(const c of colonies){for(let i=0;i<7;i++)spawn(c,"worker");for(let i=0;i<2;i++)spawn(c,"scout");for(let i=0;i<3;i++)spawn(c,"guard");spawn(c,"builder");spawn(c,"medic");for(let i=0;i<food.length;i++)if(food[i].layer===0&&dist(c,food[i])<95)c.known.add(i);}
  refreshTerritory();note("Queens established colonies in "+biomes[biome].name+".");renderUI();
 }
 function move(a,b,v,dt){const d=dist(a,b);if(d<.05)return;const step=Math.min(d,v*dt);a.x+=(b.x-a.x)/d*step;a.y+=(b.y-a.y)/d*step;}
 function travel(a,b,v,dt){
  v*=species[a.c.species].speed;if(a.c.ability>0&&a.c.species==="bee")v*=1.3;
  if((a.layer||0)===(b.layer||0)){move(a,b,v,dt);return true;}
  const tunnel=tunnels.reduce((best,n)=>!best||dist(a,n)+dist(n,b)<dist(a,best)+dist(best,b)?n:best,null);
  move(a,tunnel,v,dt);if(dist(a,tunnel)<5&&a.portal<=0){a.layer=b.layer||0;a.portal=1;return true;}return false;
 }
 function roam(a,dt,v){a.angle+=rand(-1,1)*dt*3;a.x+=Math.cos(a.angle)*v*dt;a.y+=Math.sin(a.angle)*v*dt;if(a.x<12||a.x>W-12||a.y<12||a.y>H-12)a.angle=Math.atan2(H/2-a.y,W/2-a.x)+rand(-.8,.8);}
 function discover(a){const radius=(a.role==="scout"?84:40)*(a.c.tech.has("senses")?1.4:1);for(let i=0;i<food.length;i++)if(food[i].layer===a.layer&&dist(a,food[i])<radius)a.c.known.add(i);}
 function scout(a,dt){const undiscovered=food.filter(f=>!a.c.known.has(f.id));if(undiscovered.length){if(!a.target||a.c.known.has(a.target.id)||a.think<=0){a.target=nearest(a,undiscovered);a.think=2;}travel(a,a.target,63,dt);}else roam(a,dt,55);}
 function followTrail(a,dt){const c=a.c,x=Math.floor(a.x/CELL),y=Math.floor(a.y/CELL),offset=a.layer*COLS*ROWS;let best=null,value=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||xx>=COLS||yy<0||yy>=ROWS||(!dx&&!dy))continue;const v=c.trail[offset+yy*COLS+xx];if(v>value){value=v;best={x:xx*CELL+CELL/2,y:yy*CELL+CELL/2,layer:a.layer};}}if(best&&value>c.trail[offset+cell(a)]+.5)travel(a,best,38,dt);else roam(a,dt,35);}
 function worker(a,dt){const c=a.c;if(a.carry){const home=nearest(a,homes(c)),index=a.layer*COLS*ROWS+cell(a);c.trail[index]=Math.min(28,c.trail[index]+dt*15);travel(a,home,c.tech.has("logistics")?56:47,dt);if(a.layer===home.layer&&dist(a,home)<9){const key=a.resource==="resin"?"resin":a.resource==="mineral"?"mineral":"stock";c[key]+=a.carry;a.carry=0;a.target=null;}return;}
  if(!a.target||a.target.amount<1||a.think<=0){const candidates=[...c.known].map(i=>food[i]).filter(f=>f&&f.amount>=1);const preferred=c.stock<35||c.mode==="gather"||c.stock<100&&Math.random()<.65?"food":c.resin<c.mineral*1.35?"resin":"mineral";a.target=nearest(a,candidates.filter(f=>f.resource===preferred))||nearest(a,candidates);a.think=2.5;}
  if(a.target){travel(a,a.target,43,dt);if(a.layer===a.target.layer&&dist(a,a.target)<7){a.resource=a.target.resource;const carry=(species[c.species].carry+(c.tech.has("logistics")?2:0))*(c.species==="ant"&&c.ability>0?2:1);a.carry=Math.min(carry,a.target.amount);a.target.amount-=a.carry;a.target=null;}}else followTrail(a,dt);
 }
 function harm(target,amount){const c=target.c||target;if(c.tech&&c.tech.has("fortify")&&!target.role)amount*=.72;if(target.role)amount/=species[c.species].armor;target.hp=Math.max(0,target.hp-amount);}
 function guard(a,dt){const c=a.c,rivals=colonies.filter(b=>b!==c&&alive(b));const ownHomes=homes(c);const threats=agents.filter(b=>b.c!==c&&b.hp>0&&alive(b.c)&&((a.layer===b.layer&&dist(a,b)<46)||ownHomes.some(h=>h.layer===b.layer&&dist(b,h)<75)));let target=nearest(a,threats);
  if(!target&&c.mode==="raid")target=nearest(a,rivals.flatMap(r=>homes(r)));
  if(target){travel(a,target,55,dt);if(a.layer===target.layer&&dist(a,target)<11&&a.hit<=0){harm(target,(target.role?7:target.c?3.5:3)*(c.species==="wasp"&&c.ability>0?1.7:1));a.hit=.65;}}
  else{const home=nearest(a,ownHomes),orbit={x:home.x+Math.cos(a.angle)*31,y:home.y+Math.sin(a.angle)*31,layer:home.layer};a.angle+=dt*.7;travel(a,orbit,42,dt);}
 }
 function support(a,dt){const c=a.c,targets=a.role==="builder"?homes(c).filter(h=>h.hp<h.max-1):ownAgents(c).filter(b=>b!==a&&b.hp<b.max-1);const target=nearest(a,targets);if(target){travel(a,target,46,dt);if(a.layer===target.layer&&dist(a,target)<10)target.hp=Math.min(target.max,target.hp+dt*(a.role==="builder"?(c.species==="termite"&&c.ability>0?8:3.5):(c.tech.has("medicine")?7:3.5)));}else{const home=nearest(a,homes(c));travel(a,{x:home.x+20*Math.cos(a.angle),y:home.y+20*Math.sin(a.angle),layer:home.layer},36,dt);a.angle+=dt*.6;}}
 function roleToBirth(c){const weights=modes[c.mode].slice(0,5),own=ownAgents(c);let best=0;for(let i=1;i<roles.length;i++)if(weights[i]/(1+own.filter(a=>a.role===roles[i]).length)>weights[best]/(1+own.filter(a=>a.role===roles[best]).length))best=i;return roles[best];}
 function research(c,id){const tech=techs[id];if(!tech||!alive(c)||c.tech.has(id)||c.resin<tech.resin||c.mineral<tech.mineral||result)return false;c.resin-=tech.resin;c.mineral-=tech.mineral;c.tech.add(id);note(c.name+" researched "+tech.name+".");return true;}
 function activate(c){if(!alive(c)||c.cooldown>0||c.stock<12||result)return false;c.stock-=12;c.cooldown=34;c.ability=12;note(c.name+" activated "+species[c.species].skill+".");return true;}
 function evolve(c){const count=homes(c).length,level=count>=4&&c.tech.size>=3?3:count>=2&&c.tech.size>=1?2:1;if(level>c.tier){c.tier=level;c.max=100+(level-1)*20;c.hp=Math.min(c.max,c.hp+20);note(c.name+" evolved to Tier "+["","I","II","III"][level]+".");}}
 function expand(c){const discount=c.tech.has("engineering")||c.species==="termite"&&c.ability>0,cost=discount?15:22,resin=discount?5:8;if(c.stock<cost+12||c.resin<resin||c.nests.length>=5||c.build>0)return false;
  const candidates=[...c.known].map(i=>food[i]).filter(f=>f&&f.amount>8&&homes(c).every(n=>n.layer!==f.layer||dist(n,f)>58)&&colonies.filter(r=>r!==c&&alive(r)).every(r=>r.layer!==f.layer||dist(f,r)>72));
  const site=nearest(c,candidates);if(!site)return false;c.stock-=cost;c.resin-=resin;c.nests.push({c,x:site.x,y:site.y,layer:site.layer,hp:65,max:65});c.build=10;note(c.name+" established a "+(site.layer?"subterranean":"surface")+" nest.");return true;
 }
 function refreshTerritory(){for(const c of colonies)c.territory=0;for(let z=0;z<2;z++)for(let i=0;i<COLS*ROWS;i++){const point={x:i%COLS*CELL+6,y:Math.floor(i/COLS)*CELL+6};let best=Infinity,owner=-1;for(const c of colonies)if(alive(c))for(const n of homes(c)){if(n.layer!==z)continue;const d=dist(point,n),radius=c.tech.has("engineering")?87:70;if(d<radius&&d<best){best=d;owner=c.id;}}territoryMaps[z][i]=owner;if(owner>=0)colonies[owner].territory++;}}
 function conclude(kind,msg){outcome=kind;result=kind.toUpperCase()+" — "+msg;note(result);}
 function checkWin(){const p=colonies[0],rivals=colonies.slice(1).filter(alive),s=scenarios[scenario];if(scenario==="sandbox")return;
  if(!alive(p)){conclude(rivals.length?"defeat":"draw",rivals.length?"Your queen fell.":"All queens fell.");return;}
  if(scenario==="classic"){const r=colonies[1];if(!alive(r)||p.stock>=GOAL||r.stock>=GOAL){const win=!alive(r)||p.stock>=GOAL,loss=alive(r)&&r.stock>=GOAL;conclude(win&&loss?"draw":win?"victory":"defeat",win&&loss?"Both reserve goals reached.":!alive(r)?"Rival queen defeated!":win?"Reserve goal reached!":"Rival reached the reserve goal.");return;}}
  if(scenario==="civilization"&&homes(p).length>=4&&p.tech.size>=3&&p.tier>=3){conclude("victory","A thriving civilization has emerged!");return;}
  if(scenario==="conquest"&&!rivals.length){conclude("victory","All rival queens defeated!");return;}
  if(scenario==="ecosystem"&&p.known.size>=22&&p.stock>=120&&homes(p).some(n=>n.layer===1)){conclude("victory","Connected ecosystems established!");return;}
  if(t>=s.limit){if(scenario==="survival")conclude("victory","Your colony survived the season!");else if(scenario==="classic"){const d=p.stock-colonies[1].stock;conclude(Math.abs(d)<1?"draw":d>0?"victory":"defeat",Math.abs(d)<1?"Equal reserves.":d>0?"More reserves at time limit!":"Rival has more reserves.");}else conclude("defeat","Objective not completed before time expired.");}
 }
 function update(dt){if(result)return;t+=dt;const profile=biomes[biome];for(const f of food){const pollen=f.layer===0&&f.resource==="food"&&colonies.some(c=>alive(c)&&c.species==="bee"&&c.ability>0);f.amount=Math.min(f.max,f.amount+dt*(f.resource==="food"?.34*profile.grow*(pollen?3:1):.21*profile[f.resource==="resin"?"resin":"minerals"]));}
  for(const c of colonies){if(!alive(c))continue;const own=ownAgents(c);c.birth-=dt;c.build-=dt;c.cooldown=Math.max(0,c.cooldown-dt);c.ability=Math.max(0,c.ability-dt);
   if(c.id){const threat=agents.some(a=>a.c!==c&&a.hp>0&&a.layer===c.layer&&dist(a,c)<82);c.mode=threat?"defend":c.stock<35?"gather":t>38&&own.filter(a=>a.role==="guard").length>=4&&scenario!=="ecosystem"?"raid":t>18?"expand":"balanced";if(t>20&&Math.floor(t)%5===0){for(const id of Object.keys(techs)){if(research(c,id))break;}}if(t>22&&c.mode==="raid")activate(c);}
   const upkeep=dt*(.25+own.length*.056);c.stock=Math.max(0,c.stock-upkeep);if(c.stock<.1){if(scenario!=="sandbox"){c.hp-=dt*1.6;for(const a of own)a.hp-=dt*.55;}}else if(c.stock>12)c.hp=Math.min(c.max,c.hp+dt*.32);
   if(c.birth<=0&&own.length<28+c.tier*12&&c.stock>=9){c.stock-=9;c.birth=4.7/(c.id?(difficulty==="hard"?1.3:difficulty==="easy"?.75:1):1);const role=roleToBirth(c);spawn(c,role);if(!c.id)note("Queen hatched a "+(role==="guard"?"soldier":role)+".");}
   if(c.mode==="expand"||scenario==="sandbox"&&c.mode==="balanced")expand(c);evolve(c);for(let i=0;i<c.trail.length;i++)c.trail[i]*=Math.exp(-dt*.16);
  }
  for(const a of agents){if(a.hp<=0||!alive(a.c))continue;const oldX=a.x;a.think-=dt;a.hit-=dt;a.portal-=dt;discover(a);if(a.role==="worker")worker(a,dt);else if(a.role==="scout")scout(a,dt);else if(a.role==="guard")guard(a,dt);else support(a,dt);a.x=clamp(a.x,5,W-5);a.y=clamp(a.y,5,H-5);if(Math.abs(a.x-oldX)>.03)a.facing=a.x<oldX?-1:1;if(a.layer===1)dug[cell(a)]=1;for(const h of hazards)if(h.layer===a.layer&&dist(a,h)<h.r)a.hp-=dt*2.4*profile.hazard*(scenario==="survival"?1.65:1);if(homes(a.c).some(n=>a.layer===n.layer&&dist(a,n)<18)&&a.c.stock>5)a.hp=Math.min(a.max,a.hp+dt*1.5);}
  agents=agents.filter(a=>a.hp>0&&alive(a.c));for(const c of colonies)c.nests=c.nests.filter(n=>n.hp>0);territoryClock+=dt;if(territoryClock>=1){refreshTerritory();territoryClock=0;}checkWin();
 }
 // Camera and illustrated world: presentation only, never issues agent commands.
 const camera={x:W/2,y:H/2,zoom:1,framing:"fit"};
 let selected=null,dug=new Uint8Array(COLS*ROWS),drag=null,menuOpen=false,menuOpener=null;
 let immersive=false,savedCamera=null,nativeWasActive=false,nativeSerial=0,resizeFrame=0,resizeTimers=[],noticeTimer=0;
 const roleNames={queen:"Queen",worker:"Worker",scout:"Scout",guard:"Soldier",builder:"Builder",medic:"Medic"};
 const roleDetails={queen:"Produces new inhabitants and anchors the colony.",worker:"Gathers resources and follows pheromone trails.",scout:"Discovers resources across both layers.",guard:"Defends the colony or raids rivals.",builder:"Repairs nests and supports expansion.",medic:"Heals injured colony members."};
 const propNames={food:"Food cache",resin:"Amber resin",mineral:"Crystal minerals",royal:"Royal chamber",nursery:"Egg nursery",storage:"Food storage",engineering:"Engineering chamber",gate:"Fortified gate",tunnel:"Tunnel entrance",thorns:"Thorn hazard",pond:"Spore pool"};
 const sizes={queen:61,worker:35,scout:32,guard:40,builder:36,medic:36};
 function fit(){camera.zoom=1;camera.x=W/2;camera.y=H/2;camera.framing="fit";}
 function viewScale(){return Math.max(.001,Math.min(canvas.width/W,canvas.height/H));}
 function fillZoom(){return Math.max(canvas.width/W,canvas.height/H)/viewScale();}
 function clampCamera(){const scale=viewScale()*camera.zoom,halfW=Math.min(W/2,canvas.width/(2*scale)),halfH=Math.min(H/2,canvas.height/(2*scale));camera.x=clamp(camera.x,halfW,W-halfW);camera.y=clamp(camera.y,halfH,H-halfH);}
 function cameraUI(){$("zoomValue").textContent=Number(camera.zoom.toFixed(1))+"×";$("fillView").setAttribute("aria-pressed",String(camera.framing==="fill"));canvas.dataset.view=camera.framing;}
 function zoom(value,framing="manual"){camera.zoom=clamp(value,1,Math.max(2.8,fillZoom()));camera.framing=framing;clampCamera();cameraUI();draw();}
 function resizeCanvas(){
  // Measure the parent independently of canvas intrinsic size to avoid resize loops.
  const rect=$("worldFrame").getBoundingClientRect();if(rect.width<1||rect.height<1)return;
  const dpr=Math.min(window.devicePixelRatio||1,2,2200/Math.max(rect.width,rect.height)),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;drag=null;}
  if(camera.framing==="fill")camera.zoom=fillZoom();else if(camera.framing==="fit")camera.zoom=1;else camera.zoom=clamp(camera.zoom,1,Math.max(2.8,fillZoom()));
  clampCamera();cameraUI();
  const style=$("game").style;style.setProperty("--hud-height",$("hud").getBoundingClientRect().height+"px");style.setProperty("--toolbar-height",$("toolbar").getBoundingClientRect().height+"px");
 }
 function queueResize(){if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resizeCanvas();});}
 function settleResize(){
  queueResize();for(const timer of resizeTimers)clearTimeout(timer);
  // Mobile browsers may report old dimensions until after their fullscreen/orientation animation.
  resizeTimers=[60,180,420].map(delay=>setTimeout(queueResize,delay));
 }
 function chambers(c){
  if(!alive(c))return [];
  const side=c.x<W/2?1:-1;
  const types=[["royal",0,0],["nursery",side*32,25]];
  if(c.tier>=2)types.push(["storage",side*38,-27]);
  if(c.tier>=3)types.push(["engineering",side*69,4],["gate",side*17,-49]);
  return types.map(([key,dx,dy])=>({key,c,x:clamp(c.x+dx,24,W-24),y:clamp(c.y+dy,25,H-25),layer:1}));
 }
 function mapItems(){
  const items=[];
  for(const n of tunnels)items.push({x:n.x,y:n.y,size:36,key:"tunnel",type:"prop",ref:n});
  for(const h of hazards.filter(h=>h.layer===layer))items.push({x:h.x,y:h.y,size:43,key:layer||biome==="marsh"?"pond":"thorns",type:"hazard",ref:h});
  for(const f of food.filter(f=>f.layer===layer))items.push({x:f.x,y:f.y,size:17+15*Math.sqrt(f.amount/f.max),key:f.resource,type:"resource",ref:f});
  for(const c of colonies.filter(alive)){
   if(layer)for(const n of chambers(c))items.push({...n,size:n.key==="royal"?51:39,type:"chamber",ref:c});
   for(const n of homes(c).filter(n=>n.layer===layer)){
    items.push({x:n.x,y:n.y,size:n===c?68:49,key:layer?"royal":c.species,c,type:"nest",ref:n});
    if(n===c)items.push({x:n.x,y:n.y+8,size:sizes.queen,key:"queen",c,type:"creature",ref:c});
   }
  }
  for(const a of agents.filter(a=>a.layer===layer))items.push({x:a.x,y:a.y,size:sizes[a.role],key:a.role,c:a.c,type:"creature",ref:a});
  return items;
 }
 function oval(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
 function line(a,b,width,color){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(a.x,a.y);const bend=Math.min(11,dist(a,b)*.13);ctx.quadraticCurveTo((a.x+b.x)/2+bend,(a.y+b.y)/2-bend,b.x,b.y);ctx.stroke();}
 function corridors(){
  const network=[...tunnels],edges=[[tunnels[0],tunnels[1]],[tunnels[0],tunnels[2]],[tunnels[1],tunnels[3]],[tunnels[2],tunnels[3]]];
  function link(node){const near=network.reduce((best,n)=>!best||dist(node,n)<dist(node,best)?n:best,null);if(near&&dist(node,near)>1)edges.push([near,node]);network.push(node);}
  for(const c of colonies.filter(alive)){for(const n of chambers(c))link(n);for(const n of c.nests.filter(n=>n.layer===1))link(n);}
  for(const f of food.filter(f=>f.layer===1&&colonies.some(c=>c.known.has(f.id))))link(f);
  const palette={meadow:["#4e302a","#aa7751"],forest:["#30233d","#806380"],desert:["#694727","#c29154"],marsh:["#183f40","#54877b"]}[biome];
  ctx.globalAlpha=.62;
  for(let i=0;i<dug.length;i++)if(dug[i])oval(i%COLS*CELL+6,Math.floor(i/COLS)*CELL+6,8,8,palette[1]);
  ctx.globalAlpha=.88;
  for(const [a,b] of edges)line(a,b,17,palette[0]);
  for(const [a,b] of edges)line(a,b,12,palette[1]);
  ctx.globalAlpha=1;
 }
 function health(x,y,w,fraction,color){ctx.fillStyle="#17211cdd";ctx.fillRect(x-w/2,y,w,3);ctx.fillStyle=color;ctx.fillRect(x-w/2,y,w*clamp(fraction,0,1),3);}
 function label(text,x,y,color){
  ctx.font="bold 9px Arial";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#19271ce8";ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y);
 }
 function fallback(x,y,size,key,color){oval(x,y,size*.32,size*.26,"#172920dd");ctx.fillStyle=color||"#e9cc8c";ctx.font="bold "+Math.max(10,size*.38)+"px Arial";ctx.textAlign="center";ctx.fillText(key[0].toUpperCase(),x,y+3);}
 function draw(){
  const art=globalThis.HiveArt,profile=biomes[biome],scale=viewScale()*camera.zoom;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  // Darkened habitat art fills otherwise empty space, while the actual map preserves its 4:3 geometry.
  ctx.fillStyle=layer?profile.under:profile.bg;ctx.fillRect(0,0,canvas.width,canvas.height);
  if(art.terrain(ctx,biome,layer,canvas.width,canvas.height)){ctx.fillStyle="#07170edc";ctx.fillRect(0,0,canvas.width,canvas.height);}
  ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(scale,scale);ctx.translate(-camera.x,-camera.y);
  ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  if(!art.terrain(ctx,biome,layer,W,H)){ctx.fillStyle=layer?profile.under:profile.bg;ctx.fillRect(0,0,W,H);}
  if(layer)corridors();
  if($("territory").checked)for(const c of colonies.filter(alive))for(const n of homes(c).filter(n=>n.layer===layer)){
   const radius=c.tech.has("engineering")?87:70,g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,radius);
   g.addColorStop(0,c.color+"34");g.addColorStop(.85,c.color+"13");g.addColorStop(1,c.color+"00");oval(n.x,n.y,radius,radius,g);
  }
  if($("trails").checked)for(const c of colonies){for(let i=0;i<COLS*ROWS;i++){const v=c.trail[layer*COLS*ROWS+i];if(v>.25){ctx.globalAlpha=Math.min(.42,v/55);oval(i%COLS*CELL+6,Math.floor(i/COLS)*CELL+6,4+Math.min(v/10,3),3,c.color);}}}
  ctx.globalAlpha=1;
  const items=mapItems();let rendered=0,chamberCount=0;
  // Terrain objects first, then inhabitants in depth order.
  const objects=items.filter(n=>n.type!=="creature").sort((a,b)=>a.y-b.y);
  for(const n of objects){
   if(n.type==="hazard"){ctx.strokeStyle="#ffca7a99";ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(n.x,n.y,n.ref.r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
   if(n.type==="resource")ctx.globalAlpha=colonies[0].known.has(n.ref.id)?1:.67;
   if(n.c)oval(n.x,n.y+n.size*.20,n.size*.34,n.size*.12,n.c.color+"83");
   if(!art.prop(ctx,n.key,n.x,n.y,n.size))fallback(n.x,n.y,n.size,n.key,n.c?.color);
   ctx.globalAlpha=1;
   if(n.type==="nest"){health(n.x,n.y+n.size*.35,n.size*.54,n.ref.hp/n.ref.max,n.c.color);if(n.ref===n.c)label(n.c.name,n.x,n.y-n.size*.43,n.c.color);}
   if(n.type==="chamber")chamberCount++;
  }
  for(const n of items.filter(n=>n.type==="creature").sort((a,b)=>a.y-b.y)){
   const a=n.ref,bob=n.key==="queen"?Math.sin(t*1.8)*.8:Math.sin(t*8+n.x*.07+n.y*.09)*1.25;
   oval(n.x,n.y+n.size*.25,n.size*.27,n.size*.09,"#19181065");
   oval(n.x,n.y+n.size*.25,n.size*.21,n.size*.055,n.c.color+"c0");
   if(art.sprite(ctx,n.c.species,n.key,n.x,n.y+bob,n.size,a.facing===-1))rendered++;else fallback(n.x,n.y,n.size,n.key,n.c.color);
   if(a.carry)art.prop(ctx,a.resource,n.x+(a.facing===-1?-1:1)*n.size*.29,n.y-n.size*.14,15);
   if(n.key!=="queen"&&a.hp<a.max*.95)health(n.x,n.y+n.size*.31,n.size*.44,a.hp/a.max,n.c.color);
   if(a.hit>0&&n.key==="guard")oval(n.x,n.y-n.size*.25,2.2,2.2,"#ffe387");
  }
  const chosen=items.find(n=>selected&&n.ref===selected.ref&&n.type===selected.type&&n.key===selected.key);
  if(chosen){ctx.strokeStyle="#fff1b9";ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(chosen.x,chosen.y+chosen.size*.22,chosen.size*.34,chosen.size*.16,0,0,Math.PI*2);ctx.stroke();}
  ctx.restore();
  const st=art.status();
  canvas.dataset.artStatus=st.loaded+"/"+st.total;
  canvas.dataset.renderedSprites=String(rendered);
  canvas.dataset.chambers=String(chamberCount);
  canvas.dataset.cameraX=camera.x.toFixed(2);canvas.dataset.cameraY=camera.y.toFixed(2);canvas.dataset.cameraZoom=camera.zoom.toFixed(6);
  $("artStatus").hidden=st.loaded===st.total&&!st.failed;
  $("artStatus").textContent=st.failed?"Artwork unavailable ("+st.loaded+"/"+st.total+"); letter markers are temporary.":st.loaded===st.total?"Illustrated habitat · "+rendered+" creatures":"Loading illustrations… "+st.loaded+"/"+st.total;
 }
 function selectAt(x,y){
  const candidates=mapItems().filter(n=>Math.hypot(n.x-x,n.y-y)<Math.max(9,n.size*.38));
  candidates.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)||(a.type==="creature"?-1:1));
  selected=candidates[0]||null;inspect();draw();
 }
 function inspect(){
  const portrait=$("portrait"),pctx=portrait.getContext("2d"),art=globalThis.HiveArt;
  pctx.clearRect(0,0,128,128);
  const n=mapItems().find(n=>selected&&n.ref===selected.ref&&n.type===selected.type&&n.key===selected.key);
  if(!n){selected=null;$("inspector").hidden=true;$("inspectTitle").textContent="Meet your colony";$("inspectInfo").textContent="Tap a creature, nest or resource to inspect it. Zoom in for a closer look; drag to explore the map.";art.sprite(pctx,colonies[0].species,"queen",64,64,124);return;}
  $("inspector").hidden=false;const a=n.ref;let title="",info="";
  if(n.type==="creature"){title=species[n.c.species].name+" "+roleNames[n.key];info=n.c.name+" · Health "+Math.ceil(a.hp)+"/"+a.max+" · "+roleDetails[n.key]+(a.carry?" Carrying "+Math.ceil(a.carry)+" "+a.resource+".":"");art.sprite(pctx,n.c.species,n.key,64,64,124);}
  else{art.prop(pctx,n.key,64,64,124);title=propNames[n.key]||species[n.c.species].name+" nest";
   if(n.type==="resource")info=(colonies[0].known.has(a.id)?"Discovered":"Undiscovered")+" · "+Math.ceil(a.amount)+"/"+a.max+" available. Workers gather automatically.";
   else if(n.type==="nest"){title=species[n.c.species].name+(a===n.c?" royal nest":" satellite nest");info=n.c.name+" · Health "+Math.ceil(a.hp)+"/"+a.max+" · Shelters inhabitants and receives resources.";}
   else if(n.type==="chamber")info=n.c.name+" · Visual chamber reflecting colony development (Tier "+["","I","II","III"][n.c.tier]+").";
   else if(n.type==="hazard")info="Harmful area. Inhabitants lose health while inside the marked radius.";
   else info="Connects the surface and underground. Agents travel through automatically.";
  }
  $("inspectTitle").textContent=title;$("inspectInfo").textContent=info;
 }
 function coordinates(e){const r=canvas.getBoundingClientRect(),scale=viewScale();return {x:((e.clientX-r.left)*canvas.width/r.width-canvas.width/2)/scale,y:((e.clientY-r.top)*canvas.height/r.height-canvas.height/2)/scale};}
 function renderUI(){const p=colonies[0],s=scenarios[scenario];$("objective").innerHTML="<strong>"+(campaignActive?"Campaign "+(mission+1)+"/"+campaign.length+" · ":"")+s.name+"</strong><span>"+s.task+"</span>";
  $("stats").innerHTML=colonies.map(c=>{const own=ownAgents(c),count=r=>own.filter(a=>a.role===r).length;return '<div class="colony"><b style="color:'+c.color+'">'+c.name+' · '+species[c.species].name+'</b>Queen '+Math.max(0,Math.ceil(c.hp))+'/'+c.max+'<div class="meter"><i style="width:'+clamp(c.hp/c.max*100,0,100)+'%;background:'+c.color+'"></i></div><strong>Food '+Math.floor(c.stock)+'</strong> · Resin '+Math.floor(c.resin)+' · Mineral '+Math.floor(c.mineral)+'<div class="meter"><i style="width:'+clamp(c.stock/GOAL*100,0,100)+'%;background:#79d975"></i></div>Workers '+count("worker")+' · Scouts '+count("scout")+' · Soldiers '+count("guard")+' · Builders '+count("builder")+' · Medics '+count("medic")+'<br>Tier '+["","I","II","III"][c.tier]+' · Nests '+homes(c).length+' · Sites '+c.known.size+'/'+food.length+'<br>Territory '+Math.round(c.territory/(COLS*ROWS*2)*100)+'% · Tech '+c.tech.size+'</div>';}).join("");
  $("hudRes").textContent="Food "+Math.floor(p.stock)+" · Resin "+Math.floor(p.resin)+" · Mineral "+Math.floor(p.mineral);
  $("hudQueen").textContent="Queen "+Math.max(0,Math.ceil(p.hp/p.max*100))+"%";$("hudRivals").textContent=colonies.slice(1).map(c=>"Rival "+(colonies.length>2?c.id+": ":"")+Math.floor(c.stock)).join(" · ");
  $("hudScenario").textContent=s.name+" · "+biomes[biome].name;$("hudDirective").textContent=p.mode==="scout"?"Explore":p.mode[0].toUpperCase()+p.mode.slice(1);
  $("menuState").textContent=result?"Match ended":paused?"Manually paused · remains paused on close":"Simulation paused while menu is open";
  $("status").textContent=result||Math.floor(t)+"s"+(Number.isFinite(s.limit)?" / "+s.limit+"s":"")+" · "+(paused||menuOpen?"PAUSED":"ACTIVE")+" · "+biomes[biome].name+" · "+(layer?"Underground":"Surface");
  $("description").textContent=modes[p.mode][5];document.querySelectorAll("[data-mode]").forEach(b=>{b.classList.toggle("active",b.dataset.mode===p.mode);b.setAttribute("aria-pressed",String(b.dataset.mode===p.mode));b.disabled=!!result||!alive(p);});document.querySelectorAll("[data-layer]").forEach(b=>{b.classList.toggle("active",+b.dataset.layer===layer);b.setAttribute("aria-pressed",String(+b.dataset.layer===layer));});
  $("development").textContent="Evolution Tier "+["","I","II","III"][p.tier]+" · "+homes(p).length+" nests · "+p.tech.size+" research · "+ownAgents(p).length+"/"+(28+p.tier*12)+" agents";
  for(const b of $("techs").children){const id=b.dataset.tech,tech=techs[id],done=p.tech.has(id);b.disabled=done||!alive(p)||!!result||p.resin<tech.resin||p.mineral<tech.mineral;b.textContent=tech.name+(done?" ✓":" · "+tech.resin+"R / "+tech.mineral+"M");}
  $("ability").textContent=species[p.species].skill+(p.ability>0?" · ACTIVE "+Math.ceil(p.ability)+"s":p.cooldown>0?" · "+Math.ceil(p.cooldown)+"s":" · 12 food");$("ability").disabled=!!result||!alive(p)||p.cooldown>0||p.stock<12;$("abilityInfo").textContent=species[p.species].detail;$("pause").textContent=paused?"Resume":"Pause";$("pause").disabled=!!result;$("speed").textContent="Speed ×"+speed;$("nextMission").hidden=!campaignActive||outcome!=="victory"||mission>=campaign.length-1;$("log").textContent=logs.join("\n");if(campaignActive&&mission===campaign.length-1&&outcome==="victory")$("status").textContent="CAMPAIGN COMPLETE — All five colonies established!";
 }
 function frame(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;if(!paused&&!menuOpen&&!result)for(let i=0;i<speed;i++)update(dt);draw();uiClock+=dt;if(uiClock>.2){renderUI();inspect();uiClock=0;}requestAnimationFrame(frame);}
 document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{if(!result&&alive(colonies[0])){colonies[0].mode=b.dataset.mode;note("Directive: "+b.dataset.mode.toUpperCase());renderUI();}});
 document.querySelectorAll("[data-layer]").forEach(b=>b.onclick=()=>{layer=+b.dataset.layer;selected=null;renderUI();inspect();draw();});
 Object.entries(techs).forEach(([id,tech])=>{const b=document.createElement("button");b.dataset.tech=id;b.title=tech.description;b.onclick=()=>{research(colonies[0],id);evolve(colonies[0]);renderUI();};$("techs").appendChild(b);});
 $("ability").onclick=()=>{activate(colonies[0]);renderUI();};$("pause").onclick=()=>{if(!result){paused=!paused;renderUI();}};$("speed").onclick=()=>{speed=speed===1?2:speed===2?4:1;renderUI();};$("reset").onclick=()=>{reset();cameraUI();setMenu(false);inspect();draw();};$("nextMission").onclick=()=>{if(campaignActive&&outcome==="victory"&&mission<campaign.length-1){mission++;reset(true);cameraUI();inspect();draw();}};
 $("zoomIn").onclick=()=>zoom(camera.zoom+.4);$("zoomOut").onclick=()=>zoom(camera.zoom-.4);$("resetView").onclick=()=>{fit();zoom(1,"fit");};$("fillView").onclick=()=>zoom(fillZoom(),"fill");
 canvas.addEventListener("pointerdown",e=>{if(menuOpen||drag||e.button>0)return;const p=coordinates(e);drag={id:e.pointerId,start:p,x:camera.x,y:camera.y,moved:false};canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const p=coordinates(e),dx=p.x-drag.start.x,dy=p.y-drag.start.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){camera.x=drag.x-dx/camera.zoom;camera.y=drag.y-dy/camera.zoom;clampCamera();draw();}});
 canvas.addEventListener("pointerup",e=>{if(!drag||drag.id!==e.pointerId)return;const p=coordinates(e);if(!drag.moved)selectAt(camera.x+p.x/camera.zoom,camera.y+p.y/camera.zoom);drag=null;});
 canvas.addEventListener("pointercancel",()=>{drag=null;});
 canvas.addEventListener("lostpointercapture",()=>{drag=null;});
 $("inspectClose").onclick=()=>{selected=null;inspect();draw();};
 function setMenu(open,opener=$("menuToggle")){
  if(menuOpen===open)return;
  menuOpen=open;drag=null;$("gameMenu").hidden=!open;$("menuShade").hidden=!open;
  $("menuToggle").setAttribute("aria-expanded",String(open));$("menuToggle").setAttribute("aria-label",open?"Close game menu":"Open game menu");
  for(const id of ["hud","toolbar","worldFrame"])$(id).inert=open;
  if(open){menuOpener=opener;$("menuClose").focus();}else{(menuOpener||$("menuToggle")).focus();menuOpener=null;}
  renderUI();
 }
 $("menuToggle").onclick=()=>setMenu(!menuOpen);$("menuClose").onclick=()=>setMenu(false);$("menuResume").onclick=()=>setMenu(false);$("menuShade").onclick=()=>setMenu(false);
 $("hudDirective").onclick=()=>{setMenu(true,$("hudDirective"));$("directives").scrollIntoView({block:"nearest"});};
 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){e.preventDefault();if(menuOpen)setMenu(false);else if(immersive)exitImmersive();else setMenu(true);return;}
  if(e.key.toLowerCase()==="m"&&!["INPUT","SELECT","TEXTAREA"].includes(e.target.tagName)){e.preventDefault();setMenu(!menuOpen);return;}
  if(menuOpen&&e.key==="Tab"){
   const nodes=[...$("gameMenu").querySelectorAll("button:not([disabled]),select,input,summary,a[href]")].filter(n=>n.getClientRects().length);
   if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });
 function fullElement(){return document.fullscreenElement||document.webkitFullscreenElement;}
 function embeddedPreview(){return window.self!==window.top;}
 function canNativeFullscreen(){
  const game=$("game");
  return !embeddedPreview()&&((typeof game.requestFullscreen==="function"&&document.fullscreenEnabled!==false)||(typeof game.webkitRequestFullscreen==="function"&&document.webkitFullscreenEnabled!==false));
 }
 function fullscreenUI(){
  const native=fullElement()===$("game");
  $("game").dataset.fullscreenMode=immersive?(native?"native":"viewport"):"normal";
  $("fullscreenLabel").textContent=immersive?"Exit full screen":"Full screen";
  $("fullscreen").setAttribute("aria-label",immersive?"Exit full screen":"Enter full screen");
  $("fullscreen").setAttribute("aria-pressed",String(immersive));
  $("fullscreen").title=immersive?"Restore previous view":canNativeFullscreen()?"Expand to device fullscreen":"Expand within the available game viewport";
 }
 function announceFullscreen(message){
  clearTimeout(noticeTimer);const n=$("fullscreenNotice");n.textContent=message;n.hidden=false;noticeTimer=setTimeout(()=>{n.hidden=true;},4000);
 }
 function leaveNative(){const exit=document.exitFullscreen||document.webkitExitFullscreen;try{if(exit)return Promise.resolve(exit.call(document));}catch(err){return Promise.reject(err);}return Promise.resolve();}
 function restoreViewport(){
  if(!immersive)return;immersive=false;nativeWasActive=false;++nativeSerial;drag=null;
  $("game").classList.remove("immersive");if(savedCamera)Object.assign(camera,savedCamera);savedCamera=null;
  clearTimeout(noticeTimer);$("fullscreenNotice").hidden=true;cameraUI();fullscreenUI();settleResize();
 }
 function nativeChanged(){
  const native=fullElement()===$("game");
  if(native){if(!immersive){leaveNative().catch(()=>{});return;}nativeWasActive=true;}
  else if(nativeWasActive){restoreViewport();}
  fullscreenUI();settleResize();
 }
 function enterImmersive(){
  const game=$("game"),serial=++nativeSerial;immersive=true;savedCamera={...camera};drag=null;
  game.classList.add("immersive");camera.framing="fill";camera.zoom=fillZoom();clampCamera();cameraUI();fullscreenUI();settleResize();
  // Embedded compilers can block, mis-size, or abruptly dismiss native fullscreen.
  // CSS immersion is always available; never ask an iframe to take over its parent.
  if(!canNativeFullscreen()){
   announceFullscreen(embeddedPreview()?"Game preview expanded. Open the standalone game for device fullscreen.":"Battlefield expanded to the available browser viewport.");return;
  }
  const enter=game.requestFullscreen||game.webkitRequestFullscreen;
  try{Promise.resolve(enter.call(game)).then(()=>{if(serial===nativeSerial&&immersive)nativeChanged();}).catch(()=>{if(serial===nativeSerial&&immersive){announceFullscreen("Browser fullscreen unavailable; expanded viewport remains active.");settleResize();}});}
  catch(err){if(serial===nativeSerial&&immersive)announceFullscreen("Browser fullscreen unavailable; expanded viewport remains active.");}
 }
 function exitImmersive(){
  if(fullElement()===$("game")){
   leaveNative().then(()=>{if(fullElement()!==$("game"))restoreViewport();}).catch(()=>{announceFullscreen("Use the browser's fullscreen exit control.");});
  }else restoreViewport();
 }
 $("fullscreen").onclick=()=>{if(immersive)exitImmersive();else enterImmersive();};
 document.addEventListener("fullscreenchange",nativeChanged);document.addEventListener("webkitfullscreenchange",nativeChanged);
 document.addEventListener("fullscreenerror",()=>{if(immersive){announceFullscreen("Browser fullscreen unavailable; expanded viewport remains active.");settleResize();}});
 reset();inspect();cameraUI();fullscreenUI();resizeCanvas();
 if(typeof ResizeObserver!=="undefined"){const observer=new ResizeObserver(queueResize);for(const id of ["worldFrame","hud","toolbar"])observer.observe($(id));}
 window.addEventListener("resize",settleResize);window.addEventListener("orientationchange",settleResize);window.visualViewport?.addEventListener("resize",settleResize);
 requestAnimationFrame(frame);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
