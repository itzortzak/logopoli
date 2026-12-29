import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
const base=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+['v094','v095-review','stage10a-review','stage10b-review'].map(p=>read('content/'+p+'.js')).join('\n');
const load=extra=>JSON.parse(JSON.stringify(vm.runInNewContext(base+'\n'+extra+'\n;({modules,packetById})')));
const before=load(''),after=load(read('content/stage10c-review.js'));
assert(html.includes('<script src="content/stage10b-review.js"></script>\n<script src="content/stage10c-review.js"></script>'));
const ledger=JSON.parse(read('docs/review-stage10c.json'));
const revisions=new Map(ledger.revisions.map(r=>[r.id,r]));
assert.equal(revisions.size,19);
const flatten=bank=>bank.modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,station:m.id,q})));
const initial=flatten(before),active=flatten(after);
assert.equal(initial.length,1500);assert.equal(active.length,1500);
assert.deepEqual(before.packetById,after.packetById);
assert.deepEqual(before.modules.map(({items,...m})=>m),after.modules.map(({items,...m})=>m));
const norm=s=>s.normalize('NFC').trim().toLowerCase().replaceAll('ς','σ');
const prompts=new Set(),answerChanges=[],counts={};let changed=0,choice=0;
for(const [i,{id,q,station}] of initial.entries()){
 const n=active[i];assert.equal(n.id,id);
 counts[station]=(counts[station]||0)+1;
 const p=norm(n.q.prompt);assert(!prompts.has(p),id);prompts.add(p);
 assert.equal(new Set(n.q.options.map(norm)).size,n.q.options.length,id);
 if(n.q.type==='choice'){choice++;assert.equal(n.q.options.filter(o=>o===n.q.answer).length,1,id);}
 const r=revisions.get(id);
 if(!r){assert.deepEqual(n.q,q,id);continue;}
 changed++;assert.notDeepEqual(r.before,r.after,id);
 for(const [k,v] of Object.entries(r.before))assert.deepEqual(q[k],v,id+' '+k);
 assert.deepEqual(n.q,{...q,...r.after},id);
 assert.equal(n.q.options.length,q.options.length,id);
 assert(r.note.trim(),id);assert(r.source_ids.length,id);
 for(const s of r.source_ids)assert(ledger.sources[s],s);
 if(JSON.stringify(n.q.answer)!==JSON.stringify(q.answer)){
  answerChanges.push(id);assert.equal(q.options.indexOf(q.answer),n.q.options.indexOf(n.q.answer),id);
  assert.deepEqual(q.options.map(v=>v===q.answer?n.q.answer:v),n.q.options);
 }
}
assert.equal(changed,19);assert.equal(choice,1448);assert.deepEqual(answerChanges,['coh-94']);
assert.deepEqual(counts,ledger.station_counts);
assert.equal(ledger.term_inventory.length,17);
const hits=(items,term)=>items.filter(({q})=>norm([q.prompt,q.why,...q.options].join(' ')).includes(norm(term))).map(r=>r.id);
for(const t of ledger.term_inventory){assert.deepEqual(hits(initial,t.term),t.before,t.term);assert.deepEqual(hits(active,t.term),t.after,t.term);}
assert.equal(ledger.samples.length,23);
assert.equal(new Set(ledger.samples.map(s=>s.id.split('-')[0])).size,14);
for(const s of ledger.samples){assert(initial.some(r=>r.id===s.id),s.id);for(const id of s.source_ids)assert(ledger.sources[id],id);}
for(const src of Object.values(ledger.sources)){assert(new URL(src.url).protocol==='https:');assert(src.section&&src.basis);}
console.log('10C: 1500 screened; 17 targeted terms, 23 samples in 14 stations, 19 revisions; 1 orthographic correction to answer key; 1500 unique prompts.');
