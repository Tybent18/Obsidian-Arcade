/* Reproduce the compact solver-verified Paradox campaign and daily recipe bank. */
const fs=require('node:fs'),path=require('node:path');
const R=require('../games/paradox/rules.js'),C=require('../games/paradox/catalog.js');
const seen=new Set(C.original.map(r=>r.join(''))),campaign=[],daily=[];
function choose(seed,n,requirement=''){
 for(let nonce=0;nonce<10000;nonce++){
  const rows=R.candidate(seed,n,nonce);
  if(!R.validRows(rows)||seen.has(rows.join('')))continue;
  const l=R.parse(rows),solution=R.solve(l,R.start(l));
  if(!solution||solution.length<R.tierMin(n)||solution.length>35)continue;
  if(requirement&&!Array.from(requirement).every(c=>R.traceSolution(rows,solution).visited.has(c)))continue;
  seen.add(rows.join(''));return [nonce,solution.length];
 }
 throw Error('No solvable candidate for '+seed+' '+n);
}
for(let n=22;n<=1000;n++)campaign.push(choose('campaign-v3',n,{31:'KD',71:'C',121:'V'}[n]||''));
for(let id=0;id<51;id++){const n=22+(id*37)%979;daily.push([n,...choose('daily-v3:'+id,n)]);}
const output='/* Compact offline-verified recipes: nonce and optimal shifts. */\n(function(root){const data='+JSON.stringify({campaign,daily})+';if(typeof module==="object"&&module.exports)module.exports=data;else root.ParadoxCatalogData=data;})(globalThis);\n';
const file=path.join(__dirname,'../games/paradox/catalog-data.js');
if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==output)throw Error('Recipe bank is not reproducible');}
else fs.writeFileSync(file,output);
console.log('Verified '+seen.size+' distinct deterministic puzzle recipes.');
