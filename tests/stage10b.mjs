import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
const base=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+['v094','v095-review','stage10a-review'].map(p=>read('content/'+p+'.js')).join('\n');
const load=extra=>JSON.parse(JSON.stringify(vm.runInNewContext(base+'\n'+extra+'\n;({modules,packetById})')));
const before=load(''),after=load(read('content/stage10b-review.js'));
assert(html.includes('<script src="content/stage10a-review.js"></script>\n<script src="content/stage10b-review.js"></script>'));
const ledger=JSON.parse(read('docs/review-stage10b.json'));
const revisions=new Map(ledger.revisions.map(r=>[r.id,r]));
assert.equal(revisions.size,12);
const flatten=bank=>bank.modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,station:m.id,q})));
const initial=flatten(before),active=flatten(after);
assert.equal(initial.length,1500);assert.equal(active.length,1500);
assert.deepEqual(before.packetById,after.packetById);
let changed=0,choice=0;
const prompts=new Set();
for(const [i,{id,q}] of initial.entries()){
 const n=active[i];assert.equal(n.id,id);
 assert(!prompts.has(n.q.prompt));prompts.add(n.q.prompt);
 assert.equal(new Set(n.q.options.map(v=>v.normalize('NFC').trim().toLowerCase())).size,n.q.options.length,id);
 if(n.q.type==='choice'){choice++;assert.equal(n.q.options.filter(o=>o===n.q.answer).length,1,id);}
 const r=revisions.get(id);
 if(!r){assert.deepEqual(n.q,q,id);continue;}
 changed++;assert.notDeepEqual(r.before,r.after,id);
 assert.equal(r.prompt,q.prompt,id);assert.equal(r.answer,q.answer,id);
 assert.deepEqual(r.before,q.options,id);assert.deepEqual(r.after,n.q.options,id);
 assert.deepEqual(n.q,{...q,options:r.after},id);assert.equal(n.q.options.length,q.options.length,id);
 assert(r.note.trim(),id);
}
assert.equal(changed,12);assert.equal(choice,1448);
// Reproduce the similarity inventory. Token normalization follows the Greek casefold in the review.
const stem=q=>(q.caseId?q.prompt.split(' — ').slice(1).join(' — ')||q.prompt:q.prompt).toLowerCase().replaceAll('ς','σ').replace(/[^\p{L}\p{N}_]+/gu,' ').trim();
const groups=new Map();
for(const {id,q} of initial){const k=stem(q);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id);}
assert.deepEqual([...groups.values()].filter(g=>g.length>1),ledger.exact_groups.map(g=>g.ids));
const tokens=initial.map(({q})=>new Set(stem(q).split(' '))),pairs=[];
for(let i=0;i<tokens.length;i++){
 const x=tokens[i];if(x.size<8)continue;
 for(let j=0;j<i;j++){
  const y=tokens[j];if(y.size<8||Math.min(x.size,y.size)/Math.max(x.size,y.size)<.8||initial[i].station!==initial[j].station)continue;
  const intersection=[...x].filter(t=>y.has(t)).length,score=intersection/(x.size+y.size-intersection);
  if(score>=.8&&score<1)pairs.push({ids:[initial[j].id,initial[i].id],jaccard:Number(score.toFixed(6))});
 }
}
assert.deepEqual(pairs,ledger.near_pairs.map(({ids,jaccard})=>({ids,jaccard})));
assert.equal(pairs.length,28);
const markers=new Set('πάντα ποτέ μόνο αποκλειστικά όλοι όλες κάθε κανείς κανένας καμία οπωσδήποτε αναγκαστικά αυτόματα αρκεί αρκούν πλήρως απολύτως'.split(' '));
const hasMarker=s=>s.toLowerCase().split(/[^\p{L}\p{N}_]+/u).some(t=>markers.has(t));
const flags=bank=>bank.filter(({q})=>q.type==='choice'&&!hasMarker(q.answer)&&q.options.filter(x=>x!==q.answer).every(hasMarker)).map(r=>r.id);
assert.deepEqual(flags(initial),ledger.method.absolute_marker_flags_before);
assert.deepEqual(flags(active),ledger.method.absolute_marker_flags_after);
assert.equal(flags(initial).length,6);assert.equal(flags(active).length,0);
console.log('10B: 1500 active activities; 10 exact template groups, 28 near pairs; 6 heuristic flags resolved; 12 distractor sets revised, all other fields unchanged.');
