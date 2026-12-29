/* Paradox — pure deterministic gravity rules. Solver and gameplay share these transitions. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ParadoxRules=api;})(globalThis,function(){
'use strict';
const dirs=[[0,-1],[-1,0],[0,1],[1,0]],arrows=['↑','←','↓','→'],words=['UP','LEFT','DOWN','RIGHT'],directional={u:0,l:1,d:2,r:3};
const parse=rows=>{
 const w=rows[0].length,a=rows.join(''),sh=[],crumb=[];
 for(let i=0;i<a.length;i++){if(a[i]==='*')sh.push(i);if(a[i]==='C')crumb.push(i);}
 return {w,h:rows.length,a,sh,crumb,start:a.indexOf('P'),all:(1<<sh.length)-1,A:a.indexOf('A'),B:a.indexOf('B')};
};
const start=l=>({i:l.start,m:0,g:0,k:0,b:0});
const key=s=>[s.i,s.m,s.g,s.k||0,s.b||0].join(',');
function slide(l,s,d,trace=false,ability={}){
 let {i,m,g}=s,k=s.k||0,b=s.b||0;const seen=new Set(),path=[];let steps=0,wardUsed=false;
 const finish=result=>({i,m,g,k,b,d,result,path,steps,wardUsed});
 const add=()=>{if(trace)path.push({i,m,g,k,b,d});};
 while(true){
  const sig=key({i,m,g,k,b})+','+d;if(seen.has(sig))return finish('loop');seen.add(sig);
  const [dx,dy]=dirs[d],x=i%l.w+dx,y=Math.floor(i/l.w)+dy;
  if(x<0||y<0||x>=l.w||y>=l.h)return finish('stop');
  const j=y*l.w+x,c=l.a[j],crumb=c==='C'?1<<l.crumb.indexOf(j):0;
  if(c==='#'||(c==='G'&&!g)||(c==='T'&&g)||(c==='D'&&!k)||(crumb&&(b&crumb))||(Object.hasOwn(directional,c)&&directional[c]!==d))return finish('stop');
  i=j;steps++;if(c==='*')m|=1<<l.sh.indexOf(i);if(c==='S')g=1-g;if(c==='K')k=1;if(crumb)b|=crumb;
  if(c==='V')d=(d+3)%4;add();
  if(c==='X'){if(ability.ward){wardUsed=true;return finish('stop');}return finish('dead');}
  if(c==='O')return finish('stop');
  if(c==='A'||c==='B'){const paired=c==='A'?l.B:l.A;if(paired<0)return finish('loop');i=paired;add();}
  if(c==='E'&&m===l.all)return finish('win');
  if(ability.anchor)return finish('stop');
 }
}
function solve(l,s){
 const q=[{s,path:[]}],seen=new Set([key(s)]);
 for(let n=0;n<q.length;n++){const node=q[n];for(let d=0;d<4;d++){const t=slide(l,node.s,d),path=node.path.concat(d);if(t.result==='win')return path;if(t.result!=='stop'||!t.steps||seen.has(key(t)))continue;seen.add(key(t));q.push({s:t,path});}}
 return null;
}
// Account for an already-armed power on the first shift, then require a normal route.
function assistedHint(l,s,armed={}){
 if(!armed.anchor&&!armed.ward)return solve(l,s);
 let best=null;
 for(let d=0;d<4;d++){const t=slide(l,s,d,false,armed);if(!t.steps)continue;if(t.result==='win')return [d];if(t.result!=='stop')continue;const rest=solve(l,t);if(rest&&(!best||rest.length+1<best.length))best=[d,...rest];}
 return best;
}
function seeded(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function candidate(seed,n,nonce){
 const random=seeded(seed+':'+n+':'+nonce),w=n>=501?11:n>=241?10:9,h=w;
 const density=n>=241?.20:.18,grid=Array.from({length:w*h},(_,i)=>i%w===0||i%w===w-1||i<w||i>=w*(h-1)?'#':random()<density?'#':'.');
 const open=grid.map((c,i)=>c==='.'?i:-1).filter(i=>i>=0);
 function place(c){if(!open.length)return false;const p=Math.floor(random()*open.length);grid[open[p]]=c;open.splice(p,1);return true;}
 const props=['P','E',...Array(n>=601?5:n>=241?4:3).fill('*'),'X','X','O','u','r'];
 if(n>=31)props.push('K','D');if(n>=71)props.push('C','C');if(n>=121)props.push('V');
 if(n>=181)props.push('S','G','T');if(n>=301)props.push('A','B');if(n>=701)props.push('d','l','V');
 if(n>=851)props.push('X','O','C');
 if(!props.every(place))return null;
 return Array.from({length:h},(_,y)=>grid.slice(y*w,(y+1)*w).join(''));
}
function tierMin(n){return 5+Math.floor(n/170);}
function validRows(rows){
 if(!rows||!rows.length||!rows.every(r=>r.length===rows[0].length))return false;
 const a=rows.join(''),count=c=>[...a].filter(x=>x===c).length;
 return rows[0].split('').every(c=>c==='#')&&rows.at(-1).split('').every(c=>c==='#')&&rows.every(r=>r[0]==='#'&&r.at(-1)==='#')&&count('P')===1&&count('E')===1&&count('*')<=10&&count('C')<=5&&count('A')===count('B')&&count('A')<=1&&(!count('D')||count('K')===1);
}
function traceSolution(rows,path){const l=parse(rows);let s=start(l),visited=new Set();for(const d of path){s=slide(l,s,d,true);for(const p of s.path)visited.add(l.a[p.i]);}return {state:s,visited};}
return Object.freeze({dirs,arrows,words,directional,parse,start,slide,solve,assistedHint,seeded,candidate,tierMin,validRows,traceSolution});
});
