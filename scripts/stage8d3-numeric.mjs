import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const html=read('index.html');
const src=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+read('content/v094.js')+'\n'+read('content/v095-review.js');
const {modules,packetById}=runInNewContext(src+'\n;({modules,packetById})');
const rows=modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,q})));
const byId=new Map(rows.map(r=>[r.id,r.q]));
const extract=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i,a);return html.slice(i,j);};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {packetGraphic,surveyGraphic094}=runInNewContext(extract('function packetGraphic(p)','function packetMaterial(p)')+'\n'+extract('function surveyGraphic094(p)','function openPacket(id)')+'\n;({packetGraphic,surveyGraphic094})',{esc});
const snap=JSON.parse(read('docs/review-stage8d2.json'));
const snapById=new Map(snap.records.flatMap(e=>e.directExercises).map(r=>[r.id,r.after]));
const evidence=[],reviews=[];
const sum=a=>a.reduce((x,y)=>x+y,0);
const stats=(labels,values,total)=>{assert.equal(sum(values),total);const max=Math.max(...values);return {total,maximum:max,winners:labels.filter((_,i)=>values[i]===max),absoluteMajority:labels.filter((_,i)=>2*values[i]>total),exactHalf:labels.filter((_,i)=>2*values[i]===total),percentages:labels.map((label,i)=>({label,numerator:values[i]*100,denominator:total,percent:100*values[i]/total,display2dp:(100*values[i]/total).toFixed(2)})),pairwiseDifferences:labels.flatMap((label,i)=>labels.slice(i+1).map((other,j)=>({first:label,second:other,signed:values[i]-values[i+j+1]})))};};
const check=(id,evidenceId,kind,formula,truth,notes,method='arithmetic_and_text_patterns')=>{
 const q=byId.get(id),hist=snapById.get(id);assert(q&&hist,id);
 for(const k of ['prompt','options','answer','why'])assert.equal(JSON.stringify(q[k]),JSON.stringify(hist[k]),id+' '+k);
 assert.equal(q.options.length,truth.length,id);assert.equal(notes.length,truth.length,id);
 assert.equal(truth.filter(Boolean).length,1,id);assert.equal(q.options[truth.indexOf(true)],q.answer,id);
 reviews.push({id,evidence:evidenceId,kind,formula,method,prompt:q.prompt,answer:q.answer,feedback:q.why,options:q.options.map((text,i)=>({text,supported:truth[i],reason:notes[i]})),status:'retained'});
};
const captions={
 'com-66':['Η ήσυχη γωνιά έχει 12, όχι πάνω από 15.','Η κοινή χρήση έχει 8, όχι 12.'],
 'com-68':['Η επίσημη εισαγωγή έχει 9, όχι 14.','Η συχνότερη υποθετική προτίμηση δεν δηλώνει καθολική προτίμηση όλων των καλεσμένων.'],
 'com-70':['Τα στοιχεία είναι επινοημένα, όχι πραγματική έρευνα.','Το ηχογραφημένο απόσπασμα έχει 9, όχι 13.'],
 'com-72':['Το πρωτότυπο και η σύγχρονη απόδοση έχουν 6 + 5 = 11, όχι 19.','Η υποθετική προτίμηση δεν καταγράφει έγκριση σε συνεδρίαση.'],
 'com-74':['Τα επιτραπέζια και η εναλλαγή έχουν από 11· η διαφορά είναι 0.','Η ζωγραφική έχει 8, όχι 11.'],
 'com-76':['15 από 30 είναι ακριβώς το ήμισυ, όχι πάνω από αυτό.','Το θεματικό αφιέρωμα έχει 8, όχι 15.'],
 'com-78':['Πρόκειται για υποθετικές επιλογές ρόλου, όχι πραγματική συμμετοχή.','Οι εθελοντές έχουν 9, όχι 14.'],
 'com-80':['Η δηλωμένη προτίμηση δεν μετρά ασφάλεια.','Η διαδρομή Β έχει 11, όχι 13.'],
 'com-82':['Το σύνθημα έχει 5, όχι 16.','Δεν διενεργήθηκαν εργαστηριακές μετρήσεις.'],
 'com-84':['Η υποθετική πρόθεση δεν είναι καταγραφή εκτελεσμένης επαλήθευσης.','Η αναφορά ημερομηνίας έχει 8, όχι 12.'],
 'com-86':['Η μελέτη λεζάντας έχει 9, όχι 13.','Η συχνότητα υποθετικής προτίμησης δεν αξιολογεί αποτελεσματικότητα.'],
 'com-88':['Η μερική φθορά έχει 11, όχι 14.','Οι 14 προτιμήσεις δεν είναι 14 υφάσματα που επαναχρησιμοποιήθηκαν.'],
 'com-90':['Η επιλογή είδους δεν καταγράφει αντίδραση σε δημοσιευμένο κείμενο.','Το λογοπαίγνιο έχει 10, όχι 12.'],
 'com-92':['15/30 = 50%, όχι περισσότερο από το ήμισυ.','Η ειρωνεία έχει 8, ενώ η υπερβολή 15.'],
 'com-94':['Το υλικό έχει 10, όχι 12.','Η υποθετική προτεραιότητα δεν επιβάλλει καθολικό κανόνα περιγραφής.']
};
for(const p of Object.values(packetById).filter(p=>p.survey)){
 const s=p.survey,markup=surveyGraphic094(p),id=p.id+'-Γ';
 assert.equal(s.n,30,id);assert.equal(s.labels.length,3,id);assert.equal(new Set(s.labels).size,3,id);assert.equal(s.values.length,3,id);
 assert(s.values.every(v=>Number.isInteger(v)&&v>=0&&v<=s.n),id);
 assert(p.context.includes('Υποθετική μικροέρευνα ('+s.n+' άτομα, μία επιλογή ανά άτομο): '+s.question),id);
 assert(markup.includes('Υποθετικά δεδομένα για εκπαιδευτική χρήση. Μία επιλογή ανά άτομο.'),id);
 const rendered=[...markup.matchAll(/<tr><th scope="row">([^<]+)<\/th><td><strong>(\d+)<\/strong><span class="survey-bar" aria-hidden="true" style="width:([0-9.]+)%"/g)];
 assert.equal(rendered.length,3,id);
 const cells=s.labels.map((label,i)=>{const v=s.values[i],m=rendered[i];assert(p.context.includes(label+': '+v),id);assert.equal(m[1],esc(label),id);assert.equal(Number(m[2]),v,id);assert(Math.abs(Number(m[3])-100*v/s.n)<1e-10,id);return {label,value:v,renderedPercent:Number(m[3])};});
 const stat=stats(s.labels,s.values,s.n),active=rows.filter(r=>r.q.caseId===p.id&&r.q.dataQuestion);
 evidence.push({id,kind:'hypothetical_survey_table',question:s.question,cells,barScale:'percentage_of_total',...stat,linkedNumeric:active.map(r=>r.id)});
 const v=label=>{const i=s.labels.indexOf(label);assert(i>=0,id+' '+label);return s.values[i];};
 for(const {id:qid,q} of active){
  if(qid.startsWith('read-')){
   const labs=[...q.prompt.matchAll(/«([^»]+)»/g)].map(m=>m[1]);assert.equal(labs.length,2,qid);
   const a=v(labs[0]),b=v(labs[1]),diff=Math.abs(a-b);assert(diff>0,qid);
   const truth=q.options.map(o=>{const named=o.match(/«([^»]+)»/),n=o.match(/(\d+) περισσότερες απαντήσεις/);if(named){const other=labs.find(x=>x!==named[1]);assert(other&&labs.includes(named[1]),qid);return v(named[1])-v(other)===(n?Number(n[1]):o.includes('μία περισσότερη απάντηση')?1:NaN);}const m=o.match(/Η διαφορά των απαντήσεων είναι (\d+)\./);assert(m,qid);return Number(m[1])===diff;});
   const winner=a>b?labs[0]:labs[1];
   check(qid,id,'difference',a+' − '+b+' = '+(a-b)+' · |διαφορά| = '+diff,truth,q.options.map((o,i)=>truth[i]?'Η διαφορά είναι '+diff+' υπέρ της επιλογής «'+winner+'».':o.includes('Η διαφορά')?'Λανθασμένο μέγεθος διαφοράς.':'Αντιστροφή της φοράς της διαφοράς.'));
  }else if(qid.startsWith('com-')){
   const {winners,maximum}=stat;
   const good=o=>o.includes('υποθετική διερεύνηση των '+s.n+' ατόμων')&&JSON.stringify([...o.matchAll(/«([^»]+)»/g)].map(m=>m[1]))===JSON.stringify(winners)&&o.includes(winners.length>1?'('+maximum+' απαντήσεις η καθεμία)':'('+maximum+')');
   const truth=q.options.map(good);assert(captions[qid],qid);
   const notes=q.options.map((o,i)=>truth[i]?'Μέγιστη συχνότητα '+maximum+'· '+winners.join(' και ')+'· δηλώνεται η υποθετική προέλευση.':captions[qid][i-1]);
   assert.equal(truth[0],true,qid);assert(notes.every(Boolean),qid);
   check(qid,id,'caption',s.values.join(', ')+' → max '+maximum,truth,notes,'computed_maximum_and_manual_distractor_review');
  }else if(qid.startsWith('crit-')){
   let truth,formula,notes;
   const nums=o=>[...o.matchAll(/\d+/g)].map(m=>Number(m[0]));
   const count=(o,label)=>o.includes(v(label)+' από τα '+s.n+' άτομα');
   if(qid==='crit-41'){const a=v('Ήσυχη γωνιά'),percent=a*100/s.n;formula=a+'/'+s.n+' × 100 = '+percent+'%';truth=q.options.map(o=>count(o,'Ήσυχη γωνιά')&&Number(o.match(/(\d+)%/)?.[1])===percent);notes=q.options.map(o=>o.match(/(\d+)%/)[1]+'% έναντι του υπολογισμένου '+percent+'%.');}
   else if(qid==='crit-43'){const a=v('Επίσημη εισαγωγή'),b=v('Οικεία εισαγωγή'),diff=a-b;formula=a+' − '+b+' = '+diff;truth=q.options.map(o=>count(o,'Επίσημη εισαγωγή')&&((o.includes('δύο περισσότερα')&&diff===2)||(o.includes('δύο λιγότερα')&&diff===-2)||(o.includes('όσα και')&&diff===0)));notes=['9 − 7 = 2 περισσότερα.','Δεν είναι λιγότερα.','9 ≠ 7.'];}
   else if(qid==='crit-45'){const a=v('Αυτούσια απομαγνητοφώνηση'),b=s.n-a;formula=s.n+' − '+a+' = '+b;truth=q.options.map(o=>count(o,'Αυτούσια απομαγνητοφώνηση')&&nums(o).at(-1)===b);notes=q.options.map(o=>'Το άθροισμα των άλλων κατηγοριών είναι '+b+', η επιλογή αναφέρει '+nums(o).at(-1)+'.');}
   else if(qid==='crit-47'){const b=v('Παράλληλη παρουσίαση');formula='Πρωτότυπο '+v('Πρωτότυπο')+' · παράλληλη '+b;truth=q.options.map(o=>count(o,'Πρωτότυπο')&&nums(o).at(-1)===b);notes=q.options.map(o=>'Η παράλληλη παρουσίαση έχει '+b+', η επιλογή αναφέρει '+nums(o).at(-1)+'.');}
   else if(qid==='crit-49'){const a=v('Επιτραπέζια παιχνίδια');formula=a+' = '+v('Εναλλαγή')+' > '+v('Ζωγραφική');truth=q.options.map(o=>count(o,'Επιτραπέζια παιχνίδια')&&((o.includes('με την εναλλαγή')&&a===v('Εναλλαγή'))||(o.includes('με τη ζωγραφική')&&a===v('Ζωγραφική'))||(o.includes('μόνα την πρώτη θέση')&&stat.winners.length===1&&stat.winners[0]==='Επιτραπέζια παιχνίδια')));notes=['Ισοβαθμία 11–11.','11 ≠ 8.','Δύο ισόβαθμες επιλογές στην πρώτη θέση.'];}
   else if(qid==='crit-51'){const a=v('Ένα είδος'),b=v('Θεματικό αφιέρωμα');formula=a+' + '+b+' = '+(a+b);truth=q.options.map(o=>count(o,'Ένα είδος')&&nums(o).at(-1)===a+b);notes=q.options.map(o=>'Το άθροισμα είναι '+(a+b)+', η επιλογή αναφέρει '+nums(o).at(-1)+'.');}
   else if(qid==='crit-53'){const a=v('Αθλητές');formula=2*a+' < '+s.n;truth=q.options.map(o=>count(o,'Αθλητές')&&((o.includes('δεν υπερβαίνουν το ήμισυ')&&2*a<=s.n)||(o.includes('απόλυτη πλειοψηφία')&&2*a>s.n)||(o.includes('ακριβώς το ήμισυ')&&2*a===s.n)));notes=['14 < 15.','Απαιτούνται τουλάχιστον 16.','Το ήμισυ είναι 15.'];}
   else if(qid==='crit-55'){formula='Διαδρομή Α '+v('Διαδρομή Α')+'/'+s.n+' · προτίμηση, όχι ασφάλεια';truth=q.options.map(o=>count(o,'Διαδρομή Α')&&o.includes('χωριστά στοιχεία για την ασφάλεια'));notes=['Το ερώτημα αφορά επιλογή διαδρομής, όχι ασφάλεια.','Η προτίμηση δεν τεκμηριώνει ασφάλεια.','Δεν υπάρχει μέτρηση επικινδυνότητας.'];}
   else if(qid==='crit-57'){const b=v('Και τα δύο');formula='Σύνθημα '+v('Σύνθημα')+' · και τα δύο '+b;truth=q.options.map(o=>count(o,'Σύνθημα')&&nums(o).at(-1)===b);notes=q.options.map(o=>'Η κατηγορία «Και τα δύο» έχει '+b+', η επιλογή αναφέρει '+nums(o).at(-1)+'.');}
   else if(qid==='crit-59'){formula='Αναζήτηση αρχικής πηγής '+v('Αναζήτηση αρχικής πηγής')+'/'+s.n+' · υποθετική προτεραιότητα';truth=q.options.map(o=>count(o,'Αναζήτηση αρχικής πηγής')&&o.includes('προτίμηση, όχι επίδοση'));notes=['Η ερώτηση αφορά πρώτη ενέργεια που θα επέλεγαν.','Δεν μετρήθηκε επιτυχία.','Δεν καταγράφηκε πραγματική επαναλαμβανόμενη συμπεριφορά.'];}
   else assert.fail(qid);
   check(qid,id,'critical_interpretation',formula,truth,notes,['crit-55','crit-59'].includes(qid)?'arithmetic_and_manual_inference_review':'arithmetic_and_text_patterns');
  }else assert.fail(qid);
 }
}
const originals={
 leisure:{labels:['Περίπατος','Ανάγνωση / μουσική','Ηλεκτρονικό παιχνίδι','Ξεκούραση'],values:[60,45,45,30],total:180,unit:'minutes',qid:'crit-15'},
 sport:{labels:['Ομαδικό παιχνίδι','Σκυταλοδρομία','Περίπατος'],values:[12,8,10],total:30,unit:'hypothetical_responses',qid:'crit-16'},
 nutrition:{labels:['Ποικιλία','Ενημέρωση για συστατικά','Προσιτές τιμές'],values:[11,9,10],total:30,unit:'hypothetical_responses',qid:'crit-18'}
};
for(const [id,n] of Object.entries(originals)){
 const p=packetById[id],svg=packetGraphic(p),stat=stats(n.labels,n.values,n.total);
 const cells=n.labels.map((label,i)=>{const val=n.values[i],y=id==='nutrition'?56+i*60:53+i*(id==='leisure'?47:60);
  assert(svg.includes('>'+esc(label)+'</text>'),id);
  assert(svg.includes('>'+val+(id==='leisure'?'΄':'')+'</text>'),id);
  const widths=[...svg.matchAll(new RegExp('<rect x="260" y="'+y+'" width="([0-9.]+)" height="32"','g'))].map(m=>Number(m[1]));
  assert.equal(widths.length,2,id);assert.equal(widths[0],290,id);assert(Math.abs(widths[1]-val/stat.maximum*290)<1e-9,id);
  return {label,value:val,barWidth:widths[1],relativeToMaximum:val/stat.maximum};
 });
 assert(svg.includes(id==='leisure'?'Σύνολο: 180 λεπτά':id==='sport'?'Εκπαιδευτική προσομοίωση · όχι πραγματική έρευνα':'30 υποθετικές απαντήσεις · μία επιλογή ανά άτομο'),id);
 if(id==='leisure')assert(n.values.every(v=>p.texts[1].text.includes(v+' λεπτών')||p.texts[1].text.includes(v+' λεπτά')),id);
 evidence.push({id,kind:'original_numeric_svg',unit:n.unit,cells,barScale:'relative_to_maximum',...stat,linkedNumeric:[n.qid]});
 const q=byId.get(n.qid);
 if(id==='leisure'){const truth=n.values.map(v=>v===stat.maximum);check(n.qid,id,'maximum_duration',n.values.join(' + ')+' = '+n.total+' λεπτά',truth,n.values.map(v=>v+' λεπτά έναντι μέγιστης διάρκειας '+stat.maximum+' λεπτών.'));}
 else if(id==='sport'){check(n.qid,id,'frequency_and_inference','12 > 10 > 8',q.options.map(o=>o.includes('ομαδικό παιχνίδι συγκεντρώνει τις περισσότερες δηλώσεις')&&stat.winners[0]==='Ομαδικό παιχνίδι'),['Το ομαδικό παιχνίδι έχει 12 υποθετικές δηλώσεις.','Δεν καταγράφονται όλοι οι μαθητές.','Η ωφέλεια δεν μετρήθηκε.','Δεν τεκμηριώνεται ακύρωση.'],'arithmetic_and_manual_inference_review');}
 else {check(n.qid,id,'frequency_and_inference','11 + 9 + 10 = 30',q.options.map(o=>o.includes(n.values[0]+' από τις '+n.total+' υποθετικές απαντήσεις')),['Η ποικιλία έχει 11 από 30.','11 ≠ 30 και τα δεδομένα είναι υποθετικά.','Η συχνότητα δεν ισοδυναμεί με αξιολόγηση σημασίας.','Δεν μετρήθηκε επίδραση στην υγεία.'],'arithmetic_and_manual_inference_review');}
}
assert.equal(rows.length,1500);assert.equal(evidence.length,23);assert.equal(reviews.length,38);assert.equal(new Set(reviews.map(r=>r.id)).size,38);
assert.equal(JSON.stringify(reviews.map(r=>r.id).sort()),JSON.stringify(rows.filter(r=>r.q.dataQuestion||['crit-15','crit-16','crit-18'].includes(r.id)).map(r=>r.id).sort()));
const tables=evidence.filter(e=>e.kind==='hypothetical_survey_table');
const summary={numericEvidence:evidence.length,surveyTables:tables.length,svgCharts:evidence.length-tables.length,valuesChecked:sum(evidence.map(e=>e.cells.length)),tableValues:sum(tables.map(e=>e.cells.length)),svgValues:sum(evidence.filter(e=>e.kind==='original_numeric_svg').map(e=>e.cells.length)),numericExercises:reviews.length,optionsReviewed:sum(reviews.map(r=>r.options.length)),distractorsReviewed:sum(reviews.map(r=>r.options.length-1)),captions:reviews.filter(r=>r.kind==='caption').length,differenceExercises:reviews.filter(r=>r.kind==='difference').length,criticalTableExercises:reviews.filter(r=>r.kind==='critical_interpretation').length,tablesWithoutDirectExercise:tables.filter(e=>!e.linkedNumeric.length).length,tablesWithTiedMaximum:tables.filter(e=>e.winners.length>1).length,tablesWithAbsoluteMajority:tables.filter(e=>e.absoluteMajority.length>0).length,tablesWithExactHalf:tables.filter(e=>e.exactHalf.length>0).length,bankRevisions:0,screenshotsReviewed:0};
const report={stage:'8Δ3',date:'2026-12-07',baseline:'869c4ce1778c2a39489bb56c303de91b9c578f3c',scope:'Αριθμητική επαλήθευση με ενεργά δεδομένα και παραγόμενο markup, έλεγχος μοτίβων απαντήσεων και εσωτερική εξέταση παραπλανητών. Όχι οπτική επιθεώρηση ή ανεξάρτητη πιστοποίηση.',summary,evidence,reviews,notes:['Τα SVG κλιμακώνουν τις ράβδους ως προς το μέγιστο, οι πίνακες ως ποσοστό του συνόλου. Οι δύο μέθοδοι δεν είναι ισοδύναμες ως προς την απόλυτη κλίμακα.','Η στρογγυλοποίηση δύο δεκαδικών εμφανίζεται μόνο στο μητρώο· τα ακριβή κλάσματα διατηρούνται. Τα ποσοστά που στρογγυλοποιούνται χωριστά μπορεί να μην αθροίζονται ακριβώς σε 100%.','Η αληθοτιμή αφορά το συγκεκριμένο ζητούμενο και τα υποθετικά δεδομένα. Ο έλεγχος λεζαντών και ερμηνευτικών παραπλανητών στηρίζεται σε ρητή επιμελητική αξιολόγηση, όχι σε γενικό αυτόματο σημασιολογικό αναλυτή.']};
mkdirSync(new URL('dist/',root),{recursive:true});writeFileSync(new URL('dist/Logopoli_v1.0-rc.1_stage8d3-numeric.json',root),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(summary,null,2));
