import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
const base=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+read('content/v094.js')+'\n'+read('content/v095-review.js');
const load=extra=>JSON.parse(JSON.stringify(vm.runInNewContext(base+'\n'+extra+'\n;({modules,packetById})')));
const before=load(''),after=load(read('content/stage10a-review.js'));
assert(html.includes('<script src="content/v095-review.js"></script>\n<script src="content/stage10a-review.js"></script>'));
const ledger=JSON.parse(read('docs/review-stage10a.json'));
const rows=new Map(ledger.rows.map(r=>[r.id,r]));
assert.equal(rows.size,10);
const expected=['41','43','45','47','49','51','53','55','57','59'].map(i=>'crit-'+i);
assert.deepEqual([...rows.keys()],expected);
let total=0,changed=0;
const prompts=new Set();
for(const [j,m] of before.modules.entries()){
 const next=after.modules[j];assert.equal(m.id,next.id);assert.equal(m.items.length,next.items.length);
 for(const [i,q] of m.items.entries()){
  total++; const id=m.id+'-'+i,n=next.items[i],r=rows.get(id);
  assert(!prompts.has(n.prompt));prompts.add(n.prompt);
  assert.equal(new Set(n.options.map(v=>v.normalize('NFC').trim().toLowerCase())).size,n.options.length,id);
  if(n.type==='choice')assert.equal(n.options.filter(o=>o===n.answer).length,1,id);
  if(!r){assert.deepEqual(n,q,id);continue;}
  changed++;
  assert.deepEqual(r.before,q.options,id);assert.deepEqual(r.after,n.options,id);
  assert.deepEqual(n,{...q,options:r.after},id);assert.equal(n.options.length,q.options.length,id);
  assert.equal(q.answer,r.answer,id);assert.equal(q.caseId,r.caseId,id);
  assert.equal(q.prompt,r.prompt,id);assert(q.dataQuestion && r.note,id);
  assert.deepEqual(r.survey,before.packetById[q.caseId].survey,id);
  assert.equal(r.survey.values.reduce((a,b)=>a+b,0),r.survey.n,id);
 }
}
assert.equal(total,1500);assert.equal(changed,10);assert.deepEqual(after.packetById,before.packetById);
const values=id=>rows.get(id).survey.values;
assert.equal(values('crit-41')[0]/30*100,40);
assert.equal(values('crit-43')[0]-values('crit-43')[1],2);
assert.equal(30-values('crit-45')[0],22);
assert.deepEqual([values('crit-47')[0],values('crit-47')[2]],[6,19]);
assert.equal(values('crit-49')[0],values('crit-49')[2]);
assert.equal(values('crit-51')[0]+values('crit-51')[2],15);
assert(values('crit-53')[0]<30/2 && values('crit-53')[0]===Math.max(...values('crit-53')));
assert.equal(values('crit-55')[0],13);
assert.deepEqual([values('crit-57')[0],values('crit-57')[2]],[5,9]);
assert.equal(values('crit-59')[0],12);
console.log('10A: 1500 active activities, 10 targeted distractor revisions; all keys, prompts, explanations, levels and folders unchanged.');
