import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const data=[...read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+read('content/v094.js')+'\n'+read('content/v095-review.js')+'\n'+read('content/stage10a-review.js')+'\n'+read('content/stage10b-review.js')+'\n'+read('content/stage10c-review.js')+'\n'+read('content/stage11a-review.js')+'\n'+read('content/stage11b-review.js')+'\n'+read('content/stage11c-review.js')+'\n'+read('content/stage11d-review.js');
const {modules,review095}=runInNewContext(data+'\n;({modules,review095})');
const rows=modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,m,q})));
const norm=t=>t.normalize('NFC').toLowerCase().replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();
const groups=new Map();
for(const {q,id} of rows){const key=norm(q.caseId&&q.prompt.includes(' — ')?q.prompt.split(' — ').slice(1).join(' — '):q.prompt);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(id)}
const repeated=new Set([...groups.values()].filter(x=>x.length>1).flat());
const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
const columns=['Κωδικός','Σταθμός','Επίπεδο (ενδεικτικό)','Τύπος','Κατάσταση ελέγχου','Ενδείξεις προς αξιολόγηση','Εκφώνηση','Καταχωρισμένη λύση','Επιλογές','Αιτιολόγηση','Θεματική αντιστοίχιση','Καταγεγραμμένες αλλαγές'];
const lexReview=JSON.parse(read('docs/review-lex.json'));
const reviewedIds=new Map(lexReview.map(x=>[x.id,x.status]));
const secondReview=new Map(JSON.parse(read('docs/review-var-com-dia.json')).map(x=>[x.id,x.status]));
const thirdReview=new Map(JSON.parse(read('docs/review-desc-nar-par-coh.json')).map(x=>[x.id,x.status]));
const fourthReview=new Map(JSON.parse(read('docs/review-edit-read-sum-the-news-crit.json')).map(x=>[x.id,x.status]));
const horizontal=new Set(JSON.parse(read('docs/review-horizontal-5a.json')).changes.map(x=>x.id));
const horizontal5b=new Set(JSON.parse(read('docs/review-horizontal-5b.json')).changes.map(x=>x.id));
const horizontal5c=new Set(JSON.parse(read('docs/review-horizontal-5c.json')).changes.map(x=>x.id));
const horizontal5c2=new Set(JSON.parse(read('docs/review-horizontal-5c2.json')).changes.map(x=>x.id));
const horizontal5d1=new Set(JSON.parse(read('docs/review-horizontal-5d1.json')).changes.map(x=>x.id));
const horizontal5d2=new Set(JSON.parse(read('docs/review-horizontal-5d2.json')).changes.map(x=>x.id));
const horizontal5e=new Set(JSON.parse(read('docs/review-horizontal-5e.json')).changes.map(x=>x.id));
const difficulty5st1=new Map(JSON.parse(read('docs/review-horizontal-5st1.json')).rows.map(x=>[x.id,x]));
const difficulty5st2=JSON.parse(read('docs/review-horizontal-5st2.json'));
const difficulty5st2Rows=new Map(difficulty5st2.rows.map(x=>[x.id,x]));
const news5st2=new Set(difficulty5st2.distractors.map(x=>x.id));
const whyCounts=new Map();for(const {q} of rows){const k=q.why.normalize('NFC').toLowerCase().trim();whyCounts.set(k,(whyCounts.get(k)||0)+1);}
const stage10aIds=new Set(JSON.parse(read('docs/review-stage10a.json')).rows.map(r=>r.id));
const stage10cIds=new Set(JSON.parse(read('docs/review-stage10c.json')).revisions.map(r=>r.id));
const stage10bIds=new Set(JSON.parse(read('docs/review-stage10b.json')).revisions.map(r=>r.id));
const output=[columns.map(csv).join(',')];
const stage11aIds=new Set(JSON.parse(read('docs/review-stage11a.json')).entries.map(e=>e.id));
const stage11bIds=new Set(JSON.parse(read('docs/review-stage11b.json')).entries.map(e=>e.id));
const stage11cIds=new Set(JSON.parse(read('docs/review-stage11c.json')).entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries.map(e=>e.id)));
const stage11dIds=new Set(JSON.parse(read('docs/review-stage11d.json')).entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries.map(e=>e.id)));
for(const {id,m,q} of rows){const flags=[];if(stage11dIds.has(id))flags.push('Στάδιο 11Δ: αναλυτικός επανέλεγχος');if(stage11cIds.has(id))flags.push('Στάδιο 11Γ: αναλυτικός επανέλεγχος');if(stage11bIds.has(id))flags.push('Στάδιο 11Β: αναλυτικός επανέλεγχος');if(stage11aIds.has(id))flags.push('Στάδιο 11Α: αναλυτικός επανέλεγχος');if(stage10cIds.has(id))flags.push('Στάδιο 10Γ: ορολογία και διατύπωση');if(stage10bIds.has(id))flags.push('Στάδιο 10Β: αναθεώρηση λανθασμένων επιλογών');if(stage10aIds.has(id))flags.push('Στάδιο 10Α: αναθεώρηση λανθασμένων επιλογών');const d5st2=difficulty5st2Rows.get(id);if(d5st2)flags.push(d5st2.previous===d5st2.level?'Επανεκτίμηση βαθμίδας 5ΣΤ2':'Μεταβολή βαθμίδας 5ΣΤ2');if(news5st2.has(id))flags.push('Εξειδίκευση παραπλανητή 5ΣΤ2');const d5st1=difficulty5st1.get(id);if(d5st1)flags.push(d5st1.previous===d5st1.level?'Επανεκτίμηση βαθμίδας 5ΣΤ1':'Μεταβολή βαθμίδας 5ΣΤ1');if(whyCounts.get(q.why.normalize('NFC').toLowerCase().trim())>1)flags.push('Επαναλαμβανόμενη αιτιολόγηση');if(horizontal5e.has(id))flags.push('Ορολογική εναρμόνιση 5Ε');if(horizontal5d2.has(id))flags.push('Αναθεώρηση οριζόντιου ελέγχου 5Δ2');if(horizontal5d1.has(id))flags.push('Αναθεώρηση οριζόντιου ελέγχου 5Δ1');if(horizontal5c2.has(id))flags.push('Αναθεώρηση οριζόντιου ελέγχου 5Γ2');if(horizontal5c.has(id))flags.push('Αναθεώρηση οριζόντιου ελέγχου 5Γ');if(horizontal5b.has(id))flags.push('Αναθεώρηση οριζόντιου ελέγχου 5Β');if(horizontal.has(id))flags.push('Αναθεώρηση οριζόντιου ελέγχου 5Α');if(repeated.has(id))flags.push('Επαναλαμβανόμενο πρότυπο εκφώνησης – έλεγχος συμφραζομένων');if(q.type==='choice'&&q.options.length===2)flags.push('Δύο επιλογές');if(q.type==='choice'){const a=q.answer.length;const rest=q.options.filter(x=>x!==q.answer).map(x=>x.length);const avg=rest.reduce((x,y)=>x+y,0)/rest.length;if(a>2*avg&&a>35)flags.push('Πιθανή υπόδειξη από μήκος απάντησης');}if(!q.context&&!q.caseId&&!q.packet)flags.push('Χωρίς χωριστό κείμενο εργασίας (ενδέχεται να περιέχεται στην εκφώνηση)');output.push([id,m.name,q.level,q.type,fourthReview.has(id)?(fourthReview.get(id)==='revised'?'Κύκλος 4: στοχευμένη αναθεώρηση':'Κύκλος 4: προκαταρκτική επισκόπηση'):thirdReview.has(id)?(thirdReview.get(id)==='revised'?'Κύκλος 3: στοχευμένη αναθεώρηση':'Κύκλος 3: προκαταρκτική επισκόπηση'):secondReview.has(id)?(secondReview.get(id)==='revised'?'Κύκλος 2: στοχευμένη αναθεώρηση':'Κύκλος 2: προκαταρκτική επισκόπηση'):reviewedIds.has(id)?(reviewedIds.get(id)==='revised'?'Κύκλος λεξιλογίου: αναθεωρήθηκε – εκκρεμεί ανεξάρτητη επαλήθευση':'Κύκλος λεξιλογίου: διατηρήθηκε – εκκρεμεί ανεξάρτητη επαλήθευση'):review095.patches[id]?'Στοχευμένη αναθεώρηση – απαιτείται ανεξάρτητη επαλήθευση':'Δομικός έλεγχος – εκκρεμεί ανεξάρτητη επαλήθευση',flags.join(' · '),q.prompt,Array.isArray(q.answer)?q.answer.join(' → '):q.answer,q.options.join(' | '),q.why,q.source||m.source,(review095.reasons[id]||[]).join(' · ')].map(csv).join(','))}
mkdirSync(new URL('dist/',root),{recursive:true});writeFileSync(new URL('dist/Logopoli_v1.0.2_audit.csv',root),'\uFEFF'+output.join('\r\n')+'\r\n');console.log(JSON.stringify({rows:rows.length,repeatedTemplates:[...groups.values()].filter(x=>x.length>1).length,repeatedRows:repeated.size,twoOptions:rows.filter(v=>v.q.type==='choice'&&v.q.options.length===2).length},null,2));
