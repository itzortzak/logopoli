import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const html=read('index.html');
const data=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+read('content/v094.js')+'\n'+read('content/v095-review.js');
const {modules,packetById}=runInNewContext(data+'\n;({modules,packetById})');
const refs={
 EE:{title:'Έκφραση – Έκθεση Α΄',url:'https://ebooks.edu.gr/ebooks/handle/8547/2370',verification:'Επίσημη εγγραφή: συγγραφείς και θεματική διάρθρωση'},
 GA:{title:'Γλωσσικές Ασκήσεις',url:'https://ebooks.edu.gr/ebooks/handle/8547/2369',verification:'Επίσημη εγγραφή και περιεχόμενα ψηφιακού αντιτύπου'},
 TK:{title:'Θεματικοί Κύκλοι',url:'https://ebooks.edu.gr/ebooks/handle/8547/2371',verification:'Επίσημη εγγραφή: συγγραφείς και ενδεικτική αντιστοίχιση κύκλων'},
 EG:{title:'Το εγκόλπιο της ορθής γραφής',url:'https://www.itia.ntua.gr/en/docinfo/481/',verification:'Στον 6Ε3 ανακτήθηκε κείμενο ψηφιακής μεταγραφής· η σελιδοποίηση της αρχικής δημοσίευσης εκκρεμεί'},
 OD:{title:'Οδηγίες διδασκαλίας 2026–2027',url:'https://www.iep.edu.gr/yli-kai-odigies-didaskalias-genikou-lykeiou-gia-to-scholiko-etos-2026-2027/',verification:'Στον 6Ε3 ανακτήθηκε κείμενο επίσημου συνημμένου 2026–2027 από ΠΔΕ Πελοποννήσου· οπτικός έλεγχος σελίδων εκκρεμεί'}
};
// Broad station-level correspondences. Not a claim that each exercise is found in the cited book.
const station={
 lex:['Λεξιλόγιο και σημασιολογία','Α1/Α2','Να αναγνωρίζει ή να επιλέγει τη σημασία και χρήση λέξεων στα συμφραζόμενα.','GA','Α΄, σημασίες λέξεων· Δ΄, ετυμολογία'],
 var:['Γλωσσική ποικιλία και ύφος','Α1/Α2','Να αναγνωρίζει ποικιλίες και να συσχετίζει γλωσσικές επιλογές με την περίσταση.','EE','Γλώσσα και γλωσσικές ποικιλίες'],
 com:['Επικοινωνιακή περίσταση','Α1/Α2','Να αναγνωρίζει σκοπό, αποδέκτη, μέσο ή καταλληλότητα διατύπωσης.','EE','Γλώσσα και γλωσσικές ποικιλίες· Ο λόγος'],
 dia:['Διάλογος','Α2','Να αναγνωρίζει ή να επιλέγει κατάλληλη ανταπόκριση στον συνομιλητή.','EE','Ο λόγος – διάλογος'],
 desc:['Περιγραφικός λόγος','Α1/Α2','Να εντοπίζει περιγραφικά γνωρίσματα, χωρικές σχέσεις και οπτική γωνία.','EE','Περιγραφή'],
 nar:['Αφηγηματικός λόγος','Α1/Α2','Να αναγνωρίζει τη σειρά γεγονότων και τη λειτουργία αφηγηματικών επιλογών.','EE','Αφήγηση'],
 par:['Παράγραφος','Α1/Α2/Β1','Να διακρίνει θεματική ιδέα, ανάπτυξη και οργάνωση παραγράφου.','GA','Η΄, Παράγραφος'],
 coh:['Συνοχή και νοηματικές σχέσεις','Α1/Α2','Να εντοπίζει ή να επιλέγει μηχανισμούς συνοχής ανάλογα με τη νοηματική σχέση.','EE','Αφήγηση – οργάνωση του λόγου'],
 edit:['Γλωσσική επιμέλεια','Α1/Α2/Β3','Να εντοπίζει ή να επιλέγει ορθότερες γραμματικές, συντακτικές και ορθογραφικές διατυπώσεις.','GA','Γ΄, μορφολογία· ΣΤ΄, σύνταξη· Ζ΄, στίξη'],
 read:['Κατανόηση κειμένων','Α1/Α2','Να εντοπίζει πληροφορίες και να συνάγει τεκμηριωμένες ερμηνείες.','OD','Ι. Νεοελληνική Γλώσσα – κατανόηση'],
 sum:['Πύκνωση και περίληψη','Α2','Να επιλέγει πιστή και περιεκτική απόδοση των ουσιωδών πληροφοριών.','GA','Θ΄, Περίληψη'],
 the:['Μετασχηματισμός λόγου','Α2','Να επιλέγει πιστό μετασχηματισμό ή ύφος κατάλληλο για νέα περίσταση.','EE','Ο λόγος – προφορικός και γραπτός λόγος'],
 news:['Παραγωγή και δημοσιογραφικός γραμματισμός','Α2/Α3/Β1/Β3','Να αξιολογεί επιλογές σχεδιασμού, διατύπωσης ή επιμέλειας κειμένου.','OD','Ι. Νεοελληνική Γλώσσα – κατανόηση και παραγωγή'],
 crit:['Κριτικός γραμματισμός','Α3','Να αξιολογεί την επάρκεια τεκμηρίων, τα όρια ισχυρισμών και πιθανές ερμηνείες.','OD','Ι. Νεοελληνική Γλώσσα – κριτική αξιολόγηση']
};
const patterns={EE:/Έκφραση\s*[–-]\s*Έκθεση/u,GA:/Γλωσσικές\s+Ασκήσεις/iu,TK:/Θεματικοί\s+Κύκλοι/iu,EG:/Εγκόλπιο|Μαρωνίτ/iu,OD:/Οδηγίες|ΙΕΠ/iu};
const demands={1:'Ενδεικτικά: αναγνώριση ή εντοπισμός',2:'Ενδεικτικά: εφαρμογή ή τοπική ερμηνεία',3:'Ενδεικτικά: σύνθεση ή αξιολόγηση'};
const lexical=JSON.parse(read('docs/curriculum-lex-5ib3a.json'));
const lexicalById=new Map();
for(const g of lexical.groups)for(const id of g.ids){assert(/^lex-\d+$/.test(id)&&!lexicalById.has(id),id);lexicalById.set(id,g);}
assert.equal(lexicalById.size,200);
const editing=JSON.parse(read('docs/curriculum-edit-5ib3b.json'));
const editingById=new Map();
for(const g of editing.groups)for(const id of g.ids){assert(/^edit-\d+$/.test(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.page>0&&g.goal&&g.basis,id);editingById.set(id,g);}
assert.equal(editingById.size,200);
const paragraph=JSON.parse(read('docs/curriculum-par-5ib3c.json'));
const paragraphById=new Map();
for(const g of paragraph.groups)for(const id of g.ids){assert(/^par-\d+$/.test(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.page>0&&g.goal&&g.basis,id);paragraphById.set(id,g);}
assert.equal(paragraphById.size,150);
const cohesion=JSON.parse(read('docs/curriculum-coh-5ib3d.json'));
const cohesionById=new Map();
for(const g of cohesion.groups)for(const id of g.ids){assert(/^coh-\d+$/.test(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);cohesionById.set(id,g);}
assert.equal(cohesionById.size,100);
const variety=JSON.parse(read('docs/curriculum-var-5ib3e.json'));
const varietyById=new Map();
for(const g of variety.groups)for(const id of g.ids){assert(/^var-\d+$/.test(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);varietyById.set(id,g);}
assert.equal(varietyById.size,100);
const communication=JSON.parse(read('docs/curriculum-com-5ib3st.json'));
const communicationById=new Map();
for(const g of communication.groups)for(const id of g.ids){assert(/^com-\d+$/.test(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);communicationById.set(id,g);}
assert.equal(communicationById.size,100);
const dialogue=JSON.parse(read('docs/curriculum-dia-5ib3z.json'));
const dialogueById=new Map();
for(const g of dialogue.groups)for(const id of g.ids){assert(/^dia-\d+$/.test(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);dialogueById.set(id,g);}
assert.equal(dialogueById.size,80);
const description=JSON.parse(read('docs/curriculum-desc-5ib3h.json'));
const descriptionById=new Map();
for(const g of description.groups)for(const id of g.ids){assert(/^desc-\d+$/.test(id)&&!descriptionById.has(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);descriptionById.set(id,g);}
assert.equal(descriptionById.size,100);
const narrative=JSON.parse(read('docs/curriculum-nar-5ib3th.json'));
const narrativeById=new Map();
for(const g of narrative.groups)for(const id of g.ids){assert(/^nar-\d+$/.test(id)&&!narrativeById.has(id)&&!descriptionById.has(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);narrativeById.set(id,g);}
assert.equal(narrativeById.size,100);
const reading=JSON.parse(read('docs/curriculum-read-5ib3i.json'));
const readingById=new Map();
for(const g of reading.groups)for(const id of g.ids){assert(/^read-\d+$/.test(id)&&!readingById.has(id)&&!narrativeById.has(id)&&!descriptionById.has(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);readingById.set(id,g);}
assert.equal(readingById.size,100);
const summaryMapping=JSON.parse(read('docs/curriculum-sum-5ib3ia.json'));
const summaryById=new Map();
for(const g of summaryMapping.groups)for(const id of g.ids){assert(/^sum-\d+$/.test(id)&&!summaryById.has(id)&&!readingById.has(id)&&!narrativeById.has(id)&&!descriptionById.has(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);summaryById.set(id,g);}
assert.equal(summaryById.size,80);
const transformation=JSON.parse(read('docs/curriculum-the-5ib3ib.json'));
const transformationById=new Map();
for(const g of transformation.groups)for(const id of g.ids){assert(/^the-\d+$/.test(id)&&!transformationById.has(id)&&!summaryById.has(id)&&!readingById.has(id)&&!narrativeById.has(id)&&!descriptionById.has(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);transformationById.set(id,g);}
assert.equal(transformationById.size,60);
const journalism=JSON.parse(read('docs/curriculum-news-5ib3ig.json'));
const journalismById=new Map();
for(const g of journalism.groups)for(const id of g.ids){assert(/^news-\d+$/.test(id)&&!journalismById.has(id)&&!transformationById.has(id)&&!summaryById.has(id)&&!readingById.has(id)&&!narrativeById.has(id)&&!descriptionById.has(id)&&!dialogueById.has(id)&&!communicationById.has(id)&&!varietyById.has(id)&&!cohesionById.has(id)&&!paragraphById.has(id)&&!editingById.has(id)&&!lexicalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);journalismById.set(id,g);}
assert.equal(journalismById.size,60);
const critical=JSON.parse(read('docs/curriculum-crit-5ib3id.json'));
const criticalById=new Map();
for(const g of critical.groups)for(const id of g.ids){assert(/^crit-\d+$/.test(id)&&!criticalById.has(id),id);assert(g.url&&g.section&&g.page===null&&g.goal&&g.basis,id);criticalById.set(id,g);}
assert.equal(criticalById.size,70);
const rows=[];
for(const m of modules){
 const [domain,process,goal,anchor,chapter]=station[m.id]||[];
 assert(domain,m.id);
 for(const [i,q] of m.items.entries()){
  const id=m.id+'-'+i,source=q.source||m.source,folder=q.caseId||q.packet||'';
  const sourceIds=Object.entries(patterns).filter(([,re])=>re.test(source)).map(([k])=>k);
  // Keep the original citation verbatim, but do not validate its page reference automatically.
  let target=goal,classification='Προκαταρκτική αντιστοίχιση βάσει σταθμού';
  if(q.type==='order'){target='Να ανασυνθέτει τη νοηματική ή χρονική ακολουθία των παρεχόμενων στοιχείων.';classification+=' και τύπου διάταξης';}
  if(q.dataQuestion){target='Να ερμηνεύει ή να αποδίδει με ακρίβεια τα υποθετικά αριθμητικά δεδομένα του φακέλου.';classification+=' και σήμανσης αριθμητικού τεκμηρίου';}
  const specific=lexicalById.get(id)||editingById.get(id)||paragraphById.get(id)||cohesionById.get(id)||varietyById.get(id)||communicationById.get(id)||dialogueById.get(id)||descriptionById.get(id)||narrativeById.get(id)||readingById.get(id)||summaryById.get(id)||transformationById.get(id)||journalismById.get(id)||criticalById.get(id);
  if(specific){target=specific.goal;classification='Χειροκίνητη αντιστοίχιση του ζητουμένου με ενότητα αναφοράς ('+(criticalById.has(id)?'5ΙΒ3ιδ':journalismById.has(id)?'5ΙΒ3ιγ':transformationById.has(id)?'5ΙΒ3ιβ':summaryById.has(id)?'5ΙΒ3ια':readingById.has(id)?'5ΙΒ3ι':narrativeById.has(id)?'5ΙΒ3θ':descriptionById.has(id)?'5ΙΒ3η':dialogueById.has(id)?'5ΙΒ3ζ':communicationById.has(id)?'5ΙΒ3στ':varietyById.has(id)?'5ΙΒ3ε':cohesionById.has(id)?'5ΙΒ3δ':paragraphById.has(id)?'5ΙΒ3γ':editingById.has(id)?'5ΙΒ3β':'5ΙΒ3α')+')';}
  if(specific&&q.dataQuestion)classification+=' και σήμανσης αριθμητικού τεκμηρίου';
  const linkStatus=sourceIds.length?'Ταυτοποιημένη πηγή σε επίπεδο εγγραφής· εκκρεμεί αντιστοίχιση σελίδας και άσκησης':'Χρειάζεται ταυτοποίηση της καταχωρισμένης αναφοράς';
  rows.push({id,station:m.name,domain,process,goal:target,level:q.level,demand:demands[q.level],type:q.type,folder,folderTitle:folder?packetById[folder]?.title||'':'',prompt:q.prompt,source,sourceIds,sourceUrls:sourceIds.map(k=>refs[k].url),anchor,chapter,anchorUrl:refs[anchor].url,classification,linkStatus,specificTopic:specific?.topic||'',specificSection:specific?.section||'',sectionStart:specific?.page||'',specificSourceUrl:specific?(specific.url||lexical.url):'',sectionEvidence:specific?.basis||'',review:'Εκκρεμεί ανεξάρτητη επαλήθευση ανά άσκηση'});
 }
}
assert.equal(rows.length,1500);assert.equal(new Set(rows.map(r=>r.id)).size,1500);
for(const r of rows){assert(r.goal&&r.source&&r.demand&&r.anchorUrl,r.id);assert(!r.folder||r.folderTitle,r.id);}
assert.equal(rows.filter(r=>r.classification.includes('αριθμητικού')).length,35);
assert.equal(rows.filter(r=>r.specificSection).length,1500);
assert(rows.filter(r=>r.specificSection).every(r=>(r.id.startsWith('lex-')||r.id.startsWith('edit-')||r.id.startsWith('par-')||r.id.startsWith('coh-')||r.id.startsWith('var-')||r.id.startsWith('com-')||r.id.startsWith('dia-')||r.id.startsWith('desc-')||r.id.startsWith('nar-')||r.id.startsWith('read-')||r.id.startsWith('sum-')||r.id.startsWith('the-')||r.id.startsWith('news-')||r.id.startsWith('crit-'))&&(r.sectionStart>0||((r.id.startsWith('coh-')||r.id.startsWith('var-')||r.id.startsWith('com-')||r.id.startsWith('dia-')||r.id.startsWith('desc-')||r.id.startsWith('nar-')||r.id.startsWith('read-')||r.id.startsWith('sum-')||r.id.startsWith('the-')||r.id.startsWith('news-')||r.id.startsWith('crit-'))&&r.sectionStart===''))&&r.specificSourceUrl));
const bib6e=JSON.parse(read('docs/bibliography-stage6e.json'));
const bibByUrl=new Map(bib6e.entries.map(e=>[e.url,e]));
assert.equal(bibByUrl.size,29);
assert.equal(new Set(rows.map(r=>r.specificSourceUrl)).size,29);
for(const r of rows){const e=bibByUrl.get(r.specificSourceUrl);assert(e,r.id);if(e.pages)assert(e.pages.includes(r.sectionStart),r.id);else assert.equal(r.sectionStart,'',r.id);r.bibliography6eBook=e.book;r.bibliography6eStatus=e.method;r.original6eStatus=r.sourceIds.map(k=>k+': '+bib6e.originalReferences[k]);r.originalPageVerified=false;r.individualMappingVerified=false;}
const original6e3=JSON.parse(read('docs/original-references-stage6e3.json'));
const originalById=new Map();
assert.equal(original6e3.rows.length,232);
for(const entry of original6e3.rows){for(const id of entry.ids){assert(!originalById.has(id),id);originalById.set(id,entry);}}
assert.equal(originalById.size,1500);
const marById=new Map(original6e3.marReview.map(r=>[r.id,r]));
assert.equal(marById.size,13);
for(const r of rows){const o=originalById.get(r.id);assert(o&&o.source===r.source,r.id);r.originalReferenceId=o.referenceId;r.originalFragmentStatus=o.fragments.map(f=>f.sourceId+': '+f.status);r.maronitisReview=marById.get(r.id)?.status||'';}
const review6e4a=JSON.parse(read('docs/review-stage6e4a.json'));
const review6e4b=JSON.parse(read('docs/review-stage6e4b.json'));
const align6e4a=new Map(review6e4a.rows.map(r=>[r.id,r]));
assert.equal(align6e4a.size,400);
const align6e4b=new Map(review6e4b.rows.map(r=>[r.id,r]));
assert.equal(align6e4b.size,350);
for(const id of align6e4b.keys())assert(!align6e4a.has(id),id);
const review6e4c=JSON.parse(read('docs/review-stage6e4c.json'));
const align6e4c=new Map(review6e4c.rows.map(r=>[r.id,r]));
assert.equal(align6e4c.size,380);
for(const id of align6e4c.keys())assert(!align6e4a.has(id)&&!align6e4b.has(id),id);
const review6e4d=JSON.parse(read('docs/review-stage6e4d.json'));
const align6e4d=new Map(review6e4d.rows.map(r=>[r.id,r]));
assert.equal(align6e4d.size,180);
for(const id of align6e4d.keys())assert(!align6e4a.has(id)&&!align6e4b.has(id)&&!align6e4c.has(id),id);
const review6e4e=JSON.parse(read('docs/review-stage6e4e.json'));
const align6e4e=new Map(review6e4e.rows.map(r=>[r.id,r]));
assert.equal(align6e4e.size,190);
for(const id of align6e4e.keys())assert(!align6e4a.has(id)&&!align6e4b.has(id)&&!align6e4c.has(id)&&!align6e4d.has(id),id);
const align6e4=new Map([...align6e4a,...align6e4b,...align6e4c,...align6e4d,...align6e4e]);
assert.equal(align6e4.size,1500);
const special6e4st=JSON.parse(read('docs/review-stage6e4st.json'));
const special6e4stById=new Map(special6e4st.rows.map(r=>[r.id,r]));
assert.equal(special6e4stById.size,40);
for(const [id,t] of special6e4stById){
 const prior=align6e4.get(id);
 assert(prior&&prior.promptSnapshot===t.promptSnapshot&&JSON.stringify(prior.answerSnapshot)===JSON.stringify(t.answerSnapshot),id);
 assert(t.url&&t.note&&!t.independentReview,id);
 if(id.startsWith('edit-'))assert(prior.status==='lexical_check_pending',id);
 else assert(['news-26','news-33'].includes(id)&&t.status==='ethics_anchor_confirmed',id);
}
assert.equal(special6e4st.rows.filter(t=>t.status==='lexical_anchor_confirmed').length,37);
assert.equal(special6e4st.rows.filter(t=>t.status==='orthography_attested_indirect').length,1);
assert.equal(special6e4st.rows.filter(t=>t.status==='ethics_anchor_confirmed').length,2);
const unified6e5=JSON.parse(read('docs/bibliography-unified-6e5.json'));
const canonicalById=new Map(unified6e5.entries.map(e=>[e.id,e]));
const canonicalLinks=new Map(unified6e5.sourceLinks.map(e=>[e.url,e]));
assert.equal(canonicalById.size,13);
assert.equal(canonicalLinks.size,87);
for(const e of canonicalById.values())assert(e.apa&&e.url.startsWith('https://')&&e.note,e.id);
for(const e of canonicalLinks.values())assert(canonicalById.has(e.sourceId)&&e.url.startsWith('https://'),e.url);
const usedUnifiedLinks=new Set();
function sourceFor6e5(url){const link=canonicalLinks.get(url);assert(link,url);usedUnifiedLinks.add(url);return link.sourceId;}
const activeAnswerById=new Map(modules.flatMap(m=>m.items.map((q,i)=>[m.id+'-'+i,q.answer])));
const stage7a=JSON.parse(read('docs/review-stage7a.json'));
const stage7aById=new Map(stage7a.rows.map(r=>[r.id,r]));
const stage7b=JSON.parse(read('docs/review-stage7b.json'));
const stage7bById=new Map(stage7b.rows.map(r=>[r.id,r]));
assert.equal(stage7bById.size,118);
assert.equal(stage7b.rows.filter(r=>r.status==='revised').length,15);
assert.equal(stage7b.rows.filter(r=>r.status==='retained_after_internal_read').length,103);
for(const id of stage7bById.keys())assert(!stage7aById.has(id),id);
const stage7g=JSON.parse(read('docs/review-stage7g.json'));
const stage7gById=new Map(stage7g.rows.map(r=>[r.id,r]));
assert.equal(stage7gById.size,200);
assert.equal(stage7g.rows.filter(r=>r.status==='revised').length,29);
assert.equal(stage7g.rows.filter(r=>r.status==='retained_after_internal_read').length,171);
for(const id of stage7gById.keys())assert(!stage7aById.has(id)&&!stage7bById.has(id),id);
const stage7d=JSON.parse(read('docs/review-stage7d.json'));
const stage7dById=new Map(stage7d.rows.map(r=>[r.id,r]));
assert.equal(stage7dById.size,100);
assert.equal(stage7d.rows.filter(r=>r.status==='revised').length,23);
assert.equal(stage7d.rows.filter(r=>r.status==='retained_after_internal_read').length,77);
for(const id of stage7dById.keys())assert(!stage7aById.has(id)&&!stage7bById.has(id)&&!stage7gById.has(id),id);
const stage7e=JSON.parse(read('docs/review-stage7e.json'));
const stage7eById=new Map(stage7e.rows.map(r=>[r.id,r]));
assert.equal(stage7eById.size,100);
assert.equal(stage7e.rows.filter(r=>r.status==='revised').length,21);
assert.equal(stage7e.rows.filter(r=>r.status==='retained_after_internal_read').length,79);
for(const id of stage7eById.keys())assert(!stage7aById.has(id)&&!stage7bById.has(id)&&!stage7gById.has(id)&&!stage7dById.has(id),id);
const stage7st=JSON.parse(read('docs/review-stage7st.json'));
const stage7stById=new Map(stage7st.rows.map(r=>[r.id,r]));
assert.equal(stage7stById.size,80);
assert.equal(stage7st.rows.filter(r=>r.status==='revised').length,23);
assert.equal(stage7st.rows.filter(r=>r.status==='retained_after_internal_read').length,57);
for(const id of stage7stById.keys())assert(!stage7aById.has(id)&&!stage7bById.has(id)&&!stage7gById.has(id)&&!stage7dById.has(id)&&!stage7eById.has(id),id);
const stage7z=JSON.parse(read('docs/review-stage7z.json'));
const stage7h=JSON.parse(read('docs/review-stage7h.json'));
const stage7th=JSON.parse(read('docs/review-stage7th.json'));
const stage7i=JSON.parse(read('docs/review-stage7i.json'));
const stage7ia=JSON.parse(read('docs/review-stage7ia.json'));
const stage7ib=JSON.parse(read('docs/review-stage7ib.json'));
const stage7ig=JSON.parse(read('docs/review-stage7ig.json'));
const stage7id=JSON.parse(read('docs/review-stage7id.json'));
const stage7ie=JSON.parse(read('docs/review-stage7ie.json'));
const stage7ById=new Map([...stage7aById,...stage7bById,...stage7gById,...stage7dById,...stage7eById,...stage7stById]);
for(const [station,ledger,expectedRevised] of [['desc',stage7z,23],['nar',stage7h,28],['par',stage7th,53],['coh',stage7i,45],['read',stage7ia,43],['sum',stage7ib,41],['the',stage7ig,50],['news',stage7id,36],['crit',stage7ie,33]]){
 const byId=new Map(ledger.rows.map(r=>[r.id,r]));
 const expectedRows=modules.find(m=>m.id===station).items.length;
 assert.equal(ledger.rows.length,expectedRows);
 assert.equal(byId.size,expectedRows);
 assert.equal(ledger.rows.filter(r=>r.status==='revised').length,expectedRevised);
 assert.equal(ledger.rows.filter(r=>r.status==='retained_after_internal_read').length,expectedRows-expectedRevised);
 assert(modules.find(m=>m.id===station).items.every((q,i)=>byId.has(station+'-'+i)));
 for(const [id,r] of byId){assert(!stage7ById.has(id),id);stage7ById.set(id,r);}
}
assert.equal(stage7ById.size,1500);
assert(modules.find(m=>m.id==='dia').items.every((q,i)=>stage7ById.has('dia-'+i)));
assert(modules.find(m=>m.id==='com').items.every((q,i)=>stage7ById.has('com-'+i)));
assert(modules.find(m=>m.id==='var').items.every((q,i)=>stage7ById.has('var-'+i)));
assert(modules.find(m=>m.id==='lex').items.every((q,i)=>stage7ById.has('lex-'+i)));
assert(modules.find(m=>m.id==='edit').items.every((q,i)=>stage7ById.has('edit-'+i)));

const stage8e2a=JSON.parse(read('docs/review-stage8e2a.json'));
const e8e2ById=new Map(stage8e2a.rows.map(r=>[r.id,r]));
assert.equal(e8e2ById.size,19);
const stage8e2b=JSON.parse(read('docs/review-stage8e2b.json'));
const e8e2bById=new Map(stage8e2b.rows.map(r=>[r.id,r]));
assert.equal(e8e2bById.size,116);
const activeById7=new Map(modules.flatMap(m=>m.items.map((q,i)=>[m.id+'-'+i,q])));

/* Preserve Stage 7 historical snapshots; apply documented Stage 8 changes in sequence. */
const stage8a=JSON.parse(read('docs/review-stage8a.json'));
const stage8a2=JSON.parse(read('docs/review-stage8a2.json'));
const stage8a3=JSON.parse(read('docs/review-stage8a3.json'));
const stage8b1=JSON.parse(read('docs/review-stage8b1.json'));
const stage8aById=new Map(stage8a.changes.map(r=>[r.id,r]));
const stage8a2ById=new Map(stage8a2.rows.map(r=>[r.id,r]));
const stage8a3ById=new Map(stage8a3.rows.map(r=>[r.id,r]));
const stage8b2=JSON.parse(read('docs/review-stage8b2.json'));
const stage8b3=JSON.parse(read('docs/review-stage8b3.json'));
const stage8g1a=JSON.parse(read('docs/review-stage8g1a.json'));
const stage8g1b=JSON.parse(read('docs/review-stage8g1b.json'));
const stage8g2a=JSON.parse(read('docs/review-stage8g2a.json'));
const stage8g2b=JSON.parse(read('docs/review-stage8g2b.json'));
const stage8g2c=JSON.parse(read('docs/review-stage8g2c.json'));
const stage8g2d=JSON.parse(read('docs/review-stage8g2d.json'));
const stage8g2e=JSON.parse(read('docs/review-stage8g2e.json'));
const stage8g2f=JSON.parse(read('docs/review-stage8g2f.json'));
const stage8g2fById=new Map(stage8g2f.rows.map(r=>[r.id,r]));
assert.equal(stage8g2fById.size,280);
const stage8g2g=JSON.parse(read('docs/review-stage8g2g.json'));
const stage8g2gById=new Map(stage8g2g.rows.map(r=>[r.id,r]));
assert.equal(stage8g2gById.size,190);
const stage8d2=JSON.parse(read('docs/review-stage8d2.json'));
const stage8d2ById=new Map(stage8d2.records.flatMap(e=>e.directExercises).map(r=>[r.id,r]));
assert.equal(stage8d2ById.size,52);
const stage8g2eById=new Map(stage8g2e.rows.map(r=>[r.id,r]));
assert.equal(stage8g2eById.size,250);
const stage8g2dById=new Map(stage8g2d.rows.map(r=>[r.id,r]));
assert.equal(stage8g2dById.size,200);
const stage8g2cById=new Map(stage8g2c.rows.map(r=>[r.id,r]));
assert.equal(stage8g2cById.size,180);
const stage8g2bById=new Map(stage8g2b.rows.map(r=>[r.id,r]));
assert.equal(stage8g2bById.size,200);
const stage8g2aById=new Map(stage8g2a.rows.map(r=>[r.id,r]));
assert.equal(stage8g2aById.size,200);
const stage8g1bById=new Map(stage8g1b.rows.map(r=>[r.id,r]));
assert.equal(stage8g1bById.size,104);
const stage8g1aById=new Map(stage8g1a.rows.map(r=>[r.id,r]));
assert.equal(stage8g1aById.size,134);
const stage8b3ById=new Map(stage8b3.rows.map(r=>[r.id,r]));
assert.equal(stage8b3ById.size,52);
const snapshot8b=q=>({type:q.type,prompt:q.prompt,options:q.options,answer:q.answer,why:q.why,level:q.level});
const stage8b2ById=new Map(stage8b2.rows.map(r=>[r.id,r]));
assert.equal(stage8b2ById.size,20);
assert.deepEqual([...stage8b2ById.keys()],stage8b1.flags.narrativeMiddleWithOptionInPrompt);
const stage8b1ById=new Map(stage8b1.rows.map(r=>[r.id,r]));
assert.equal(stage8b1ById.size,stage8b1.rows.length);
assert.equal(stage8a3ById.size,stage8a3.rows.length);
assert.equal(stage8aById.size,stage8a.changes.length);
assert.equal(stage8a2ById.size,stage8a2.rows.length);
for(const id of [...stage8aById.keys(),...stage8a2ById.keys(),...stage8a3ById.keys(),...stage8b1ById.keys()])assert(stage7ById.has(id),id);

assert.equal(stage7aById.size,82);
assert.equal(stage7a.rows.filter(r=>r.status==='revised').length,14);
assert.equal(stage7a.rows.filter(r=>r.status==='retained_after_internal_read').length,68);
for(const [id,t] of stage7ById){
 const historical=align6e4.get(id);
 assert(historical&&historical.promptSnapshot===t.before.prompt&&JSON.stringify(historical.answerSnapshot)===JSON.stringify(t.before.answer),id);
 let expected=t.after;
 const s8a=stage8aById.get(id);
 if(s8a){
  assert.equal(JSON.stringify(expected.options),JSON.stringify(s8a.previous),id);
  assert.equal(expected.answer,s8a.answer,id);
  assert.equal(s8a.current.length,expected.options.length,id);
  assert.equal(s8a.current.filter(o=>o===expected.answer).length,1,id);
  assert(s8a.reason.trim(),id);
  expected={...expected,options:s8a.current};
 }
 const s8a2=stage8a2ById.get(id);
 if(s8a2){
  assert.equal(JSON.stringify(expected),JSON.stringify(s8a2.before),id);
  assert.equal(JSON.stringify({...expected,options:s8a2.after.options,why:s8a2.after.why}),JSON.stringify(s8a2.after),id);
  assert.equal(s8a2.after.options.length,expected.options.length,id);
  assert.equal(s8a2.after.options.filter(o=>o===expected.answer).length,1,id);
  assert(s8a2.note.trim(),id);
  expected=s8a2.after;
 }
 const s8a3=stage8a3ById.get(id);
 if(s8a3){
  assert.equal(JSON.stringify(expected),JSON.stringify(s8a3.before),id);
  assert.equal(JSON.stringify({...expected,options:s8a3.after.options}),JSON.stringify(s8a3.after),id);
  assert.equal(s8a3.after.options.length,expected.options.length,id);
  assert.equal(s8a3.after.options.filter(o=>o===expected.answer).length,1,id);
  assert(s8a3.note.trim(),id);
  expected=s8a3.after;
 }
 const s8b1=stage8b1ById.get(id);
 if(s8b1){
  assert.equal(expected.level,s8b1.beforeLevel,id);
  assert.equal(expected.prompt,s8b1.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8b1.answer),id);
  assert([1,2,3].includes(s8b1.afterLevel)&&s8b1.beforeLevel!==s8b1.afterLevel&&s8b1.note.trim(),id);
  expected={...expected,level:s8b1.afterLevel};
 }
 const s8b2=stage8b2ById.get(id);
 if(s8b2){
  assert.equal(JSON.stringify(snapshot8b(expected)),JSON.stringify(s8b2.before),id);
  assert.equal(s8b2.after.type,expected.type,id);
  assert.equal(s8b2.after.level,expected.level,id);
  assert.equal(s8b2.after.options.filter(o=>o===s8b2.after.answer).length,1,id);
  assert(s8b2.note.trim()&&!s8b2.independentReview,id);
  expected={...expected,...s8b2.after};
 }
 const s8b3=stage8b3ById.get(id);
 if(s8b3){
  assert.equal(JSON.stringify(snapshot8b(expected)),JSON.stringify(s8b3.before),id);
  assert.equal(s8b3.after.type,'order',id);
  assert.equal(s8b3.after.level,expected.level,id);
  assert.equal(s8b3.after.options.length,expected.options.length,id);
  assert.equal(JSON.stringify([...s8b3.after.options].sort()),JSON.stringify([...s8b3.after.answer].sort()),id);
  assert(s8b3.note.trim()&&!s8b3.independentReview,id);
  expected={...expected,...s8b3.after};
 }
 const s8g1a=stage8g1aById.get(id);
 if(s8g1a){
  assert.equal(expected.why,s8g1a.before,id);
  assert(s8g1a.after.trim()&&s8g1a.note.trim()&&!s8g1a.independentReview,id);
  expected={...expected,why:s8g1a.after};
 }
 const s8g1b=stage8g1bById.get(id);
 if(s8g1b){
  assert.equal(expected.why,s8g1b.before,id);
  assert(s8g1b.after.trim()&&s8g1b.note.trim()&&!s8g1b.independentReview,id);
  expected={...expected,why:s8g1b.after};
 }
 const s8g2a=stage8g2aById.get(id);
 if(s8g2a){
  assert.equal(expected.why,s8g2a.before,id);
  assert.equal(expected.prompt,s8g2a.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2a.answer),id);
  assert.equal(s8g2a.status==='revised',s8g2a.before!==s8g2a.after,id);
  assert(s8g2a.note.trim()&&!s8g2a.independentReview,id);
  expected={...expected,why:s8g2a.after};
 }
 const s8g2b=stage8g2bById.get(id);
 if(s8g2b){
  assert.equal(expected.why,s8g2b.before,id);
  assert.equal(expected.prompt,s8g2b.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2b.answer),id);
  assert.equal(s8g2b.status==='revised',s8g2b.before!==s8g2b.after,id);
  assert(s8g2b.note.trim()&&!s8g2b.independentReview,id);
  expected={...expected,why:s8g2b.after};
 }
 const s8g2c=stage8g2cById.get(id);
 if(s8g2c){
  assert.equal(expected.why,s8g2c.before,id);
  assert.equal(expected.prompt,s8g2c.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2c.answer),id);
  assert.equal(s8g2c.status==='revised',s8g2c.before!==s8g2c.after,id);
  assert(s8g2c.note.trim()&&!s8g2c.independentReview,id);
  expected={...expected,why:s8g2c.after};
 }
 const s8g2d=stage8g2dById.get(id);
 if(s8g2d){
  assert.equal(expected.why,s8g2d.before,id);
  assert.equal(expected.prompt,s8g2d.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2d.answer),id);
  assert.equal(s8g2d.status==='revised',s8g2d.before!==s8g2d.after,id);
  assert(s8g2d.note.trim()&&!s8g2d.independentReview,id);
  expected={...expected,why:s8g2d.after};
 }
 const s8g2e=stage8g2eById.get(id);
 if(s8g2e){
  assert.equal(expected.why,s8g2e.before,id);
  assert.equal(expected.prompt,s8g2e.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2e.answer),id);
  assert.equal(s8g2e.status==='revised',s8g2e.before!==s8g2e.after,id);
  assert(s8g2e.note.trim()&&!s8g2e.independentReview,id);
  expected={...expected,why:s8g2e.after};
 }
 const s8g2f=stage8g2fById.get(id);
 if(s8g2f){
  assert.equal(expected.why,s8g2f.before,id);
  assert.equal(expected.prompt,s8g2f.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2f.answer),id);
  assert.equal(s8g2f.status==='revised',s8g2f.before!==s8g2f.after,id);
  assert(s8g2f.note.trim()&&!s8g2f.independentReview,id);
  expected={...expected,why:s8g2f.after};
 }
 const s8g2g=stage8g2gById.get(id);
 if(s8g2g){
  assert.equal(expected.why,s8g2g.before,id);
  assert.equal(expected.prompt,s8g2g.prompt,id);
  assert.equal(JSON.stringify(expected.answer),JSON.stringify(s8g2g.answer),id);
  assert.equal(s8g2g.status==='revised',s8g2g.before!==s8g2g.after,id);
  assert(s8g2g.note.trim()&&!s8g2g.independentReview,id);
  expected={...expected,why:s8g2g.after};
 }
 const s8d2=stage8d2ById.get(id);
 if(s8d2){for(const k of ['prompt','options','answer','why'])assert.equal(JSON.stringify(expected[k]),JSON.stringify(s8d2.before[k]),id);expected={...expected,...s8d2.after};}
 const e8e2=e8e2ById.get(id);if(e8e2){assert.equal(expected.prompt,e8e2.before,id);assert(expected.type==='order'&&e8e2.note&&!e8e2.independentReview,id);expected={...expected,prompt:e8e2.after};}
 const e8e2b=e8e2bById.get(id);if(e8e2b){assert.equal(expected.prompt,e8e2b.before,id);assert(expected.type==='choice'&&e8e2b.note&&!e8e2b.independentReview,id);assert.equal(JSON.stringify(expected.answer),JSON.stringify(e8e2b.answer),id);expected={...expected,prompt:e8e2b.after};}
 assert.equal(JSON.stringify(activeById7.get(id)),JSON.stringify(expected),id);
 assert.equal(JSON.stringify(t.before.answer),JSON.stringify(t.after.answer),id);
 assert.equal(t.before.level,t.after.level,id);
 assert.equal(t.status==='revised',JSON.stringify(t.before)!==JSON.stringify(t.after),id);
 assert(t.note.trim()&&!t.independentReview,id);
}

for(const r of rows){
 const a=align6e4.get(r.id);
 const edit7=stage7ById.get(r.id);
 if(a){assert(r.prompt===(e8e2bById.get(r.id)?.after??e8e2ById.get(r.id)?.after??stage8d2ById.get(r.id)?.after.prompt??stage8b3ById.get(r.id)?.after.prompt??stage8b2ById.get(r.id)?.after.prompt??(edit7?edit7.after.prompt:a.promptSnapshot))&&r.specificSection===a.section&&r.specificSourceUrl===a.primaryUrl,r.id);assert.equal(JSON.stringify(activeAnswerById.get(r.id)),JSON.stringify(stage8b3ById.get(r.id)?.after.answer??stage8b2ById.get(r.id)?.after.answer??(edit7?edit7.after.answer:a.answerSnapshot)),r.id);assert(!a.independentReview&&a.note.trim(),r.id);}
 r.stage7Status=edit7?.status||'pending';r.stage7Note=edit7?.note||'';
 assert(a,r.id);
 r.alignment6e4=a?.status||'pending';r.alignment6e4Note=a?.note||'';r.alignment6e4Additional=a?.additional.map(e=>e.section+' — '+e.url)||[];
 const t=special6e4stById.get(r.id);
 r.special6e4stStatus=t?.status||'';r.special6e4stNote=t?.note||'';r.special6e4stUrl=t?.url||'';
 r.canonicalPrimary6e5=sourceFor6e5(r.specificSourceUrl);
 assert.equal(r.canonicalPrimary6e5,r.bibliography6eBook,r.id);
 r.canonicalSources6e5=[...new Set([r.canonicalPrimary6e5,...r.sourceIds.map(id=>id==='EE'?'EE-A':id),...a.additional.map(e=>sourceFor6e5(e.url)),...(t?[sourceFor6e5(t.url)]:[])])];
 assert(r.canonicalSources6e5.every(id=>canonicalById.has(id)),r.id);
 r.canonicalReferences6e5=r.canonicalSources6e5.map(id=>canonicalById.get(id).apa+' '+canonicalById.get(id).url);

}
assert.equal(usedUnifiedLinks.size,canonicalLinks.size);
// Stage 8E1a: audit drift without overwriting historical 5IB3/6E4 mappings.
const stage8e1a=JSON.parse(read('docs/review-stage8e1a.json'));
const e8ById=new Map(stage8e1a.rows.map(e=>[e.id,e]));
assert.equal(e8ById.size,1500);assert.equal(stage8e1a.rows.length,1500);
for(const r of rows){
 const e=e8ById.get(r.id),a=align6e4.get(r.id),q=activeById7.get(r.id);
 assert(e&&a&&q&&!e.independentReview,r.id);
 assert.equal(e.promptChanged,(e8e2ById.get(r.id)?.before??e8e2bById.get(r.id)?.before??q.prompt)!==a.promptSnapshot,r.id);
 assert.equal(e.answerChanged,JSON.stringify(q.answer)!==JSON.stringify(a.answerSnapshot),r.id);
 if(e.status==='mapping_refined_internal'){
  assert.equal(e.prompt,e8e2ById.get(r.id)?.before??e8e2bById.get(r.id)?.before??q.prompt,r.id);assert.equal(JSON.stringify(e.answer),JSON.stringify(q.answer),r.id);
  assert(e.topic&&e.goal&&e.section&&e.note&&canonicalLinks.has(e.url),r.id);
 }else assert.equal(e.status,e.promptChanged||e.answerChanged?'semantic_recheck_pending':'same_prompt_answer_as_6e4',r.id);
 r.mapping8eStatus=e.status;r.mapping8eTopic=e.topic||r.specificTopic;
 r.mapping8eGoal=e.goal||r.goal;r.mapping8eSection=e.section||r.specificSection;
 r.mapping8eUrl=e.url||r.specificSourceUrl;r.mapping8eNote=e.note||'';
}
assert.equal(stage8e1a.rows.filter(e=>e.promptChanged||e.answerChanged).length,149);
assert.equal(stage8e1a.rows.filter(e=>e.answerChanged).length,72);
assert.equal(stage8e1a.rows.filter(e=>e.status==='mapping_refined_internal').length,22);
// Stage 8E1b: second pass of the 127 pending changed pairs; preserve 8E1a ledger.
const stage8e1b=JSON.parse(read('docs/review-stage8e1b.json'));
const e8bById=new Map(stage8e1b.rows.map(e=>[e.id,e]));
assert.equal(e8bById.size,127);assert.equal(stage8e1b.rows.length,127);
for(const r of rows){
 const e=e8bById.get(r.id),prior=e8ById.get(r.id),q=activeById7.get(r.id);
 assert.equal(!!e,prior.status==='semantic_recheck_pending',r.id);
 r.mapping8eAdditional=[];
 r.mapping8eWordingFlag=false;
 if(!e)continue;
 assert.equal(e.prompt,e8e2ById.get(r.id)?.before??e8e2bById.get(r.id)?.before??q.prompt,r.id);
 assert.equal(JSON.stringify(e.answer),JSON.stringify(q.answer),r.id);
 assert.equal(e.section,r.specificSection,r.id);assert.equal(e.url,r.specificSourceUrl,r.id);
 assert(e.note&&!e.independentReview,r.id);
 assert.equal(e.orderTask,q.type==='order',r.id);
 assert.equal(e.wordingFlag,q.type==='order'&&/Σύνθεσε|Σχημάτισε/.test(e8e2ById.get(r.id)?.before??e8e2bById.get(r.id)?.before??q.prompt),r.id);
 assert(['goal_refined_internal','mapping_retained_internal'].includes(e.status),r.id);
 if(e.status==='goal_refined_internal'){assert(e.goal&&e.topic,r.id);r.mapping8eGoal=e.goal;r.mapping8eTopic=e.topic;}
 r.mapping8eStatus=e.status;r.mapping8eNote=e.note;r.mapping8eWordingFlag=e.wordingFlag&&!e8e2ById.has(r.id);
 r.mapping8eAdditional=(e.additional||[]).map(x=>{assert(canonicalLinks.has(x.url)&&x.section,r.id);return x.section+' — '+x.url;});
}
assert.equal(stage8e1b.rows.filter(e=>e.status==='goal_refined_internal').length,5);
assert.equal(rows.filter(r=>r.mapping8eStatus==='semantic_recheck_pending').length,0);
for(const r of rows){const e=e8e2bById.get(r.id);if(e){assert.equal(r.prompt,e.after,r.id);r.template8eStatus=e.status;r.template8eNote=e.note;}else{r.template8eStatus='';r.template8eNote='';}}
// Preserve historical evidence assertions above; expose the current prompts in the generated register.
const stage10c=JSON.parse(read('docs/review-stage10c.json'));
const stage10cById=new Map(stage10c.revisions.map(r=>[r.id,r]));
for(const r of rows){const patch=stage10cById.get(r.id);if(patch){if(patch.after.prompt){assert.equal(r.prompt,patch.before.prompt,r.id);r.prompt=patch.after.prompt;}r.stage10cStatus=patch.note;r.stage10cSources=patch.source_ids.map(id=>stage10c.sources[id].url).join(' | ');}}
const stage11a=JSON.parse(read('docs/review-stage11a.json'));
const stage11aById=new Map(stage11a.entries.map(r=>[r.id,r]));
for(const row of rows){const e=stage11aById.get(row.id);if(e){row.prompt=e.after.prompt;row.stage11aStatus=e.status;row.stage11aNote=e.reason;row.stage11aSource=e.after.source;row.stage11aSources=e.source_urls.join(' | ');}}
const stage11b=JSON.parse(read('docs/review-stage11b.json'));
const stage11bById=new Map(stage11b.entries.map(r=>[r.id,r]));
for(const row of rows){const e=stage11bById.get(row.id);if(e){row.prompt=e.after.prompt;row.stage11bStatus=e.status;row.stage11bNote=e.reason;row.stage11bSource=e.after.source;row.stage11bSources=e.source_urls.join(' | ');}}
const stage11c=JSON.parse(read('docs/review-stage11c.json'));
const stage11cEntries=stage11c.entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries);
const stage11cById=new Map(stage11cEntries.map(r=>[r.id,r]));
for(const row of rows){const e=stage11cById.get(row.id);if(e){row.prompt=e.after.prompt;row.stage11cStatus=e.status;row.stage11cNote=e.reason;row.stage11cSource=e.after.source;row.stage11cSources=e.source_urls.join(' | ');}}
const stage11d=JSON.parse(read('docs/review-stage11d.json'));
const stage11dEntries=stage11d.entry_files.flatMap(f=>JSON.parse(read('docs/'+f)).entries);
const stage11dById=new Map(stage11dEntries.map(r=>[r.id,r]));
for(const row of rows){const e=stage11dById.get(row.id);if(e){row.prompt=e.after.prompt;row.stage11dStatus=e.status;row.stage11dNote=e.reason;row.stage11dSource=e.after.source;row.stage11dSources=e.source_urls.join(' | ');}}
const columns={stage11dStatus:'Έλεγχος 11Δ',stage11dNote:'Παρατήρηση 11Δ',stage11dSource:'Ενεργή αναφορά 11Δ',stage11dSources:'Πηγές 11Δ',stage11cStatus:'Έλεγχος 11Γ',stage11cNote:'Παρατήρηση 11Γ',stage11cSource:'Ενεργή αναφορά 11Γ',stage11cSources:'Πηγές 11Γ',stage11bStatus:'Έλεγχος 11Β',stage11bNote:'Παρατήρηση 11Β',stage11bSource:'Ενεργή αναφορά 11Β',stage11bSources:'Πηγές 11Β',stage11aStatus:'Έλεγχος 11Α',stage11aNote:'Παρατήρηση 11Α',stage11aSource:'Ενεργή αναφορά 11Α',stage11aSources:'Πηγές 11Α',stage10cStatus:'Παρατήρηση στοχευμένου ελέγχου 10Γ',stage10cSources:'Πηγές 10Γ',id:'Κωδικός',station:'Σταθμός',domain:'Διδακτικό αντικείμενο',process:'Ενδεικτικές διαδικασίες οδηγιών (σε επίπεδο σταθμού)',goal:'Προτεινόμενος μαθησιακός στόχος',level:'Επίπεδο (προκαταρκτικό)',demand:'Ενδεικτική γνωστική απαίτηση',type:'Τύπος',folder:'Κωδικός φακέλου',folderTitle:'Τίτλος φακέλου',prompt:'Εκφώνηση',source:'Υφιστάμενη αναφορά (μη επαληθευμένη ανά άσκηση)',sourceIds:'Ταυτοποιημένες πηγές',sourceUrls:'Σύνδεσμοι πηγών',anchor:'Βασική πηγή σταθμού',chapter:'Ενότητα αναφοράς σταθμού',anchorUrl:'Σύνδεσμος βασικής πηγής',classification:'Μέθοδος αντιστοίχισης',linkStatus:'Κατάσταση βιβλιογραφικού ελέγχου',specificTopic:'Ειδικό διδακτικό αντικείμενο',specificSection:'Ειδική ενότητα αναφοράς',sectionStart:'Σελίδα έναρξης ενότητας (όχι θέση άσκησης)',specificSourceUrl:'Ψηφιακό αντίτυπο ειδικής πηγής',sectionEvidence:'Βάση και όρια ειδικής αντιστοίχισης',review:'Κατάσταση ανεξάρτητου ελέγχου',bibliography6eBook:'Ειδική βιβλιογραφική πηγή (6Ε)',bibliography6eStatus:'Επαλήθευση προορισμού / πίνακα περιεχομένων (6Ε)',original6eStatus:'Κατάσταση αρχικών αναφορών (6Ε)',originalPageVerified:'Αρχική σελιδοπαραπομπή επαληθευμένη ανά άσκηση',individualMappingVerified:'Ειδική αντιστοίχιση ανεξάρτητα επαληθευμένη',originalReferenceId:'Κωδικός αρχικής διατύπωσης 6Ε3',originalFragmentStatus:'Έλεγχος επιμέρους αναφορών 6Ε3',maronitisReview:'Έλεγχος συνάφειας Εγκολπίου 6Ε3',alignment6e4:'Εσωτερικός έλεγχος διδακτικής συνάφειας 6Ε4',alignment6e4Note:'Αιτιολόγηση και όρια 6Ε4',alignment6e4Additional:'Συμπληρωματικές πηγές 6Ε4',special6e4stStatus:'Ειδικός έλεγχος 6Ε4στ',special6e4stNote:'Όρια ειδικού ελέγχου 6Ε4στ',special6e4stUrl:'Πηγή ειδικού ελέγχου 6Ε4στ',canonicalPrimary6e5:'Κύρια βιβλιογραφική εγγραφή 6Ε5',canonicalSources6e5:'Κωδικοί ενοποιημένης βιβλιογραφίας 6Ε5',canonicalReferences6e5:'Ενοποιημένες βιβλιογραφικές εγγραφές 6Ε5',stage7Status:'Δεύτερη εσωτερική φιλολογική ανάγνωση',stage7Note:'Παρατήρηση δεύτερης ανάγνωσης',mapping8eStatus:'Κατάσταση επανελέγχου 8Ε1α',mapping8eTopic:'Ενεργό ειδικό αντικείμενο 8Ε1α',mapping8eGoal:'Ενεργός μαθησιακός στόχος 8Ε1α',mapping8eSection:'Ενεργή ενότητα αναφοράς 8Ε1α',mapping8eUrl:'Ενεργός σύνδεσμος 8Ε1α',mapping8eNote:'Αιτιολόγηση επανελέγχου 8Ε1',mapping8eAdditional:'Συμπληρωματικές πηγές 8Ε1β',mapping8eWordingFlag:'Εκφώνηση διάταξης προς αποσαφήνιση',template8eStatus:'Επανέλεγχος εξεταστικού προτύπου 8Ε2β',template8eNote:'Αιτιολόγηση επανελέγχου προτύπου 8Ε2β'};
const csv=v=>'"'+String(Array.isArray(v)?v.join(' | '):v??'').replaceAll('"','""')+'"';
const keys=Object.keys(columns), lines=[keys.map(k=>csv(columns[k])).join(','),...rows.map(r=>keys.map(k=>csv(r[k])).join(','))];
const summary={total:rows.length,stationCounts:Object.fromEntries(modules.map(m=>[m.id,m.items.length])),levelCounts:Object.fromEntries([1,2,3].map(l=>[l,rows.filter(r=>r.level===l).length])),identifiedSources:rows.filter(r=>r.sourceIds.length).length,unidentifiedSources:rows.filter(r=>!r.sourceIds.length).length,manuallyMappedSections:rows.filter(r=>r.specificSection).length,manuallyMappedByStation:{lex:rows.filter(r=>r.id.startsWith('lex-')&&r.specificSection).length,edit:rows.filter(r=>r.id.startsWith('edit-')&&r.specificSection).length,par:rows.filter(r=>r.id.startsWith('par-')&&r.specificSection).length,coh:rows.filter(r=>r.id.startsWith('coh-')&&r.specificSection).length,var:rows.filter(r=>r.id.startsWith('var-')&&r.specificSection).length,com:rows.filter(r=>r.id.startsWith('com-')&&r.specificSection).length,dia:rows.filter(r=>r.id.startsWith('dia-')&&r.specificSection).length,desc:rows.filter(r=>r.id.startsWith('desc-')&&r.specificSection).length,nar:rows.filter(r=>r.id.startsWith('nar-')&&r.specificSection).length,read:rows.filter(r=>r.id.startsWith('read-')&&r.specificSection).length,sum:rows.filter(r=>r.id.startsWith('sum-')&&r.specificSection).length,the:rows.filter(r=>r.id.startsWith('the-')&&r.specificSection).length,news:rows.filter(r=>r.id.startsWith('news-')&&r.specificSection).length,crit:rows.filter(r=>r.id.startsWith('crit-')&&r.specificSection).length},individuallyVerified:0,linkedFolders:rows.filter(r=>r.folder).length,sourceRegistry:refs,bibliography6e:{destinations:bibByUrl.size,htmlDestinations:bib6e.entries.filter(e=>!e.pages).length,pdfDestinations:bib6e.entries.filter(e=>e.pages).length,mappedHtmlRows:rows.filter(r=>r.bibliography6eStatus==='official_html_section_retrieved').length,mappedPdfRows:rows.filter(r=>r.bibliography6eStatus==='official_pdf_contents_visually_checked').length,originalReferenceStrings:new Set(rows.map(r=>r.source)).size,originalGuidanceRows:rows.filter(r=>r.sourceIds.includes('OD')).length,originalMaronitisRows:rows.filter(r=>r.sourceIds.includes('EG')).length,originalPagesIndividuallyVerified:0,individualMappingsIndependentlyVerified:0,originalReferenceAudit:original6e3.summary,alignmentReview6e4:{rows:align6e4.size,groups:review6e4a.summary.groups+review6e4b.summary.groups+review6e4c.summary.groups+review6e4d.summary.groups+review6e4e.summary.groups,statuses:Object.fromEntries([...new Set([...align6e4.values()].map(r=>r.status))].map(s=>[s,[...align6e4.values()].filter(r=>r.status===s).length])),additionalAnchors:[...align6e4.values()].filter(r=>r.additional.length).length,independentlyVerified:0,subcycles:{a:review6e4a.summary,b:review6e4b.summary,c:review6e4c.summary,d:review6e4d.summary,e:review6e4e.summary},special:special6e4st.summary},unified6e5:unified6e5.summary},stage7:{a:stage7a.summary,b:stage7b.summary,g:stage7g.summary,d:stage7d.summary,e:stage7e.summary,st:stage7st.summary,z:stage7z.summary,h:stage7h.summary,th:stage7th.summary,i:stage7i.summary,ia:stage7ia.summary,ib:stage7ib.summary,ig:stage7ig.summary,id:stage7id.summary,ie:stage7ie.summary,totalReviewed:stage7ById.size,independentlyVerified:0}};
summary.stage11a={reviewed:stage11a.entries.length,contentChanges:stage11a.entries.filter(e=>e.status==='content_and_source').length};
summary.stage11c={reviewed:stage11cEntries.length,contentChanges:stage11cEntries.filter(e=>e.status==='content_and_source').length,cumulativeReviewed:930};
summary.stage11d={reviewed:stage11dEntries.length,contentChanges:stage11dEntries.filter(e=>e.status==='content_and_source').length,cumulativeReviewed:1500,remaining:0};
summary.stage11b={reviewed:stage11b.entries.length,contentChanges:stage11b.entries.filter(e=>e.status==='content_and_source').length,cumulativeReviewed:400};
summary.stage10c={screened:rows.length,terms:stage10c.term_inventory.length,samples:stage10c.samples.length,revisions:stage10c.revisions.length};
summary.stage8e1a=stage8e1a.summary;
summary.stage8e1b=stage8e1b.summary;
summary.stage8e2a=stage8e2a.summary;
summary.stage8e2b=stage8e2b.summary;
assert.equal(rows.filter(r=>r.mapping8eWordingFlag).length,0);
mkdirSync(new URL('dist/',root),{recursive:true});
writeFileSync(new URL('dist/Logopoli_v1.0.2_curriculum.csv',root),'\uFEFF'+lines.join('\r\n')+'\r\n');
writeFileSync(new URL('dist/Logopoli_v1.0.2_curriculum.json',root),JSON.stringify({summary,rows},null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
