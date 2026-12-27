const R=require('../games/chainbound/rules.js');
function paths(b,n){const out=Array(5).fill(null);for(let i=0;i<b.length;i++){const t=b[i];let count=0;function f(p){if(!out[t]||p.length>out[t].length)out[t]=p;if(p.length>=14||++count>2600)return;for(let j=0;j<b.length;j++)if(b[j]===t&&!p.includes(j)&&R.adjacent(p.at(-1),j,n))f([...p,j]);}if(!out[t]||out[t].length<14)f([i]);}return out.map(p=>p?.length>=2?p:null);}
function trial(c,hero){let {board,random}=R.generate(c),hp=c.heroMax,shield=0,enemy=c.enemyMax,energy=0,turn=0,fury=false,mission={mask:0,progress:0},claimed=false;
 function damage(x,I){enemy=Math.max(0,enemy-Math.floor(x*(fury?1.35:1)*(1-I.guard)));fury=false;}
 function transform(amount){const pos=board.map((v,i)=>v!==0?i:-1).filter(i=>i>=0);for(let n=0;n<amount&&pos.length;n++)board[pos.splice(Math.floor(random()*pos.length),1)[0]]=0;R.ensureMoves(board,c.size);}
 for(;turn<100&&enemy&&hp;turn++){
  const I=R.intent(c,turn,enemy),ps=paths(board,c.size);
  let best=-1,type=-1,ult=false;
  for(let t=0;t<5;t++){if(!ps[t])continue;const a=R.chainEffect(c,hero,t,ps[t].length).amount;let u=[Math.min(enemy,a*(1-I.guard)*(fury?1.35:1))*.95,Math.min(c.shieldMax-shield,a)*(hp/c.heroMax<.45?1.25:.65),Math.min(c.heroMax-hp,a)*(hp/c.heroMax<.55?1.9:.85),a*3.2,Math.min(10-energy,a)*6.5][t];if(t===0&&a*(1-I.guard)*(fury?1.35:1)>=enemy)u+=1000;if(!claimed&&R.advanceMission(c.mission,mission,t,ps[t].length).progress>=c.mission.target)u+=9;if(u>best){best=u;type=t;}}
  const ue=R.ultimateEffect(c,hero),uv=ue.damage*(1-I.guard)*(fury?1.35:1)+Math.min(c.heroMax-hp,ue.heal)*1.2+Math.min(c.shieldMax-shield,ue.shield)*.7+ue.transform*3;
  if(energy===10&&uv>=best){energy=0;damage(ue.damage,I);hp=Math.min(c.heroMax,hp+ue.heal);shield=Math.min(c.shieldMax,shield+ue.shield);if(ue.transform)transform(ue.transform);ult=true;}
  if(!ult){const p=ps[type],{amount}=R.chainEffect(c,hero,type,p.length);if(type===0){damage(amount,I);if(p.length>=5)energy=Math.min(10,energy+1);}if(type===1)shield=Math.min(c.shieldMax,shield+amount);if(type===2)hp=Math.min(c.heroMax,hp+amount);if(type===4)energy=Math.min(10,energy+amount);board=R.refill(board,p,c.size,random,c.pressure);if(type===3)transform(amount);if(!claimed){mission=R.advanceMission(c.mission,mission,type,p.length);if(mission.progress===c.mission.target){claimed=true;const r=R.reward(c);if(r.type==='fury')fury=true;else if(r.type==='heal')hp=Math.min(c.heroMax,hp+r.amount);else if(r.type==='energy')energy=Math.min(10,energy+r.amount);else shield=Math.min(c.shieldMax,shield+r.amount);}}}
  if(enemy===0)break;const blocked=Math.min(shield,I.damage);shield-=blocked;hp=Math.max(0,hp-I.damage+blocked);if(blocked<I.damage)energy=Math.max(0,energy-I.drain);
 }return{won:!enemy,turns:turn+1,hp,enemy};
}
for(const hero of ['vanguard','mystic','architect']){let wins=0,turns=[],lost=[];for(let floor=1;floor<=72;floor++){const c=R.config('campaign','awakening',floor),r=trial(c,hero);if(r.won){wins++;turns.push(r.turns);}else lost.push(floor);if([1,12,24,36,48,60,72].includes(floor))console.log(hero,floor,c.enemyMax,c.heroMax,c.attack,r);}
console.log(hero,'wins',wins,'win mean turns',Math.round(turns.reduce((a,b)=>a+b,0)/turns.length),'lost',lost);}
