import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const files=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(x=>x[1]);
const end=files.indexOf('content/stage11c-review.js');assert(end>=0);const stageFiles=files.slice(0,end+1);
assert.equal(scripts.length,2);
for(const s of scripts)new Function(s);
const load=paths=>runInNewContext([scripts[0],...paths.map(read),';({modules,packetById})'].join('\n'));
const old=load(stageFiles.slice(0,-1)),now=load(stageFiles);
const flatten=x=>x.modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,...q,source:q.source||m.source})));
const prev=flatten(old),curr=flatten(now),registry=JSON.parse(read('docs/review-stage11c.json')),ledger=registry.entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries);
assert.equal(curr.length,1500);assert.equal(prev.length,1500);
assert.equal(Object.keys(now.packetById).length,57);assert.equal(JSON.stringify(old.packetById),JSON.stringify(now.packetById));
assert.equal(now.modules.length,14);assert.equal(ledger.length,530);
const seen=new Set(),confirmed=new Set(),contentChanges=[],surveyChecks=[];
for(let i=0;i<curr.length;i++){
 const a=prev[i],b=curr[i];assert.equal(a.id,b.id);assert.equal(a.level,b.level);assert.equal(a.type,b.type);assert.equal(a.options.length,b.options.length);
 assert(b.prompt.trim()&&b.why.trim()&&b.source.trim());assert(!seen.has(b.prompt.trim()),b.id);seen.add(b.prompt.trim());
 assert.equal(new Set(b.options).size,b.options.length,b.id);
 if(b.type==='choice'){
   assert.equal(b.options.filter(x=>x===b.answer).length,1,b.id);
   assert.equal(a.options.indexOf(a.answer),b.options.indexOf(b.answer),b.id);
 }else {assert.equal(JSON.stringify([...b.options].sort()),JSON.stringify([...b.answer].sort()),b.id);assert.equal(JSON.stringify(a.answer.map(v=>a.options.indexOf(v))),JSON.stringify(b.answer.map(v=>b.options.indexOf(v))),b.id);}
 if(i<400||i>=930){assert.equal(JSON.stringify(a),JSON.stringify(b),b.id);continue;}
 const r=ledger[i-400];assert.equal(r.id,b.id);assert.equal(r.number,i+1);assert(r.reason.trim()&&r.source_urls.length);
 const fields=['prompt','options','answer','why','source'];
 for(const k of fields){assert.equal(JSON.stringify(a[k]),JSON.stringify(r.before[k]),b.id);assert.equal(JSON.stringify(b[k]),JSON.stringify(r.after[k]),b.id);}
 assert.notEqual(a.source,b.source,b.id);confirmed.add(b.id);
 if(fields.slice(0,4).some(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))){contentChanges.push(b.id);assert.equal(r.status,'content_and_source');}else assert.equal(r.status,'source_only');
 assert.equal(JSON.stringify({...a,prompt:b.prompt,options:b.options,answer:b.answer,why:b.why,source:b.source}),JSON.stringify(b),b.id);
 if(b.dataQuestion){
   const s=now.packetById[b.caseId].survey,n=s.values.reduce((a,b)=>a+b,0),max=Math.max(...s.values);
   assert.equal(n,s.n);assert.equal(n,30);assert.equal(r.survey_check.max,max);assert.equal(r.survey_check.absolute_majority,max>n/2);
   const winners=s.labels.filter((l,k)=>s.values[k]===max);
   assert.equal(JSON.stringify(winners),JSON.stringify(r.survey_check.winners));
   for(const w of winners)assert(b.answer.includes('«'+w+'»'),b.id);
   assert(b.answer.includes(String(max))&&b.answer.includes('υποθετική'),b.id);
   surveyChecks.push(b.id);
 }
}
assert.equal(files.at(-1),'content/stage11c-review.js');assert.equal(confirmed.size,530);assert.equal(contentChanges.length,registry.statuses.content_and_source);assert.equal(surveyChecks.length,0);
assert.equal(registry.cumulative_reviewed,930);assert.equal(registry.remaining,570);
const standalone=read('dist/Logopoli_v1.0.1.html');assert(!standalone.includes('<script src="content/'));
const inline=[...standalone.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const packed=runInNewContext([...inline.slice(0,-1),';({modules,packetById})'].join('\n'));
assert.equal(JSON.stringify(packed),JSON.stringify(load(files)));
console.log(JSON.stringify({exercises:curr.length,stations:now.modules.length,folders:Object.keys(now.packetById).length,reviewed:confirmed.size,contentChanges:contentChanges.length,untouched:970,surveyChecks:surveyChecks.length,cumulative:930,remaining:570,standaloneMatches:true},null,2));
