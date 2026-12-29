import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
const base=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+['v094','v095-review','stage10a-review','stage10b-review','stage10c-review'].map(p=>read('content/'+p+'.js')).join('\n');
const grading=html.match(/function isCorrect\(q\)\{[^\n]+\}/)[0];
const {modules,grade}=vm.runInNewContext(base+'\nlet selection=null,ordered=[];'+grading+'\n;({modules,grade:(q,value)=>{selection=value;ordered=Array.isArray(value)?value:[];return isCorrect(q);}})');
const ledger=JSON.parse(read('docs/review-stage10d.json'));
const rows=modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,q})));
let choice=0,order=0,rejected=0,accepted=0;
assert.equal(rows.length,1500);
assert.equal(new Set(rows.map(({q})=>q.why)).size,1500);
for(const {id,q} of rows){
 assert(q.why.trim(),id);
 assert(grade(q,q.answer),id);accepted++;
 if(q.type==='choice'){
  choice++;assert(!grade(q,null),id);rejected++;
  for(const v of q.options.filter(v=>v!==q.answer)){assert(!grade(q,v),id);rejected++;}
 }else{
  order++;assert(!grade(q,[]),id);rejected++;
  assert(!grade(q,q.answer.slice(0,-1)),id);rejected++;
  for(let i=0;i<q.answer.length-1;i++){const a=[...q.answer];[a[i],a[i+1]]=[a[i+1],a[i]];assert(!grade(q,a),id);rejected++;}
 }
}
const matrix=modules.map(m=>({id:m.id,levels:[1,2,3].map(l=>m.items.filter(q=>q.level===l).length)}));
assert.deepEqual(JSON.parse(JSON.stringify(matrix)),ledger.levels);
assert.equal(choice,1448);assert.equal(order,52);
assert.equal(ledger.samples.length,36);
for(const {id,level,note} of ledger.samples){const row=rows.find(x=>x.id===id);assert(row,id);assert.equal(row.q.level,level,id);assert(note.trim(),id);}
assert.deepEqual(ledger.samples.map(s=>s.id),Array.from(modules.flatMap(m=>[1,2,3].map(l=>m.items.findIndex(q=>q.level===l)).filter(i=>i>=0).map(i=>m.id+'-'+i))));
const counts={activities:rows.length,choice,order,accepted,rejected,uniqueFeedback:1500,emptyAdvancedStations:matrix.filter(m=>m.levels[2]===0).map(m=>m.id)};
console.log(JSON.stringify(counts,null,2));
