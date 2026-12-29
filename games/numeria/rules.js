/* Numeria: exact arithmetic, deterministic encounters and attainable targets. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module&&module.exports)module.exports=api;if(typeof root.document!=='undefined'||typeof module==='undefined')root.NumeriaRules=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const LIMIT=100, HINTS=3, DAILY_COUNT=51, MAX_HP=100, MAX_SHIELD=60, MAX_ENERGY=12;
const kingdoms=[
 {name:'Foundations',subtitle:'The first spark',ops:['+','−'],lesson:'Add or subtract positive runes. Subtract in the correct order; zero is allowed.',enemy:'Null Wraith',boss:'Guardian of Origin',tile:4,hue:165,weak:'even'},
 {name:'Multiplicia',subtitle:'The factor forge',ops:['+','−','×','÷'],lesson:'Multiplication groups equal quantities. Division must divide exactly here.',enemy:'Factor Golem',boss:'The Grand Factor',tile:5,hue:28,weak:'multiple'},
 {name:'Inverse Realm',subtitle:'Beyond zero',ops:['+','−','×','÷'],negative:true,lesson:'Negative numbers are allowed. Subtracting a negative adds its opposite; two negative factors make a positive.',enemy:'Inverse Specter',boss:'The Negative King',tile:10,hue:286,weak:'negative'},
 {name:'Fraction Isles',subtitle:'The divided sea',ops:['+','−','×','÷'],negative:true,fraction:true,lesson:'Fractions are exact ratios. Add using a common denominator; multiply numerator by numerator and denominator by denominator.',enemy:'Fraction Elemental',boss:'Tide of Ratios',tile:11,hue:193,weak:'fraction'},
 {name:'Prime Citadel',subtitle:'The indivisible gate',ops:['+','−','×','÷'],lesson:'A prime is a whole number greater than one with exactly two positive divisors. Multiples of three have remainder zero.',enemy:'Prime Phantom',boss:'The Indivisible',tile:6,hue:43,weak:'prime'},
 {name:'Exponentia',subtitle:'The power peaks',ops:['+','−','×','÷','^','√'],lesson:'Powers repeat multiplication. Roots reverse powers: select the radicand then degree 2 or 3. Only exact real roots are accepted.',enemy:'Exponent Titan',boss:'The Root Colossus',tile:8,hue:326,weak:'power'},
 {name:'Modular Abyss',subtitle:'The remainder clock',ops:['+','−','×','÷','mod'],negative:true,lesson:'a mod b is the nonnegative remainder for a positive integer b. For example, −7 mod 3 = 2.',enemy:'Clockwork Guardian',boss:'The Remainder Oracle',tile:12,hue:18,weak:'remainder'},
 {name:'Geometria',subtitle:'The prism gardens',ops:['+','−','×','÷','Area','Triangle','Perim'],fraction:true,lesson:'Rectangle area is length × width; triangle area is base × height ÷ 2; rectangle perimeter is 2(length + width). Dimensions must be positive.',enemy:'Prism Beast',boss:'The Polygon Sovereign',tile:13,hue:99,weak:'geometry'},
 {name:'Algebra Dominion',subtitle:'The unknown throne',ops:['+','−','×','÷','x+','x−','x×','x÷'],negative:true,fraction:true,lesson:'Use inverse operations to find x: x + a = b ⇒ x = b − a; a × x = b ⇒ x = b ÷ a.',enemy:'Veiled Algebrist',boss:'The Nameless Variable',tile:14,hue:255,weak:'algebra'},
 {name:'Infinity Realm',subtitle:'The convergence',ops:['+','−','×','÷','^','√','mod','Area','Triangle','Perim','x+','x−','x×','x÷'],negative:true,fraction:true,chain:true,lesson:'Combine three distinct runes in order. Parentheses show exactly what is evaluated first; every step must be valid.',enemy:'Infinity Drake',boss:'The Infinite Keeper',tile:15,hue:220,weak:'resonance'}
];
const opNames={'+':'Add','−':'Subtract','×':'Multiply','÷':'Divide','^':'Power','√':'Exact root',mod:'Remainder',Area:'Rectangle area',Triangle:'Triangle area',Perim:'Rectangle perimeter','x+':'Solve x + a = b','x−':'Solve x − a = b','x×':'Solve a × x = b','x÷':'Solve x ÷ a = b'};
const classes={
 arithmancer:{name:'Arithmancer',tile:0,passive:'Exact resonance: +5 damage',ultimate:'Infinity Break',detail:'36 damage, +8 shield'},
 geometer:{name:'Geometer',tile:1,passive:'Ward: +7 shield; geometry: +4 damage',ultimate:'Prism Bastion',detail:'27 damage, +24 shield'},
 algebrist:{name:'Algebrist',tile:2,passive:'Algebra or negative/fraction results: +5 damage',ultimate:'Axiom Rift',detail:'42 damage, pierces armor'},
 probabilist:{name:'Probabilist',tile:3,passive:'25% fortune chance (guaranteed each fourth turn): +12 damage and +2 energy',ultimate:'Fortune Spiral',detail:'34 damage, +18 HP'}
};
const spells={strike:{name:'Strike',icon:'⚔',desc:'Damage; primes give +5.'},ward:{name:'Ward',icon:'⬡',desc:'Shield; even integers give +5.'},mend:{name:'Mend',icon:'✚',desc:'Healing; multiples of three give +5.'},charge:{name:'Charge',icon:'ϟ',desc:'Energy; perfect squares give +2.'},siphon:{name:'Siphon',icon:'◈',desc:'Damage and healing; unlocked at stage 11.'},nova:{name:'Nova',icon:'✦',desc:'Heavy damage; uses 3 stored energy; stage 21.'}};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a||1;};
function rat(n,d=1){if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!d)return null;if(d<0){n=-n;d=-d;}const g=gcd(n,d);n/=g;d/=g;return [n,d];}
const value=x=>x[0]/x[1], equal=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1], fmt=a=>a?(a[1]===1?String(a[0]):a[0]+'/'+a[1]):'?', integer=a=>a[1]===1;
const prime=n=>{if(!Number.isInteger(n)||n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;};
const square=n=>Number.isInteger(n)&&n>=0&&Number.isInteger(Math.sqrt(n));
const arithmetic=['+','−','×','÷'],geometry=['Area','Triangle','Perim'],algebra=['x+','x−','x×','x÷'];
function calc(a,b,o,k){if(!a||!b||!k.ops.includes(o))return null;const [x,p]=a,[y,q]=b;let r=null;
 switch(o){
 case '+':r=rat(x*q+y*p,p*q);break;case '−':r=rat(x*q-y*p,p*q);break;
 case '×':r=rat(x*y,p*q);break;case '÷':r=rat(x*q,p*y);break;
 case '^':if(q===1&&y>=1&&y<=3)r=rat(x**y,p**y);break;
 case '√':if(p===1&&q===1&&(y===2||y===3)&&(x>=0||y===3)){const z=Math.round(Math.sign(x)*Math.abs(x)**(1/y));if(z**y===x)r=rat(z);}break;
 case 'mod':if(p===1&&q===1&&y>0)r=rat((x%y+y)%y);break;
 case 'Area':if(x>0&&y>0)r=rat(x*y,p*q);break;
 case 'Triangle':if(x>0&&y>0)r=rat(x*y,2*p*q);break;
 case 'Perim':if(x>0&&y>0)r=rat(2*(x*q+y*p),p*q);break;
 case 'x+':r=rat(y*p-x*q,p*q);break;case 'x−':r=rat(y*p+x*q,p*q);break;
 case 'x×':r=rat(y*p,q*x);break;case 'x÷':if(x!==0)r=rat(x*y,p*q);break;
 }return r&&Math.abs(value(r))<=256&&r[1]<=144&&(k.negative||r[0]>=0)&&(k.fraction||integer(r))?r:null;
}
function expression(a,b,o){const x=typeof a==='string'?a:fmt(a),y=typeof b==='string'?b:fmt(b);
 if(o==='√')return 'root('+x+', '+y+')';if(o==='Area')return 'area('+x+', '+y+')';if(o==='Triangle')return 'triangle('+x+', '+y+')';if(o==='Perim')return 'perimeter('+x+', '+y+')';
 if(o==='x+')return 'solve(x + '+x+' = '+y+')';if(o==='x−')return 'solve(x − '+x+' = '+y+')';if(o==='x×')return 'solve('+x+' × x = '+y+')';if(o==='x÷')return 'solve(x ÷ '+x+' = '+y+')';
 return x+' '+o+' '+y;
}
function evaluate(hand,picks,ops,k){if(![2,3].includes(picks.length)||new Set(picks).size!==picks.length||ops.length!==picks.length-1||picks.some(i=>!Number.isInteger(i)||i<0||i>=hand.length))return null;
 let r=hand[picks[0]],s=fmt(r);for(let j=1;j<picks.length;j++){const b=hand[picks[j]],o=ops[j-1];s=expression(j>1?'('+s+')':r,b,o);r=calc(r,b,o,k);if(!r)return null;}return {result:r,text:s+' = '+fmt(r)};
}
function seed(text){let n=2166136261;for(const c of String(text)){n=Math.imul(n^c.charCodeAt(0),16777619);}return n>>>0;}
function rng(text){let n=seed(text);return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const randomInt=(r,a,b)=>a+Math.floor(r()*(b-a+1));
function rune(k,r){if(k.fraction&&r()<.45)return rat(randomInt(r,k.negative?-9:1,12),[2,3,4,5,8,10][randomInt(r,0,5)]);let n=randomInt(r,1,12);if(k.negative&&r()<.35)n=-n;return rat(n);}
function hand(k,r){const a=Array.from({length:6},()=>rune(k,r));if(k.ops.includes('√')){a[0]=rat([4,8,9,16,25,27][randomInt(r,0,5)]);a[1]=rat(randomInt(r,2,3));}return a;}
function* solutions(hand,k,chain=false){for(let i=0;i<hand.length;i++)for(let j=0;j<hand.length;j++)if(i!==j)for(const o of k.ops){const a=calc(hand[i],hand[j],o,k);if(!a)continue;if(!chain){yield {picks:[i,j],ops:[o],result:a};continue;}
 for(let l=0;l<hand.length;l++)if(l!==i&&l!==j)for(const op of k.ops){const b=calc(a,hand[l],op,k);if(b)yield {picks:[i,j,l],ops:[o,op],result:b};}}}
function target(hand,k,r,chain=false){const all=new Map();for(const s of solutions(hand,k,chain)){const v=value(s.result);if(Math.abs(v)>100)continue;const key=fmt(s.result);if(!all.has(key))all.set(key,s);}
 // A two-step Infinity target always has a legal construction. Do not require high values.
 const list=[...all.values()];if(!list.length){const first=solutions(hand,k,chain).next().value;return first||null;}
 return list[randomInt(r,0,list.length-1)];
}
function solve(hand,k,t,chain=false){for(const s of solutions(hand,k,chain))if(equal(s.result,t))return s;return null;}
function weakness(k,r,ops,match){const n=value(r);switch(k.weak){
 case 'even':return integer(r)&&n%2===0;case 'multiple':return integer(r)&&n%3===0;case 'negative':return n<0;case 'fraction':return !integer(r);case 'prime':return prime(n);case 'power':return ops.some(o=>o==='^'||o==='√');case 'remainder':return ops.includes('mod');case 'geometry':return ops.some(o=>geometry.includes(o));case 'algebra':return ops.some(o=>algebra.includes(o));default:return match;}}
const weaknesses={even:'Even integer',multiple:'Multiple of 3',negative:'Negative result',fraction:'Non-integer fraction',prime:'Prime number',power:'Power or exact root',remainder:'Remainder operation',geometry:'Geometry formula',algebra:'Solve for x',resonance:'Exact resonance'};
function localDay(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function dailySchedule(day){const n=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);if(!Number.isFinite(n))return [0,1,2];const epoch=Math.floor(n/17),i=((n%17)+17)%17,arr=Array.from({length:DAILY_COUNT},(_,j)=>j),r=rng('numeria-daily-'+epoch);
 for(let j=arr.length-1;j>0;j--){const l=randomInt(r,0,j);[arr[j],arr[l]]=[arr[l],arr[j]];}return arr.slice(i*3,i*3+3);}
function config(mode,stage=1,topic=0,day=localDay(),slot=0,difficulty='normal'){
 const daily=dailySchedule(day)[clamp(slot,0,2)],region=mode==='practice'||mode==='sandbox'?clamp(topic,0,9):mode==='daily'?daily%10:mode==='bossrush'?clamp(stage-1,0,9):mode==='campaign'?clamp(Math.floor((stage-1)/10),0,9):Math.floor((stage-1)/5)%10;
 const k=kingdoms[region],boss=mode==='bossrush'||(mode==='campaign'&&stage%10===0)||(mode==='endless'||mode==='survival')&&stage%5===0||mode==='daily'&&daily%3===0;
 const factor=difficulty==='easy'?.78:difficulty==='hard'?1.2:1,training=mode==='practice'||mode==='sandbox';
 const pressure=mode==='campaign'?region*2+((stage-1)%10)*.9:mode==='daily'?region*2:mode==='bossrush'?region*1.7:Math.min(stage-1,50)*1.2;
 // Bounded damage growth keeps later kingdoms playable without gear grinding.
 const maxHP=training?1:Math.round((42+pressure*2+(boss?24:0))*factor);
 return {mode,stage,region,k,boss,training,maxHP,attack:Math.round((6+pressure*.34+(boss?2:0))*factor),chain:!!k.chain,day,daily,slot,name:training?'Practice familiar':boss?k.boss:k.enemy,tile:k.tile,weakness:weaknesses[k.weak]};
}
function intent(c,turn){if(c.training)return {kind:'none',amount:0,label:'No retaliation'};if(c.boss&&turn%5===4)return {kind:'heal',amount:Math.min(14,5+c.region),label:'Regenerate'};if(turn%4===2)return {kind:'heavy',amount:c.attack+6,label:'Heavy strike'};if(turn%4===3)return {kind:'guard',amount:5+c.region,label:'Raise armor'};return {kind:'attack',amount:c.attack,label:'Attack'};}
function effect({r,ops,match,spell,cls,streak=0,turn=0,critical=false,skills={},gear={},bless={},mastery={},region=0,weak=false}){
 const n=value(r),root=Math.sqrt(Math.abs(n)),x={damage:0,shield:0,heal:0,charge:1,cost:0,bonus:[]};
 if(spell==='strike'){x.damage=Math.min(32,5+Math.floor(3*root));if(prime(n)){x.damage+=5;x.bonus.push('Prime power');}}
 if(spell==='ward'){x.shield=Math.min(25,4+Math.floor(2.4*root));if(integer(r)&&n%2===0){x.shield+=5;x.bonus.push('Even symmetry');}}
 if(spell==='mend'){x.heal=Math.min(25,4+Math.floor(2.2*root));if(integer(r)&&n%3===0){x.heal+=5;x.bonus.push('Triple harmony');}}
 if(spell==='charge'){x.charge=2+Math.min(4,Math.floor(root/2));if(square(n)){x.charge+=2;x.bonus.push('Perfect square');}}
 if(spell==='siphon'){x.damage=6+Math.min(13,Math.floor(root*2));x.heal=5+Math.min(9,Math.floor(root));}
 if(spell==='nova'){x.damage=22+Math.min(22,Math.floor(root*3));x.cost=3;}
 if(x.damage)x.damage+=2*(skills.force||0)+(gear.staff||0)+3*(bless.force||0);
 if(x.shield)x.shield+=3*(skills.aegis||0)+(gear.armor||0)+3*(bless.aegis||0);
 if(x.heal)x.heal+=3*(skills.aegis||0)+3*(bless.vitality||0);
 x.charge+=(skills.insight||0)+(gear.charm||0)+(bless.insight||0);
 if(ops.some(o=>(mastery[o]||0)>=5)){if(x.damage)x.damage+=2;else if(x.shield)x.shield+=2;else if(x.heal)x.heal+=2;else x.charge++;x.bonus.push('Operator mastery');}
 if(match){x.damage+=9+Math.min(8,streak*2)+3*(bless.focus||0);x.charge+=2;x.bonus.push('Exact resonance');}
 if(weak&&(x.damage||match)){x.damage+=4+Math.floor(region/3);x.bonus.push('Weakness exposed');}
 if(cls==='arithmancer'&&match){x.damage+=5;x.bonus.push('Arithmetic focus');}
 if(cls==='geometer'){if(x.shield)x.shield+=7;if(ops.some(o=>geometry.includes(o)))x.damage+=4;}
 if(cls==='algebrist'&&(ops.some(o=>algebra.includes(o))||n<0||!integer(r)))x.damage+=5;
 if(cls==='probabilist'&&(critical||(turn+1)%4===0)){x.damage+=12;x.charge+=2;x.bonus.push('Fortune cycle');}
 return x;
}
function ultimate(cls,rank=0){const a={arithmancer:[36,8,0,false],geometer:[27,24,0,false],algebrist:[42,0,0,true],probabilist:[34,0,18,false]}[cls]||[36,8,0,false];return {damage:a[0]+rank*12,shield:a[1],heal:a[2],pierce:a[3]||rank===2};}
function explain(r,k,ops,match){const n=value(r),facts=[];if(integer(r)){facts.push(n+' is '+(n%2===0?'even':'odd')+'.');if(prime(n))facts.push('It is prime: its only positive divisors are 1 and itself.');if(n%3===0)facts.push('It is divisible by 3.');if(square(n))facts.push('It is a perfect square ('+Math.sqrt(n)+'²).');}else facts.push(fmt(r)+' is a simplified fraction; approximately '+Number(n.toFixed(4))+'.');
 if(ops.includes('mod'))facts.push('The remainder is nonnegative and smaller than the positive divisor.');if(ops.some(o=>algebra.includes(o)))facts.push('Undo the operation on x using its inverse.');if(ops.some(o=>geometry.includes(o)))facts.push('Use the formula for the selected shape.');if(match)facts.push('Your result equals the resonance target.');return facts.join(' ')+' '+k.lesson;}
return {LIMIT,HINTS,DAILY_COUNT,MAX_HP,MAX_SHIELD,MAX_ENERGY,kingdoms,classes,spells,opNames,clamp,rat,value,equal,fmt,integer,prime,square,calc,expression,evaluate,rng,rune,hand,solutions,target,solve,weakness,weaknesses,localDay,dailySchedule,config,intent,effect,ultimate,explain};
});
