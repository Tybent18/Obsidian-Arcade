function init(){
  const $=id=>document.getElementById(id);
  const ops=['+','−','×','÷','^'];
  const spells=[{id:'strike',icon:'⚔',name:'Strike'},{id:'ward',icon:'⬡',name:'Ward'},{id:'mend',icon:'✚',name:'Mend'},{id:'charge',icon:'ϟ',name:'Charge'}];
  const enemies=[['Null Wraith','∅'],['Factor Golem','◇'],['Prime Phantom','π'],['Fractal Hydra','⟁'],['Exponent Titan','x²'],['Infinity Keeper','∞']];
  const random=()=>1+Math.floor(Math.random()*9);
  const prime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;};
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  let hp,shield,energy,stage,score,best=0,enemyHP,enemyMax,enemyArmor,turn,hand,picks,op,spell,target,ended,logs;
  const tourMode=new URLSearchParams(location.search).get('tour')==='1';
  try{if(!tourMode)best=Number(localStorage.getItem('numeria-best-v1'))||0;}catch(e){}
  function calculate(a,b,o){
    let n;
    if(o==='+')n=a+b;
    if(o==='−')n=a-b;
    if(o==='×')n=a*b;
    if(o==='÷')n=a/b;
    if(o==='^'){if(b>3)return null;n=a**b;}
    return Number.isInteger(n)&&n>0&&n<=256?n:null;
  }
  function newTarget(){
    const values=new Set();
    for(let i=0;i<hand.length;i++)for(let j=0;j<hand.length;j++)if(i!==j)for(const o of ops){
      const n=calculate(hand[i],hand[j],o);if(n!==null&&n>=5&&n<=60)values.add(n);
    }
    if(!values.size)for(let i=1;i<hand.length;i++)values.add(hand[0]+hand[i]);
    const options=[...values];return options[Math.floor(Math.random()*options.length)];
  }
  function current(){return picks.length===2?calculate(hand[picks[0]],hand[picks[1]],op):null;}
  function effect(n){
    const root=Math.sqrt(n), match=n===target;
    const x={damage:0,shield:0,heal:0,charge:1,bonus:'',match};
    if(spell==='strike'){x.damage=Math.min(32,5+Math.floor(3*root));if(prime(n)){x.damage+=5;x.bonus='Prime power +5 damage';}}
    if(spell==='ward'){x.shield=Math.min(25,4+Math.floor(2.4*root));if(n%2===0){x.shield+=5;x.bonus='Even symmetry +5 shield';}}
    if(spell==='mend'){x.heal=Math.min(25,3+Math.floor(2.2*root));if(n%3===0){x.heal+=5;x.bonus='Triple harmony +5 healing';}}
    if(spell==='charge'){x.charge=2+Math.min(4,Math.floor(root/2));if(Number.isInteger(root)){x.charge+=2;x.bonus='Perfect square +2 energy';}}
    if(match){x.damage+=8;x.charge+=2;}
    return x;
  }
  function intent(){
    const base=7+stage*2;
    if(turn%4===2)return {kind:'heavy',amount:base+7,label:'Heavy strike'};
    if(turn%4===3)return {kind:'guard',amount:5+stage,label:'Build armor'};
    return {kind:'attack',amount:base,label:'Attack'};
  }
  function addLog(s){logs.unshift(s);logs=logs.slice(0,4);$('log').replaceChildren(...logs.map(t=>{const div=document.createElement('div');div.textContent=t;return div;}));}
  function select(i){
    if(ended)return;
    if(picks.includes(i)){picks=picks.filter(k=>k!==i);}
    else if(picks.length===2){picks=[i];}
    else picks.push(i);
    render();
  }
  function buildButtons(){
    for(let i=0;i<6;i++){const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>select(i));$('hand').append(b);}
    ops.forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.addEventListener('click',()=>{if(!ended){op=o;render();}});$('operators').append(b);});
    spells.forEach(s=>{const b=document.createElement('button');b.type='button';const icon=document.createElement('span');icon.textContent=s.icon;b.append(icon,document.createTextNode(s.name));b.addEventListener('click',()=>{if(!ended){spell=s.id;render();}});$('spells').append(b);});
  }
  function setSelected(b,on){b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));b.disabled=ended;}
  function bar(id,n,max){$(id).style.width=clamp(100*n/max,0,100)+'%';}
  function render(){
    $('stage').textContent=stage;$('score').textContent=score;$('best').textContent=best;
    $('hpText').textContent=hp+' / 100 HP';$('shieldText').textContent='Shield '+shield;
    $('enemyText').textContent=enemyHP+' / '+enemyMax+' HP';$('enemyShield').textContent='Armor '+enemyArmor;
    bar('hpBar',hp,100);bar('enemyBar',enemyHP,enemyMax);bar('energyBar',energy,12);
    $('energyText').textContent=energy+'/12';$('ultimate').disabled=ended||energy<12;
    const next=intent();$('intent').textContent=ended?'RUN ENDED — start a new run':`ENEMY INTENT: ${next.label} · ${next.amount} ${next.kind==='guard'?'armor':'damage'}`;
    $('target').textContent=target;
    [...$('hand').children].forEach((b,i)=>{b.textContent=hand[i];b.setAttribute('aria-label',`Rune ${i+1}: ${hand[i]}${picks.includes(i)?', selected '+(picks.indexOf(i)+1):''}`);setSelected(b,picks.includes(i));});
    [...$('operators').children].forEach((b,i)=>setSelected(b,ops[i]===op));
    [...$('spells').children].forEach((b,i)=>setSelected(b,spells[i].id===spell));
    const n=current();const a=picks.length?hand[picks[0]]:'?';const b=picks.length===2?hand[picks[1]]:'?';
    $('equation').textContent=`${a} ${op} ${b} = ${n===null?'?':n}`;
    $('cast').disabled=ended||n===null;$('clear').disabled=ended||!picks.length;
    if(ended){$('preview').textContent='Final score: '+score+'. Try a new run to improve your record.';return;}
    if(n===null){$('preview').textContent=picks.length===2?'Invalid result. Use positive whole numbers up to 256; exponents 1–3.':'Select two runes to preview your spell.';return;}
    const x=effect(n), parts=[];
    if(x.damage)parts.push(`${x.damage} damage (${Math.max(0,x.damage-enemyArmor)} after armor)`);
    if(x.shield)parts.push(`+${Math.min(x.shield,60-shield)} shield`);
    if(x.heal)parts.push(`+${Math.min(x.heal,100-hp)} HP`);
    parts.push(`+${Math.min(x.charge,12-energy)} energy`);
    $('preview').textContent=parts.join(' • ')+(x.bonus?' | '+x.bonus:'')+(x.match?' | ✦ EXACT RESONANCE!':'');
  }
  function record(){if(score>best){best=score;try{if(!tourMode)localStorage.setItem('numeria-best-v1',String(best));}catch(e){}}}
  function spawn(){
    const e=enemies[(stage-1)%enemies.length];$('enemyName').textContent=e[0];$('enemyIcon').textContent=e[1];enemyMax=48+(stage-1)*15;enemyHP=enemyMax;enemyArmor=0;turn=0;
  }
  function flash(node){node.classList.remove('hit');void node.offsetWidth;node.classList.add('hit');}
  function damage(n){const absorbed=Math.min(enemyArmor,n);enemyArmor-=absorbed;enemyHP=Math.max(0,enemyHP-(n-absorbed));if(n-absorbed>0)flash($('enemyIcon'));return n-absorbed;}
  function finish(message){
    addLog(message);
    if(enemyHP===0){score+=stage*100;stage++;hp=Math.min(100,hp+24);spawn();addLog('VICTORY! +24 HP (up to full). Stage '+stage+' begins.');}
    else{
      const move=intent();
      if(move.kind==='guard'){enemyArmor=Math.min(60,enemyArmor+move.amount);addLog('Enemy gains '+move.amount+' armor.');}
      else{const blocked=Math.min(shield,move.amount);shield-=blocked;const loss=move.amount-blocked;hp=Math.max(0,hp-loss);if(loss)flash(document.querySelector('.hero'));addLog(`Enemy ${move.label.toLowerCase()}: ${loss} HP lost, ${blocked} blocked.`);}
      turn++;
      if(hp===0){ended=true;addLog('GAME OVER • Final score '+score);}
    }
    record();target=newTarget();render();
  }
  function cast(){
    const n=current();if(ended||n===null)return;
    const x=effect(n), eq=`${hand[picks[0]]} ${op} ${hand[picks[1]]} = ${n}`, notes=[];
    if(x.damage)notes.push(damage(x.damage)+' damage');
    if(x.shield){const old=shield;shield=Math.min(60,shield+x.shield);notes.push('+'+(shield-old)+' shield');}
    if(x.heal){const old=hp;hp=Math.min(100,hp+x.heal);notes.push('+'+(hp-old)+' HP');}
    const old=energy;energy=Math.min(12,energy+x.charge);notes.push('+'+(energy-old)+' energy');
    score+=10+(x.match?25:0)+(x.bonus?5:0);
    picks.forEach(i=>hand[i]=random());picks=[];
    finish(eq+' • '+spell.toUpperCase()+': '+notes.join(', ')+(x.match?' ✦ Resonance!':''));
  }
  function ultimate(){
    if(ended||energy<12)return;energy=0;picks=[];const dealt=damage(36+stage*2);shield=Math.min(60,shield+8);score+=50;finish('∞ INFINITY BREAK: '+dealt+' damage, up to +8 shield.');
  }
  function start(){hp=100;shield=0;energy=0;stage=1;score=0;ended=false;hand=Array.from({length:6},random);picks=[];op='+';spell='strike';logs=[];spawn();target=newTarget();addLog('Construct equations and exploit numerical properties.');render();}
  buildButtons();$('cast').addEventListener('click',cast);$('ultimate').addEventListener('click',ultimate);$('clear').addEventListener('click',()=>{picks=[];render();});$('restart').addEventListener('click',start);start();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
