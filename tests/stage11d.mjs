import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const files=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(x=>x[1]);
assert.equal(files.at(-1),'content/stage11d-review.js');
const load=paths=>JSON.parse(JSON.stringify(runInNewContext([scripts[0],...paths.map(read),';({modules,packetById})'].join('\n'))));
const pre=load(files.slice(0,-4)),old=load(files.slice(0,-1)),now=load(files);
const flatten=x=>x.modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,...q,source:q.source||m.source})));
const prev=flatten(old),curr=flatten(now),base=flatten(pre);
const registry=JSON.parse(read('docs/review-stage11d.json'));
const ledger=registry.entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries);
const all=['a','b','c','d'].flatMap(s=>{const r=JSON.parse(read('docs/review-stage11'+s+'.json'));return r.entries??r.entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries)});
assert.equal(all.length,1500);assert.equal(new Set(all.map(r=>r.id)).size,1500);
assert.deepEqual(all.map(r=>r.id),curr.map(q=>q.id));assert.equal(ledger.length,570);assert.equal(curr.length,1500);
assert.deepEqual(old.packetById,now.packetById);assert.deepEqual(pre.packetById,now.packetById);
assert.equal(now.modules.length,14);assert.equal(Object.keys(now.packetById).length,57);
let checked=0,changed=0,surveys=0,totalChanged=0;const prompts=new Set();
for(let i=0;i<curr.length;i++){
 const a=prev[i],b=curr[i],original=base[i],r=all[i];
 assert.equal(a.id,b.id);assert.equal(original.id,b.id);assert.equal(r.number,i+1);
 assert(b.prompt.trim()&&b.why.trim()&&b.source.trim());assert(!prompts.has(b.prompt.trim()),b.id);prompts.add(b.prompt.trim());
 assert.equal(new Set(b.options).size,b.options.length,b.id);
 assert.equal(original.level,b.level);assert.equal(original.type,b.type);assert.equal(original.options.length,b.options.length);
 if(b.type==='choice'){
   assert.equal(b.options.filter(x=>x===b.answer).length,1,b.id);
   assert.equal(original.options.indexOf(original.answer),b.options.indexOf(b.answer),b.id);
 }else{
   assert.deepEqual([...b.options].sort(),[...b.answer].sort(),b.id);
   assert.deepEqual(original.answer.map(v=>original.options.indexOf(v)),b.answer.map(v=>b.options.indexOf(v)),b.id);
 }
 for(const k of ['prompt','options','answer','why','source'])assert.deepEqual(b[k],r.after[k],b.id+':'+k);
 if(['prompt','options','answer','why'].some(k=>JSON.stringify(original[k])!==JSON.stringify(b[k])))totalChanged++;
 if(i<930){assert.deepEqual(a,b);continue;}
 assert.equal(r.id,b.id);assert(r.reason.trim()&&r.source_urls.length);
 const fields=['prompt','options','answer','why','source'];
 for(const k of fields)assert.deepEqual(a[k],r.before[k],b.id);
 assert.deepEqual({...a,prompt:b.prompt,options:b.options,answer:b.answer,why:b.why,source:b.source},b);
 const change=fields.slice(0,4).some(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
 assert.equal(r.status,change?'content_and_source':'source_only');if(change)changed++;
 if(b.dataQuestion){
   const s=now.packetById[b.caseId].survey,v=s.values,n=s.n;
   assert.equal(v.reduce((a,b)=>a+b,0),n);assert.equal(n,30);
   assert.deepEqual(r.survey_check.labels,s.labels);assert.deepEqual(r.survey_check.values,v);assert.equal(r.survey_check.n,n);
   const [kind,k,...rest]=r.survey_check.operation;
   if(kind==='difference'){
    assert.equal(Math.abs(v[k]-v[rest[0]]),rest[1]);
    if(b.id.startsWith('read-')){const winner=s.labels[v[k]>v[rest[0]]?k:rest[0]];assert(b.answer.includes(winner));assert(b.answer.includes(rest[1]===1?'μία':String(rest[1])));}
   }else if(kind==='percent')assert.equal(v[k]*100/n,rest[0]);
   else if(kind==='complement')assert.equal(n-v[k],rest[0]);
   else if(kind==='pair')assert.deepEqual([v[k],v[rest[0]]],rest.slice(1));
   else if(kind==='tie')assert.equal(v[k],v[rest[0]]),assert.equal(v[k],rest[1]),assert.equal(v[k],Math.max(...v));
   else if(kind==='sum')assert.equal(v[k]+v[rest[0]],rest[1]);
   else if(kind==='majority')assert.equal(v[k]>n/2,rest[0]);
   else if(kind==='count')assert.equal(v[k],rest[0]);else throw Error(kind);
   surveys++;
 }
 checked++;
}
assert.equal(checked,570);assert.equal(changed,registry.statuses.content_and_source);assert.equal(surveys,20);
assert.equal(totalChanged,179);assert.equal(registry.remaining,0);assert.equal(registry.cumulative_reviewed,1500);
const standalone=read('dist/Logopoli_v1.0.2.html');assert(!standalone.includes('<script src="content/'));
const inline=[...standalone.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const packed=JSON.parse(JSON.stringify(runInNewContext([...inline.slice(0,-1),';({modules,packetById})'].join('\n'))));
assert.deepEqual(packed,now);
console.log(JSON.stringify({exercises:1500,stations:14,folders:57,reviewed:checked,contentChanges:changed,cumulative:1500,totalContentChanges:totalChanged,remaining:0,surveyChecks:surveys,standaloneMatches:true},null,2));
