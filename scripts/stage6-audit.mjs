import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const data=[...read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+read('content/v094.js')+'\n'+read('content/v095-review.js');
const {modules,review095,packetById}=runInNewContext(data+'\n;({modules,review095,packetById})');
const rows=modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,station:m.id,q,source:q.source||m.source})));
const norm=t=>t.normalize('NFC').toLowerCase().trim();
const template=t=>norm(t).replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();
const prompts=new Set(),feedback=new Set(),groups=new Map(),output=[];
const failures=[],flags={};
for(const {id,station,q,source} of rows){
 const issues=[];
 if(!q.prompt?.trim()||!q.why?.trim()||!source?.trim())failures.push({id,reason:'missing prompt, feedback or source'});
 if(prompts.has(norm(q.prompt)))failures.push({id,reason:'duplicate normalized prompt'});prompts.add(norm(q.prompt));
 if(feedback.has(norm(q.why)))failures.push({id,reason:'duplicate normalized feedback'});feedback.add(norm(q.why));
 if(![1,2,3].includes(q.level))failures.push({id,reason:'invalid level'});
 if(new Set(q.options.map(norm)).size!==q.options.length)failures.push({id,reason:'duplicate normalized option'});
 if(q.caseId&&!packetById[q.caseId])failures.push({id,reason:'missing linked folder'});
 if(q.type==='choice'){
   if(q.options.filter(x=>x===q.answer).length!==1)failures.push({id,reason:'choice key mismatch'});
   if(q.options.length===2)issues.push('binary_comparison');
   const avg=q.options.filter(x=>x!==q.answer).reduce((s,x)=>s+x.length,0)/(q.options.length-1);
   if(q.answer.length>35&&q.answer.length>2*avg)issues.push('answer_length_cue');
 }else if(q.type==='order'){
   if(JSON.stringify([...q.options].sort())!==JSON.stringify([...q.answer].sort()))failures.push({id,reason:'order key mismatch'});
 }else failures.push({id,reason:'invalid activity type'});
 const key=template(q.caseId?q.prompt.split(' — ').slice(1).join(' — '):q.prompt);
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(id);
 if(q.dataQuestion)issues.push('numeric_evidence');
 if(!q.context&&!q.caseId&&!q.packet)issues.push('no_separate_context');
 output.push({id,station,level:q.level,type:q.type,folder:q.caseId||null,flags:issues,stage6Change:review095.reasons[id]?.some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6:'))||false,independentReview:'pending'});
}
const repeated=[...groups].filter(([,ids])=>ids.length>1).map(([pattern,ids])=>({pattern,ids,count:ids.length})).sort((a,b)=>b.count-a.count);
const repeatedIds=new Set(repeated.flatMap(g=>g.ids));
for(const r of output){if(repeatedIds.has(r.id))r.flags.push('repeated_prompt_template');for(const f of r.flags)flags[f]=(flags[f]||0)+1;}
const levels=Object.fromEntries([1,2,3].map(l=>[l,rows.filter(r=>r.q.level===l).length]));
const stationSummary=modules.map(m=>({id:m.id,count:m.items.length,levels:[1,2,3].map(l=>m.items.filter(q=>q.level===l).length),order:m.items.filter(q=>q.type==='order').length}));
assert.equal(rows.length,1500);assert.equal(new Set(rows.map(r=>r.id)).size,1500);assert.equal(failures.length,0,JSON.stringify(failures));assert.equal(flags.answer_length_cue||0,0);
const stage6Ids=['crit-41','crit-43','crit-44','crit-45','crit-47','crit-49','crit-51','crit-53','crit-55','crit-57','crit-59'];
for(const id of stage6Ids)assert(output.some(r=>r.id===id&&r.stage6Change),id);
const byId=new Map(rows.map(r=>[r.id,r.q]));
const s=id=>packetById[byId.get(id).caseId].survey;
const v=(id,label)=>{const a=s(id);const i=a.labels.indexOf(label);assert(i>=0,id);return a.values[i];};
const key=id=>byId.get(id).answer;
const tests=[
 ['crit-41',()=>100*v('crit-41','Ήσυχη γωνιά')/s('crit-41').n===40&&key('crit-41').includes('40%')],
 ['crit-43',()=>v('crit-43','Επίσημη εισαγωγή')-v('crit-43','Οικεία εισαγωγή')===2&&key('crit-43').includes('δύο περισσότερα')],
 ['crit-45',()=>s('crit-45').n-v('crit-45','Αυτούσια απομαγνητοφώνηση')===22&&key('crit-45').endsWith('22.')],
 ['crit-47',()=>v('crit-47','Παράλληλη παρουσίαση')===19&&key('crit-47').endsWith('19.')],
 ['crit-49',()=>v('crit-49','Επιτραπέζια παιχνίδια')===v('crit-49','Εναλλαγή')&&v('crit-49','Εναλλαγή')===Math.max(...s('crit-49').values)&&key('crit-49').includes('ισοβάθμησαν με την εναλλαγή')],
 ['crit-51',()=>v('crit-51','Ένα είδος')+v('crit-51','Θεματικό αφιέρωμα')===15&&key('crit-51').endsWith('15 επιλογές.')],
 ['crit-53',()=>v('crit-53','Αθλητές')<s('crit-53').n/2&&key('crit-53').includes('δεν υπερβαίνουν το ήμισυ')],
 ['crit-55',()=>s('crit-55').question.includes('επιλογή διαδρομής')&&key('crit-55').includes('χωριστά στοιχεία για την ασφάλεια')],
 ['crit-57',()=>v('crit-57','Και τα δύο')===9&&key('crit-57').endsWith('9.')],
 ['crit-59',()=>s('crit-59').question.includes('πραγματοποιούσατε πρώτη')&&key('crit-59').includes('προτίμηση, όχι επίδοση')]
];
for(const [id,test] of tests)assert(test(),id);
const review6g1=JSON.parse(read('docs/review-stage6g1.json')).rows;
assert.equal(review6g1.length,40);
assert.equal(new Set(review6g1.map(r=>r.id)).size,40);
assert.equal(review6g1.filter(r=>r.status==='revised').length,20);
for(const entry of review6g1){
 assert(byId.has(entry.id)&&entry.reason.trim(),entry.id);
 assert(['revised','retained_preliminary'].includes(entry.status),entry.id);
 if(entry.status==='revised')assert(review095.reasons[entry.id]?.some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6: 6Γ1:')),entry.id);
}
const review6g1ById=new Map(review6g1.map(r=>[r.id,r.status]));
for(const row of output)row.review6g1=review6g1ById.get(row.id)||null;
const review6g2=JSON.parse(read('docs/review-stage6g2.json')).rows;
assert.equal(review6g2.length,80);
assert.equal(new Set(review6g2.map(r=>r.id)).size,80);
assert.equal(review6g2.filter(r=>r.status==='revised').length,35);
for(const group of ['theme','order','read','sum'])assert.equal(review6g2.filter(r=>r.group===group).length,20);
assert.equal(review6g2.filter(r=>r.group==='order'&&r.status==='revised').length,20);
for(const entry of review6g2){
 assert(byId.has(entry.id)&&entry.reason.trim(),entry.id);
 assert(['revised','retained_preliminary'].includes(entry.status),entry.id);
 assert(!review6g1ById.has(entry.id),entry.id);
 if(entry.status==='revised')assert(review095.reasons[entry.id]?.some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6: 6Γ2:')),entry.id);
 if(entry.group==='order'){const q=byId.get(entry.id);assert(q.type==='order'&&q.answer.length===4,entry.id);}
}
const review6g2ById=new Map(review6g2.map(r=>[r.id,r.status]));
for(const row of output)row.review6g2=review6g2ById.get(row.id)||null;
const review6g3=JSON.parse(read('docs/review-stage6g3.json')).rows;
assert.equal(review6g3.length,63);
assert.equal(new Set(review6g3.map(r=>r.id)).size,63);
assert.equal(review6g3.filter(r=>r.status==='revised').length,31);
for(const [group,count] of Object.entries({com:18,caption:15,desc:17,nar:13}))assert.equal(review6g3.filter(r=>r.group===group).length,count);
for(const entry of review6g3){
 assert(byId.has(entry.id)&&entry.reason.trim(),entry.id);
 assert(['revised','retained_preliminary'].includes(entry.status),entry.id);
 assert(!review6g1ById.has(entry.id)&&!review6g2ById.has(entry.id),entry.id);
 if(entry.status==='revised')assert(review095.reasons[entry.id]?.some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6: 6Γ3:')),entry.id);
 const q=byId.get(entry.id);
 if(entry.group==='caption'){
  const survey=packetById[q.caseId].survey,max=Math.max(...survey.values),winners=survey.labels.filter((_,i)=>survey.values[i]===max);
  assert(q.dataQuestion&&q.answer.includes('υποθετική')&&q.answer.includes(survey.n+' ατόμων'),entry.id);
  assert.equal(JSON.stringify([...q.answer.matchAll(/«([^»]+)»/g)].map(m=>m[1])),JSON.stringify(winners),entry.id);
  assert(q.answer.includes(winners.length>1?'('+max+' απαντήσεις η καθεμία)':'('+max+')'),entry.id);
 }
 if(entry.group==='nar')assert(q.type==='order'&&q.answer.length===3,entry.id);
}
const review6g3ById=new Map(review6g3.map(r=>[r.id,r.status]));
for(const row of output)row.review6g3=review6g3ById.get(row.id)||null;
const review6g4=JSON.parse(read('docs/review-stage6g4.json')).rows;
assert.equal(review6g4.length,75);
assert.equal(new Set(review6g4.map(r=>r.id)).size,75);
assert.equal(review6g4.filter(r=>r.status==='revised').length,32);
for(const [group,count] of Object.entries({var:10,par:10,coh:35,sum:18,the:2}))assert.equal(review6g4.filter(r=>r.group===group).length,count);
for(const entry of review6g4){
 assert(byId.has(entry.id)&&entry.reason.trim(),entry.id);
 assert(['revised','retained_preliminary'].includes(entry.status),entry.id);
 assert(!review6g1ById.has(entry.id)&&!review6g2ById.has(entry.id)&&!review6g3ById.has(entry.id),entry.id);
 if(entry.status==='revised')assert(review095.reasons[entry.id]?.some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6: 6Γ4:')),entry.id);
 const q=byId.get(entry.id);
 if(entry.group==='var')assert(q.type==='choice'&&q.options.length===2,entry.id);
 if(entry.group==='the')assert(q.prompt.includes('διατηρεί πιστά')&&q.options.length===4,entry.id);
}
const review6g4ById=new Map(review6g4.map(r=>[r.id,r.status]));
const cumulative6g=[...review6g1,...review6g2,...review6g3,...review6g4];
assert.equal(new Set(cumulative6g.map(r=>r.id)).size,258);
for(const row of output)row.review6g4=review6g4ById.get(row.id)||null;
const report={scope:'Automated checks and targeted AI-assisted editorial interventions; flags are review leads, not proof of errors; no independent expert validation.',summary:{total:rows.length,stations:modules.length,folders:Object.keys(packetById).length,choice:rows.filter(r=>r.q.type==='choice').length,order:rows.filter(r=>r.q.type==='order').length,levels,patchedIds:Object.keys(review095.patches).length,failures:failures.length,repeatedGroups:repeated.length,repeatedRows:repeatedIds.size,flags,stage6TargetedIds:output.filter(r=>r.stage6Change).length,numericRegressionChecks:tests.length,review6g1Coverage:review6g1.length,review6g1Revisions:review6g1.filter(r=>r.status==='revised').length,review6g2Coverage:review6g2.length,review6g2Revisions:review6g2.filter(r=>r.status==='revised').length,review6g3Coverage:review6g3.length,review6g3Revisions:review6g3.filter(r=>r.status==='revised').length,review6g4Coverage:review6g4.length,review6g4Revisions:review6g4.filter(r=>r.status==='revised').length,review6gCoverage:cumulative6g.length,review6gRevisions:cumulative6g.filter(r=>r.status==='revised').length,independentlyVerified:0},stationSummary,repeated,rows:output};
mkdirSync(new URL('dist/',root),{recursive:true});writeFileSync(new URL('dist/Logopoli_v1.0.1-rc.1_stage6-audit.json',root),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary,null,2));
