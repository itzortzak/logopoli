import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2);
for(const s of scripts)new Function(s);
const extra=readFileSync(new URL('../content/v094.js',import.meta.url),'utf8');
new Function(extra);
const {modules,bank093,bank094,packetLinks}=runInNewContext(scripts[0]+'\n'+extra+'\n;({modules,bank093,bank094,packetLinks})');
const prompts=new Set(),counts={};
for(const m of modules){counts[m.id]=m.items.length;for(const [i,q] of m.items.entries()){const id=m.id+'-'+i;assert(q.prompt.trim()&&q.why.trim()&&(q.source||m.source).trim(),id);assert(!prompts.has(q.prompt.trim()),id);prompts.add(q.prompt.trim());assert([1,2,3].includes(q.level),id);assert.equal(new Set(q.options).size,q.options.length,id);if(q.type==='choice')assert.equal(q.options.filter(a=>a===q.answer).length,1,id);else if(q.type==='order')assert.equal(JSON.stringify([...q.options].sort()),JSON.stringify([...q.answer].sort()),id);else assert.fail(id);}}
assert.equal(prompts.size,1500);assert.deepEqual(counts,{"lex":200,"var":100,"com":100,"dia":80,"desc":100,"nar":100,"par":150,"coh":100,"edit":200,"read":100,"sum":80,"the":60,"news":60,"crit":70});
const data=JSON.parse(readFileSync(new URL('../content/v093.json',import.meta.url),'utf8'));
assert.equal(JSON.stringify(data),JSON.stringify(bank093));assert.equal(data.rows.length,500);
assert.equal(Object.keys(data.cases).length,30);
let linked=0;for(const [id,p] of Object.entries(data.cases)){assert(p.context.includes('Β —'));const links=packetLinks[id];linked+=links.length;for(const {m,i} of links){assert.equal(m.items[i].caseId,id);assert(m.items[i].context.includes(p.context));}}
assert.equal(linked,360);
console.log(JSON.stringify({total:prompts.size,counts,linked},null,2));

assert.equal(bank094.items.length,500);assert.equal(Object.keys(bank094.cases).length,20);
let linked094=0;for(const [id,p] of Object.entries(bank094.cases)){assert.equal(p.survey.values.reduce((a,b)=>a+b,0),p.survey.n);assert.equal(p.survey.labels.length,p.survey.values.length);for(const {m,i} of packetLinks[id]){assert.equal(m.items[i].caseId,id);assert(m.items[i].context.includes(p.context));linked094++;}}
assert.equal(linked094,370);
/* 5Ζ: verify the hypothetical survey data against the actual written evidence. */
for(const [id,p] of Object.entries(bank094.cases)){
 const s=p.survey;
 assert(Number.isInteger(s.n)&&s.n>0,id);
 assert(s.values.every(v=>Number.isInteger(v)&&v>=0),id);
 assert.equal(new Set(s.labels).size,s.labels.length,id);
 const evidence=p.context.split('Γ — Υποθετική μικροέρευνα')[1];
 assert(evidence&&evidence.includes(s.question),id);
 assert(evidence.includes(`(${s.n} άτομα, μία επιλογή ανά άτομο)`),id);
 for(const [i,label] of s.labels.entries())assert(evidence.includes(`${label}: ${s.values[i]}`),id);
}

const old=runInNewContext(scripts[0]+'\n;modules');for(let i=0;i<old.length;i++)assert.equal(JSON.stringify(modules[i].items.slice(0,old[i].items.length)),JSON.stringify(old[i].items));
console.log('v0.9.4: 370 linked activities; 1000 previous activities unchanged');

const review=readFileSync(new URL('../content/v095-review.js',import.meta.url),'utf8');
assert(html.includes('<script src="content/v095-review.js"></script>'));
new Function(review);
const revised=runInNewContext(scripts[0]+'\n'+extra+'\n'+review+'\n;({modules,packetLinks,packetById,review095})');
const oldIds=new Set(),newPrompts=new Set();
let changes=0,levelChanges=0;
for(let j=0;j<modules.length;j++){
 const m=modules[j],n=revised.modules[j];
 assert.equal(m.id,n.id);assert.equal(m.items.length,n.items.length);
 for(let i=0;i<m.items.length;i++){
  const id=m.id+'-'+i,q=n.items[i],previous=m.items[i],patch=revised.review095.patches[id];oldIds.add(id);
  assert(q.prompt.trim()&&q.why.trim()&&(q.source||n.source).trim(),id);assert(!newPrompts.has(q.prompt.trim()),id);newPrompts.add(q.prompt.trim());
  assert([1,2,3].includes(q.level),id);assert.equal(new Set(q.options).size,q.options.length,id);
  if(q.type==='choice')assert.equal(q.options.filter(a=>a===q.answer).length,1,id);else if(q.type==='order')assert.equal(JSON.stringify([...q.options].sort()),JSON.stringify([...q.answer].sort()),id);else assert.fail(id);
  assert.equal(JSON.stringify(q),JSON.stringify({...previous,...(patch||{})}),id);
  if(patch){changes++;assert(revised.review095.reasons[id]?.length,id);assert(!('caseId' in patch)&&!('packet' in patch)&&!('context' in patch),id);}
  if(q.level!==previous.level)levelChanges++;
 }
}
assert.equal(newPrompts.size,1500);assert.equal(Object.keys(revised.packetById).length,57);assert.equal(changes,Object.keys(revised.review095.patches).length);assert(Object.keys(revised.review095.patches).every(id=>oldIds.has(id)));
console.log(JSON.stringify({baseline:'v1.0.0 (pre-stage10)',activities:newPrompts.size,reviewed:changes,levelChanges,folders:Object.keys(revised.packetById).length},null,2));

const lexReview=JSON.parse(readFileSync(new URL('../docs/review-lex.json',import.meta.url),'utf8'));
assert.equal(lexReview.length,200);
assert.equal(new Set(lexReview.map(x=>x.id)).size,200);
for(const entry of lexReview){assert(/^lex-\d+$/.test(entry.id));assert(oldIds.has(entry.id));assert(['revised','retained'].includes(entry.status));assert(entry.reason.trim());if(entry.status==='revised')assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Λεξιλόγιο:')));}
for(const m of revised.modules)for(const q of m.items)assert.equal(new Set(q.options.map(x=>x.normalize('NFC').toLowerCase().trim())).size,q.options.length);
console.log('Lexical review ledger: 200 entries; normalized options unique.');

const secondReview=JSON.parse(readFileSync(new URL('../docs/review-var-com-dia.json',import.meta.url),'utf8'));
assert.equal(secondReview.length,280);
assert.equal(new Set(secondReview.map(x=>x.id)).size,280);
for(const entry of secondReview){assert(oldIds.has(entry.id));assert(['revised','retained_preliminary'].includes(entry.status));assert(entry.reason.trim());if(entry.status==='revised')assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Επικοινωνία και ποικιλίες:')));}
console.log('Second review ledger: 280 entries.');

const thirdReview=JSON.parse(readFileSync(new URL('../docs/review-desc-nar-par-coh.json',import.meta.url),'utf8'));
assert.equal(thirdReview.length,450);
assert.equal(new Set(thirdReview.map(x=>x.id)).size,450);
for(const entry of thirdReview){assert(oldIds.has(entry.id));assert(['revised','retained_preliminary'].includes(entry.status));assert(entry.reason.trim());if(entry.status==='revised')assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Περιγραφή, αφήγηση και οργάνωση λόγου:')));}
assert.equal(new Set([...lexReview,...secondReview,...thirdReview].map(x=>x.id)).size,930);
console.log('Third review ledger: 450 entries; cumulative first-pass coverage 930.');

const fourthReview=JSON.parse(readFileSync(new URL('../docs/review-edit-read-sum-the-news-crit.json',import.meta.url),'utf8'));
assert.equal(fourthReview.length,570);
assert.equal(new Set(fourthReview.map(x=>x.id)).size,570);
for(const entry of fourthReview){assert(oldIds.has(entry.id));assert(['revised','retained_preliminary'].includes(entry.status));assert(entry.reason.trim());if(entry.status==='revised')assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Τέταρτος κύκλος:')));}
assert.equal(new Set([...lexReview,...secondReview,...thirdReview,...fourthReview].map(x=>x.id)).size,1500);
console.log('Fourth review ledger: 570 entries; cumulative first-pass coverage 1500.');

const horizontal5a=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5a.json',import.meta.url),'utf8'));
assert.equal(horizontal5a.changes.length,50);
assert.equal(new Set(horizontal5a.changes.map(x=>x.id)).size,50);
for(const entry of horizontal5a.changes){assert(oldIds.has(entry.id));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος:')));}
const desc5a=revised.modules.find(m=>m.id==='desc');for(let i=65;i<95;i+=2){assert.notEqual(desc5a.items[i].answer,desc5a.items[i+1].answer);assert.equal(desc5a.items[i].caseId,desc5a.items[i+1].caseId);}
assert.equal(revised.modules.flatMap(m=>m.items).filter(q=>q.type==='choice'&&q.options.length===2).length,10);
console.log('Horizontal 5A: 15 duplicate-answer description pairs differentiated; 10 intentional binary comparisons remain.');

const horizontal5b=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5b.json',import.meta.url),'utf8'));
assert.equal(horizontal5b.changes.length,35);
assert.equal(new Set(horizontal5b.changes.map(x=>x.id)).size,35);
for(const entry of horizontal5b.changes){assert(oldIds.has(entry.id));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5Β:')));}
console.log('Horizontal 5B: 35 cohesion items with contextual feedback.');

const horizontal5c=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5c.json',import.meta.url),'utf8'));
assert.equal(horizontal5c.changes.length,58);
assert.equal(new Set(horizontal5c.changes.map(x=>x.id)).size,58);
const flagged5c=q=>q.type==='choice'&&q.answer.length>35&&q.answer.length>2*q.options.filter(x=>x!==q.answer).reduce((s,x)=>s+x.length,0)/(q.options.length-1);
const map5c=new Map(revised.modules.flatMap(m=>m.items.map((q,i)=>[m.id+'-'+i,q])));
for(const entry of horizontal5c.changes){assert(oldIds.has(entry.id));assert(!flagged5c(map5c.get(entry.id)));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5Γ:')));}
assert([...map5c.values()].filter(flagged5c).length<=86);
console.log('Horizontal 5C part 1: reviewed length flags remain resolved.');

const horizontal5c2=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5c2.json',import.meta.url),'utf8'));
assert.equal(horizontal5c2.changes.length,86);
assert.equal(new Set([...horizontal5c.changes,...horizontal5c2.changes].map(x=>x.id)).size,144);
for(const entry of horizontal5c2.changes){assert(oldIds.has(entry.id));assert(!flagged5c(map5c.get(entry.id)));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5Γ2:')));}
assert.equal([...map5c.values()].filter(flagged5c).length,0);
console.log('Horizontal 5C part 2: 0 length flags remaining.');

const horizontal5d1=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5d1.json',import.meta.url),'utf8'));
assert.equal(horizontal5d1.changes.length,55);
assert.equal(new Set(horizontal5d1.changes.map(x=>x.id)).size,55);
for(const entry of horizontal5d1.changes){assert(oldIds.has(entry.id));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5Δ1:')));}
console.log('Horizontal 5D1: 53 contextual feedback revisions and 2 prompt clarifications.');

const horizontal5d2=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5d2.json',import.meta.url),'utf8'));
assert.equal(horizontal5d2.changes.length,186);
assert.equal(new Set(horizontal5d2.changes.map(x=>x.id)).size,186);
for(const entry of horizontal5d2.changes){assert(oldIds.has(entry.id));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5Δ2:')));}
assert.equal(new Set([...map5c.values()].map(q=>q.why.normalize('NFC').toLowerCase().trim())).size,1500);
console.log('Horizontal 5D2: 186 feedback revisions; 1500 distinct normalized feedback texts.');

const horizontal5e=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5e.json',import.meta.url),'utf8'));
assert.equal(horizontal5e.changes.length,32);
assert.equal(new Set(horizontal5e.changes.map(x=>x.id)).size,32);
for(const entry of horizontal5e.changes){assert(oldIds.has(entry.id));assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Ορολογική εναρμόνιση 5Ε:')));}
assert.equal(new Set([...map5c.values()].map(q=>q.why.normalize('NFC').toLowerCase().trim())).size,1500);
assert.equal([...map5c.values()].filter(flagged5c).length,0);
console.log('Terminology 5E: 32 documented revisions.');

/* Stage 8B1 is a subsequent provisional calibration, not a rewrite of the 5ST history. */
const stage8e2a=JSON.parse(readFileSync(new URL('../docs/review-stage8e2a.json',import.meta.url),'utf8'));
const e8e2ById=new Map(stage8e2a.rows.map(r=>[r.id,r]));
const stage8e2b=JSON.parse(readFileSync(new URL('../docs/review-stage8e2b.json',import.meta.url),'utf8'));
const e8e2bById=new Map(stage8e2b.rows.map(r=>[r.id,r]));
const promptBefore8e2b=(id,q)=>e8e2bById.get(id)?.before??q.prompt;
const promptBefore8e2=(id,q)=>e8e2ById.get(id)?.before??promptBefore8e2b(id,q);
const difficulty8b1=JSON.parse(readFileSync(new URL('../docs/review-stage8b1.json',import.meta.url),'utf8'));
const difficulty8b1ById=new Map(difficulty8b1.rows.map(e=>[e.id,e]));
assert.equal(difficulty8b1ById.size,difficulty8b1.rows.length);
assert.equal(difficulty8b1.coverage.length,1500);
assert.equal(new Set(difficulty8b1.coverage.map(e=>e.id)).size,1500);
const levelBefore8b1=(id,q)=>difficulty8b1ById.get(id)?.beforeLevel??q.level;
for(const e of difficulty8b1.rows){
 const q=map5c.get(e.id);
 assert(q&&e.beforeLevel!==e.afterLevel&&[1,2,3].includes(e.afterLevel),e.id);
 assert.equal(q.level,e.afterLevel,e.id);
 assert.equal(promptBefore8e2(e.id,q),e.prompt,e.id);
 assert.equal(JSON.stringify(q.answer),JSON.stringify(e.answer),e.id);
 assert(e.note.trim(),e.id);
 assert(revised.review095.reasons[e.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Β1:')),e.id);
}
for(const e of difficulty8b1.coverage){
 const q=map5c.get(e.id);
 assert(q&&q.level===e.level&&levelBefore8b1(e.id,q)===e.previousLevel,e.id);
 assert.equal(q.type,e.type,e.id);
 assert.equal(!!(q.context||q.packet),e.context,e.id);
}
assert.deepEqual([1,2,3].map(l=>[...map5c.entries()].filter(([id,q])=>levelBefore8b1(id,q)===l).length),difficulty8b1.distribution.before);
assert.deepEqual([1,2,3].map(l=>[...map5c.values()].filter(q=>q.level===l).length),difficulty8b1.distribution.after);
console.log('Stage 8B1: historical level reconciliation and active calibration verified.');

const difficulty5st1=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5st1.json',import.meta.url),'utf8'));
assert.equal(difficulty5st1.rows.length,875);
assert.equal(new Set([...difficulty5st1.rows.map(x=>x.id),...difficulty5st1.notReviewed]).size,1500);
assert.equal(difficulty5st1.changes.length,479);
for(const entry of difficulty5st1.rows){assert(oldIds.has(entry.id));assert([1,2,3].includes(entry.level));assert.equal(levelBefore8b1(entry.id,map5c.get(entry.id)),entry.level);if(entry.previous!==entry.level)assert(revised.review095.reasons[entry.id].some(x=>x.startsWith('v1.0-rc.1 / Διαβάθμιση 5ΣΤ1:')));}
// The intermediate distribution is reconstructed in the 5ST2 validation below.
console.log('Difficulty 5ST1: 875 provisional reviews; 479 level revisions.');

const difficulty5st2=JSON.parse(readFileSync(new URL('../docs/review-horizontal-5st2.json',import.meta.url),'utf8'));
assert.equal(difficulty5st2.rows.length,625);
assert.deepEqual(difficulty5st2.rows.map(x=>x.id).sort(),difficulty5st1.notReviewed.slice().sort());
assert.equal(new Set([...difficulty5st1.rows,...difficulty5st2.rows].map(x=>x.id)).size,1500);
assert.equal(difficulty5st2.changes.length,197);
for(const e of difficulty5st2.rows){assert.equal(levelBefore8b1(e.id,map5c.get(e.id)),e.level);if(e.previous!==e.level)assert(revised.review095.reasons[e.id].some(x=>x.startsWith('v1.0-rc.1 / Διαβάθμιση 5ΣΤ2:')));}
const previousLevels5st2=new Map(difficulty5st2.rows.map(e=>[e.id,e.previous]));
assert.deepEqual([1,2,3].map(l=>[...map5c.entries()].filter(([id,q])=>(previousLevels5st2.get(id)??levelBefore8b1(id,q))===l).length),difficulty5st1.distribution.after);
assert.deepEqual([1,2,3].map(l=>[...map5c.entries()].filter(([id,q])=>levelBefore8b1(id,q)===l).length),difficulty5st2.distribution.after);
assert.equal(difficulty5st2.distractors.length,20);
assert.equal(new Set(difficulty5st2.distractors.map(e=>e.replacement)).size,20);
const supersessions6g1=JSON.parse(readFileSync(new URL('../docs/review-stage6g1-supersessions.json',import.meta.url),'utf8')).rows;
const supersessionById=new Map(supersessions6g1.map(e=>[e.id,e]));
assert.equal(supersessions6g1.length,10);
assert.equal(supersessionById.size,10);
for(const e of difficulty5st2.distractors){
 const q=map5c.get(e.id),s=supersessionById.get(e.id);
 assert(!q.options.includes(e.previous),e.id);
 assert(revised.review095.reasons[e.id].some(x=>x.startsWith('v1.0-rc.1 / Παραπλανητές 5ΣΤ2:')),e.id);
 if(s){
  assert.equal(s.previousReplacement,e.replacement,e.id);
  assert(!q.options.includes(e.replacement),e.id);
  assert(revised.review095.reasons[e.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6: 6Γ1:')),e.id);
  assert.equal(JSON.stringify(q.options.filter(x=>x!==q.answer)),JSON.stringify(s.currentDistractors),e.id);
 }else{assert(q.options.includes(e.replacement),e.id);assert.notEqual(q.answer,e.replacement,e.id);}
}
assert(supersessions6g1.every(s=>difficulty5st2.distractors.some(e=>e.id===s.id)));
assert.equal(new Set([...map5c.values()].map(q=>q.prompt.normalize('NFC').toLowerCase().trim())).size,1500);
assert.equal(new Set([...map5c.values()].map(q=>q.why.normalize('NFC').toLowerCase().trim())).size,1500);
assert.equal([...map5c.values()].filter(flagged5c).length,0);
console.log('Difficulty 5ST2: 625 remaining items reviewed; 197 level revisions and 20 contextual distractors.');


/* 5H: numerical answers and captions must follow the actual survey, including ties. */
const surveyQuestions5h=[...map5c.entries()].filter(([,q])=>q.dataQuestion);
assert.equal(surveyQuestions5h.length,35);
for(const [id,q] of surveyQuestions5h){
 const s=bank094.cases[q.caseId].survey;
 const labels=[...q.prompt.matchAll(/«([^»]+)»/g)].map(m=>m[1]);
 if(id.startsWith('read-')){
  assert.equal(labels.length,2,id);
  const a=s.values[s.labels.indexOf(labels[0])],b=s.values[s.labels.indexOf(labels[1])];
  assert(Number.isInteger(a)&&Number.isInteger(b)&&a!==b,id);
  const winner=a>b?labels[0]:labels[1], diff=Math.abs(a-b);
  assert(q.answer.includes('«'+winner+'»'),id);
  assert(diff===1?/μία περισσότερη απάντηση/.test(q.answer):q.answer.includes(diff+' περισσότερες απαντήσεις'),id);
 }else if(id.startsWith('crit-')){
  const value=s.values[s.labels.indexOf(labels[0])];
  assert(Number.isInteger(value),id);
  assert(q.answer.includes(value+' από τα '+s.n+' άτομα'),id);
 }else if(id.startsWith('com-')){
  const max=Math.max(...s.values), winners=Array.from(s.labels).filter((_,i)=>s.values[i]===max);
  assert(q.answer.includes('υποθετική')&&q.answer.includes(s.n+' ατόμων'),id);
  assert.deepEqual([...q.answer.matchAll(/«([^»]+)»/g)].map(m=>m[1]),winners,id);
  assert(q.answer.includes(winners.length>1?'('+max+' απαντήσεις η καθεμία)':'('+max+')'),id);
  if(winners.length>1)assert(q.answer.includes('ισοβάθμησαν'),id);
 }else assert.fail(id);
}
console.log('5H: 35 numerical answers and captions matched to the underlying data.');


/* 5IA1: preserve the 20 case links and separate these tasks from the numerical-answer set. */
const diversified5ia1=[...map5c.entries()].filter(([id])=>revised.review095.reasons[id]?.some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5ΙΑ1:')));
assert.equal(diversified5ia1.length,20);
assert.equal(new Set(diversified5ia1.map(([,q])=>q.caseId)).size,20);
for(const [id,q] of diversified5ia1){
 assert(id.startsWith('crit-')&&q.level===3&&!q.dataQuestion,id);
 assert(bank094.cases[q.caseId],id);
 assert(q.prompt.startsWith(bank094.cases[q.caseId].title+' — '),id);
 assert(!q.prompt.includes('Ποιο πρόσθετο τεκμήριο χρειάζεται για τον ισχυρισμό'),id);
 assert.equal(q.options.length,3,id);
 assert.equal(q.options.filter(v=>v===q.answer).length,1,id);
 assert(!flagged5c(q),id);
}
assert.equal(new Set([...map5c.values()].map(q=>q.prompt.normalize('NFC').toLowerCase().trim())).size,1500);
assert.equal(new Set([...map5c.values()].map(q=>q.why.normalize('NFC').toLowerCase().trim())).size,1500);
console.log('5IA1: 20 differentiated critical-literacy tasks; original folder links retained.');


/* 5IA2: new case genres and matched communication tasks, with unchanged case links. */
const genres5ia2={
 'c093-02':'καταχώριση προσωπικού ημερολογίου',
 'c093-05':'ηλεκτρονικό μήνυμα προς το μαθητικό συμβούλιο',
 'c093-09':'προσωπική επιστολή',
 'c093-13':'δελτίο πρόβας',
 'c093-16':'δελτίο επιτόπιας γλωσσικής καταγραφής',
 'c093-18':'δελτίο αναθεώρησης αφίσας',
 'c093-24':'αναφορά περιστατικού αγώνα',
 'c093-28':'πρακτικό μαθητικής συνάντησης',
 'c093-30':'ημερολόγιο προετοιμασίας έκθεσης'
};
let linked5ia2=0;
for(const [id,genre] of Object.entries(genres5ia2)){
 const p=bank093.cases[id];
 assert(p.context.startsWith('Α — '+genre+':')||p.context.startsWith('Κείμενο Α — '+genre+':'),id);
 assert(p.context.includes('\n\nΒ — ')||p.context.includes('\n\nΚείμενο Β — '),id);
 for(const {m,i} of revised.packetLinks[id]){
  const q=m.items[i];assert(q.context.includes(p.context),id);linked5ia2++;
 }
 const communication=revised.packetLinks[id].filter(({m,i})=>m.id==='com'&&revised.review095.reasons[m.id+'-'+i]?.some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5ΙΑ2:')));
 assert.equal(communication.length,1,id);
}
assert.equal(linked5ia2,107);
assert.equal([...map5c.keys()].filter(id=>revised.review095.reasons[id]?.some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5ΙΑ2:'))).length,11);
console.log('5IA2: nine diversified genres, 107 retained links and 11 aligned activities.');

/* Stage 8B2: exact diagnostic scope, stable context, three distinct options, no answer in prompt. */
const narrative8b2=JSON.parse(readFileSync(new URL('../docs/review-stage8b2.json',import.meta.url),'utf8'));
assert.equal(narrative8b2.rows.length,20);
assert.deepEqual(narrative8b2.rows.map(r=>r.id),difficulty8b1.flags.narrativeMiddleWithOptionInPrompt);
const norm8b2=s=>s.normalize('NFC').toLowerCase().trim();
const snap8b2=q=>({type:q.type,prompt:q.prompt,options:q.options,answer:q.answer,why:q.why,level:q.level});
for(const r of narrative8b2.rows){const q=map5c.get(r.id);assert(q&&q.caseId===r.caseId&&q.context.includes(bank094.cases[r.caseId].context),r.id);assert.equal(JSON.stringify(snap8b2(q)),JSON.stringify(r.after),r.id);assert.equal(q.level,r.before.level,r.id);assert.equal(q.type,'choice',r.id);assert.equal(q.options.length,3,r.id);assert.equal(q.options.filter(x=>x===q.answer).length,1,r.id);assert(!q.options.some(o=>norm8b2(q.prompt).includes(norm8b2(o))),r.id);assert(!flagged5c(q),r.id);assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Β2:')),r.id);}
assert.equal(new Set(narrative8b2.rows.map(r=>r.caseId)).size,20);
console.log('Stage 8B2: 20 narrative questions redesigned; all case links and levels retained.');

const feedback8g2g=JSON.parse(readFileSync(new URL('../docs/review-stage8g2g.json',import.meta.url),'utf8'));
const feedback8g2gById=new Map(feedback8g2g.rows.map(r=>[r.id,r]));

/* Stage 8B3: exact coverage of the order activities and stable metadata. */
const order8b3=JSON.parse(readFileSync(new URL('../docs/review-stage8b3.json',import.meta.url),'utf8'));
assert.equal(order8b3.rows.length,52);
assert.deepEqual(order8b3.rows.map(r=>r.id),[...map5c].filter(([,q])=>q.type==='order').map(([id])=>id));
for(const r of order8b3.rows){const q=map5c.get(r.id);const later=feedback8g2gById.get(r.id);if(later){assert.equal(later.before,r.after.why,r.id);assert.equal(q.why,later.after,r.id);}assert.equal(JSON.stringify(snap8b2({...q,prompt:promptBefore8e2(r.id,q)})),JSON.stringify({...r.after,why:later?.after??r.after.why}),r.id);assert.equal(q.caseId??null,r.caseId,r.id);assert.equal(q.level,r.before.level,r.id);assert.equal(q.options.length,r.before.options.length,r.id);assert.equal(new Set(q.options.map(norm8b2)).size,q.options.length,r.id);assert.equal(JSON.stringify([...q.options].sort()),JSON.stringify([...q.answer].sort()),r.id);assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Β3:')),r.id);}
console.log('Stage 8B3: all 52 order activities redesigned; identifiers, levels and option counts retained.');

/* Stage 8G1a: feedback-only revisions and exact outstanding short-feedback scope. */
const feedback8g1a=JSON.parse(readFileSync(new URL('../docs/review-stage8g1a.json',import.meta.url),'utf8'));
const feedback8g2a=JSON.parse(readFileSync(new URL('../docs/review-stage8g2a.json',import.meta.url),'utf8'));
const feedback8g2aById=new Map(feedback8g2a.rows.map(r=>[r.id,r]));
const feedback8g2b=JSON.parse(readFileSync(new URL('../docs/review-stage8g2b.json',import.meta.url),'utf8'));
const feedback8g2bById=new Map(feedback8g2b.rows.map(r=>[r.id,r]));
const feedback8g2c=JSON.parse(readFileSync(new URL('../docs/review-stage8g2c.json',import.meta.url),'utf8'));
const feedback8g2cById=new Map(feedback8g2c.rows.map(r=>[r.id,r]));
const feedback8g2d=JSON.parse(readFileSync(new URL('../docs/review-stage8g2d.json',import.meta.url),'utf8'));
const feedback8g2dById=new Map(feedback8g2d.rows.map(r=>[r.id,r]));
const feedback8g2e=JSON.parse(readFileSync(new URL('../docs/review-stage8g2e.json',import.meta.url),'utf8'));
const feedback8g2eById=new Map(feedback8g2e.rows.map(r=>[r.id,r]));
const feedback8g2f=JSON.parse(readFileSync(new URL('../docs/review-stage8g2f.json',import.meta.url),'utf8'));
const feedback8g2fById=new Map(feedback8g2f.rows.map(r=>[r.id,r]));
const words8g1a=s=>s.trim().split(/\s+/).length;
assert.equal(feedback8g1a.rows.length,134);
assert.deepEqual(feedback8g1a.rows.map(r=>r.id),difficulty8b1.flags.shortFeedbackAtMostSixWords.filter(id=>/^(lex|edit)-/.test(id)));
for(const r of feedback8g1a.rows){assert.equal(feedback8g2aById.get(r.id)?.before??feedback8g2fById.get(r.id)?.before??feedback8g2gById.get(r.id)?.before??map5c.get(r.id).why,r.after,r.id);assert(words8g1a(r.before)<=6&&words8g1a(r.after)>6,r.id);assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ1α:')),r.id);}
assert.deepEqual(feedback8g1a.remaining,difficulty8b1.flags.shortFeedbackAtMostSixWords.filter(id=>!feedback8g1a.rows.some(r=>r.id===id)));
assert.equal(feedback8g1a.remaining.length,104);
console.log('Stage 8G1a: 134 contextual explanations; historical remainder 104.');

/* Stage 8G1b: complete original short-feedback scope without changing the historical remainder. */
const feedback8g1b=JSON.parse(readFileSync(new URL('../docs/review-stage8g1b.json',import.meta.url),'utf8'));
assert.equal(feedback8g1b.rows.length,104);
assert.deepEqual(feedback8g1b.rows.map(r=>r.id),feedback8g1a.remaining);
for(const r of feedback8g1b.rows){assert.equal(feedback8g2bById.get(r.id)?.before??feedback8g2cById.get(r.id)?.before??feedback8g2dById.get(r.id)?.before??feedback8g2eById.get(r.id)?.before??feedback8g2fById.get(r.id)?.before??feedback8g2gById.get(r.id)?.before??map5c.get(r.id).why,r.after,r.id);assert(words8g1a(r.before)<=6&&words8g1a(r.after)>6,r.id);assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ1β:')),r.id);}
assert.equal(new Set([...feedback8g1a.rows,...feedback8g1b.rows].map(r=>r.id)).size,238);
assert.deepEqual([...map5c].filter(([,q])=>words8g1a(q.why)<=6).map(([id])=>id),feedback8g1b.remaining);
assert.equal(feedback8g1b.remaining.length,0);
console.log('Stage 8G1b: 104 contextual explanations; all 238 historical flags resolved.');

/* Stage 8G2a: per-item qualitative review of the entire vocabulary station. */
assert.equal(feedback8g2aById.size,200);
assert.deepEqual(feedback8g2a.rows.map(r=>r.id),[...map5c.keys()].filter(id=>id.startsWith('lex-')));
assert.equal(feedback8g2a.rows.filter(r=>r.status==='revised').length,84);
for(const r of feedback8g2a.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);assert.equal(promptBefore8e2(r.id,q),r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2α:')),r.id);}
console.log('Stage 8G2a: 200 vocabulary activities internally reviewed; 84 feedback revisions.');

/* Stage 8G2b: per-item qualitative review of variation and communication. */
assert.equal(feedback8g2bById.size,200);
assert.deepEqual(feedback8g2b.rows.map(r=>r.id),[...map5c.keys()].filter(id=>/^(var|com)-/.test(id)));
assert.equal(feedback8g2b.rows.filter(r=>r.status==='revised').length,82);
for(const r of feedback8g2b.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);assert.equal(promptBefore8e2(r.id,q),r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2β:')),r.id);}
assert.equal(new Set([...feedback8g2a.rows,...feedback8g2b.rows].map(r=>r.id)).size,400);
console.log('Stage 8G2b: 200 variation and communication activities internally reviewed; 82 feedback revisions.');

/* Stage 8G2c: dialogue and description feedback. */
assert.equal(feedback8g2cById.size,180);
assert.deepEqual(feedback8g2c.rows.map(r=>r.id),[...map5c.keys()].filter(id=>/^(dia|desc)-/.test(id)));
assert.equal(feedback8g2c.rows.filter(r=>r.status==='revised').length,58);
for(const r of feedback8g2c.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);assert.equal(promptBefore8e2(r.id,q),r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2γ:')),r.id);}
assert.equal(new Set([...feedback8g2a.rows,...feedback8g2b.rows,...feedback8g2c.rows].map(r=>r.id)).size,580);
console.log('Stage 8G2c: 180 dialogue and description activities internally reviewed; 58 feedback revisions.');

/* Stage 8G2d: narrative and reading comprehension feedback. */
assert.equal(feedback8g2dById.size,200);
assert.deepEqual(feedback8g2d.rows.map(r=>r.id),[...map5c.keys()].filter(id=>/^(nar|read)-/.test(id)));
assert.equal(feedback8g2d.rows.filter(r=>r.status==='revised').length,36);
for(const r of feedback8g2d.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);assert.equal(promptBefore8e2(r.id,q),r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2δ:')),r.id);}
assert.equal(new Set([...feedback8g2a.rows,...feedback8g2b.rows,...feedback8g2c.rows,...feedback8g2d.rows].map(r=>r.id)).size,780);
console.log('Stage 8G2d: 200 narrative and reading comprehension activities internally reviewed; 36 feedback revisions.');

/* Stage 8G2e: paragraph and cohesion feedback. */
assert.equal(feedback8g2eById.size,250);
assert.deepEqual(feedback8g2e.rows.map(r=>r.id),[...map5c.keys()].filter(id=>/^(par|coh)-/.test(id)));
assert.equal(feedback8g2e.rows.filter(r=>r.status==='revised').length,51);
for(const r of feedback8g2e.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);assert.equal(promptBefore8e2(r.id,q),r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2ε:')),r.id);}
assert.equal(new Set([...feedback8g2a.rows,...feedback8g2b.rows,...feedback8g2c.rows,...feedback8g2d.rows,...feedback8g2e.rows].map(r=>r.id)).size,1030);
console.log('Stage 8G2e: 250 paragraph and cohesion activities internally reviewed; 51 feedback revisions.');

/* Stage 8G2f: language editing and summary feedback. */
assert.equal(feedback8g2fById.size,280);
assert.deepEqual(feedback8g2f.rows.map(r=>r.id),[...map5c.keys()].filter(id=>/^(edit|sum)-/.test(id)));
assert.equal(feedback8g2f.rows.filter(r=>r.status==='revised').length,61);
for(const r of feedback8g2f.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);assert.equal(promptBefore8e2(r.id,q),r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2στ:')),r.id);}
assert.equal(new Set([...feedback8g2a.rows,...feedback8g2b.rows,...feedback8g2c.rows,...feedback8g2d.rows,...feedback8g2e.rows,...feedback8g2f.rows].map(r=>r.id)).size,1310);
console.log('Stage 8G2f: 280 language editing and summary activities internally reviewed; 61 feedback revisions.');

const evidence8d2=JSON.parse(readFileSync(new URL('../docs/review-stage8d2.json',import.meta.url),'utf8'));
const visualRows8d2=evidence8d2.records.flatMap(e=>e.directExercises);
const visualById8d2=new Map(visualRows8d2.map(row=>[row.id,row]));
assert.equal(visualById8d2.size,52);
/* Stage 8G2g: thematic transformations, news and critical literacy feedback. */
assert.equal(feedback8g2gById.size,190);
assert.deepEqual(feedback8g2g.rows.map(r=>r.id),[...map5c.keys()].filter(id=>/^(the|news|crit)-/.test(id)));
assert.equal(feedback8g2g.rows.filter(r=>r.status==='revised').length,45);
for(const r of feedback8g2g.rows){const q=map5c.get(r.id);assert.equal(q.why,r.after,r.id);const later=visualById8d2.get(r.id);if(later)assert.equal(later.before.prompt,r.prompt,r.id);assert.equal(promptBefore8e2(r.id,q),later?.after.prompt??r.prompt,r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert.equal(r.status==='revised',r.before!==r.after,r.id);if(r.status==='revised')assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Γ2ζ:')),r.id);}
assert.equal(new Set([...feedback8g2a.rows,...feedback8g2b.rows,...feedback8g2c.rows,...feedback8g2d.rows,...feedback8g2e.rows,...feedback8g2f.rows,...feedback8g2g.rows].map(r=>r.id)).size,1500);
console.log('Stage 8G2g: 190 activities internally reviewed; 45 feedback revisions. Stage 8G2 internal coverage: 1500/1500.');

/* Stage 8D2: preserve earlier ledgers and verify the current evidence snapshots. */
assert.equal(evidence8d2.records.length,36);
assert.equal(evidence8d2.supplemental.length,2);
assert.equal(visualRows8d2.filter(r=>r.status==='prompt_revised').length,1);
for(const r of visualRows8d2){const q=map5c.get(r.id);assert(q,r.id);for(const field of ['prompt','options','answer','why'])assert.equal(JSON.stringify(field==='prompt'?promptBefore8e2(r.id,q):q[field]),JSON.stringify(r.after[field]),r.id);for(const field of ['options','answer','why'])assert.equal(JSON.stringify(r.before[field]),JSON.stringify(r.after[field]),r.id);assert.equal(r.before.prompt!==r.after.prompt,r.status==='prompt_revised',r.id);}
assert(revised.review095.reasons['crit-17'].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Δ2:')));
assert(html.includes('σε δύο χωριστά πλαίσια'));
assert(html.includes('rect(x+15,192,216,34,light,green,5)')&&html.includes('rect(x+15,236,216,34,light,green,5)'));
const missionDesc8d2=html.slice(html.indexOf("desc:{title:'Ο ξεναγός της πινακοθήκης'"),html.indexOf("nar:{title:'Στο μοντάζ"));
assert(missionDesc8d2.includes('Ένα σπίτι με κόκκινη στέγη')&&!missionDesc8d2.includes('κεραμοσκεπ')&&!missionDesc8d2.includes('πέτρινη γέφυρα'));
console.log('Stage 8D2: 52 visual exercise snapshots; 1 prompt clarification, stable options and answers.');

/* Stage 8D3: run arithmetic, rendered-markup and option regression checks in bank CI. */
await import('../scripts/stage8d3-numeric.mjs');

/* Stage 8D4: caption and alternative-description regression checks. */
await import('../scripts/stage8d4-captions.mjs');

/* 8E2a: verify current prompts and the exact-template inventory. */
assert.equal(stage8e2a.rows.length,19);assert.equal(e8e2ById.size,19);
const priorFlags8e2=JSON.parse(readFileSync(new URL('../docs/review-stage8e1b.json',import.meta.url),'utf8')).rows.filter(r=>r.wordingFlag);
assert.deepEqual([...e8e2ById.keys()].sort(),priorFlags8e2.map(r=>r.id).sort());
for(const r of priorFlags8e2){const q=map5c.get(r.id),e=e8e2ById.get(r.id);assert.equal(r.prompt,e.before,r.id);assert.equal(q.prompt,e.after,r.id);assert(q.type==='order'&&/προτάσεις/.test(q.prompt)&&!/Σύνθεσε|Σχημάτισε/.test(q.prompt),r.id);assert.equal(JSON.stringify(q.answer),JSON.stringify(r.answer),r.id);assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Ε2α:')),r.id);}
const norm8e2=t=>t.normalize('NFC').toLowerCase().replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();
const groups8e2=new Map();for(const [id,q] of map5c){const historical=promptBefore8e2b(id,q);const k=norm8e2(q.caseId&&historical.includes(' — ')?historical.split(' — ').slice(1).join(' — '):historical);if(!groups8e2.has(k))groups8e2.set(k,[]);groups8e2.get(k).push(id);}
const repeated8e2=[...groups8e2].filter(([,ids])=>ids.length>1);assert.equal(repeated8e2.length,20);assert.equal(repeated8e2.reduce((s,[,ids])=>s+ids.length,0),116);
for(const g of stage8e2a.templates)assert.deepEqual(g.ids,groups8e2.get(g.key),g.group);
console.log('8E2a: 19 explicit ordering prompts and exact-template inventory verified.');

/* 8E2b: compare retained/revised prompts to the frozen inventory. */
assert.equal(stage8e2b.rows.length,116);assert.equal(e8e2bById.size,116);
assert.deepEqual([...e8e2bById.keys()].sort(),stage8e2a.templates.flatMap(g=>g.ids).sort());
for(const g of stage8e2a.templates)for(const example of g.examples){const r=e8e2bById.get(example.id),q=map5c.get(example.id);assert.equal(r.group,g.group,example.id);assert.equal(r.before,example.prompt,example.id);assert.equal(r.after,q.prompt,example.id);assert.equal(JSON.stringify(r.answer),JSON.stringify(q.answer),example.id);assert.equal(JSON.stringify(r.answer),JSON.stringify(example.answer),example.id);assert(q.type==='choice'&&q.caseId===example.caseId&&r.note&&!r.independentReview,example.id);assert.equal(r.status==='contextualized_prompt',r.before!==r.after,example.id);if(r.before!==r.after)assert(revised.review095.reasons[r.id].some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 8Ε2β:')),r.id);}
assert.equal(stage8e2b.rows.filter(r=>r.before!==r.after).length,96);
const activeGroups8e2b=new Map();for(const [id,q] of map5c){const k=norm8e2(q.caseId&&q.prompt.includes(' — ')?q.prompt.split(' — ').slice(1).join(' — '):q.prompt);if(!activeGroups8e2b.has(k))activeGroups8e2b.set(k,[]);activeGroups8e2b.get(k).push(id);}
assert.deepEqual([...activeGroups8e2b].filter(([,ids])=>ids.length>1).map(([key,ids])=>({key,ids})),stage8e2b.remainingTemplates);
console.log('8E2b: 116 reviewed, 96 contextualized prompts, 20 retained transfer tasks.');
