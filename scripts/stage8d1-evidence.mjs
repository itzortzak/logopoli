import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const html=read('index.html');
const data=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+read('content/v094.js')+'\n'+read('content/v095-review.js');
const {modules,packetById,review095}=runInNewContext(data+'\n;({modules,packetById,review095})');
const extract=(start,end)=>{let i=html.indexOf(start),j=html.indexOf(end,i);assert(i>=0&&j>i,start);return html.slice(i,j);};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {visual5ia3,packetGraphic,caseVisual5ia3,surveyGraphic094}=runInNewContext(
 extract('function packetGraphic(p)','function packetMaterial(p)')+'\n'+
 extract('const visual5ia3=','function readingMaterial095')+'\n'+
 extract('function surveyGraphic094(p)','function openPacket(id)')+'\n;({visual5ia3,packetGraphic,caseVisual5ia3,surveyGraphic094})',{esc});
const rows=modules.flatMap(m=>m.items.map((q,i)=>({id:m.id+'-'+i,q})));
const idsFor=(id,field)=>rows.filter(r=>r.q[field]===id).map(r=>r.id);
const evidence=[],numeric=[];
const firstNumbers={leisure:{labels:['Περίπατος','Ανάγνωση / μουσική','Ηλεκτρονικό παιχνίδι','Ξεκούραση'],values:[60,45,45,30],total:180,unit:'minutes',exercise:'crit-15',answer:'Ο περίπατος'},sport:{labels:['Ομαδικό παιχνίδι','Σκυταλοδρομία','Περίπατος'],values:[12,8,10],total:30,unit:'hypothetical_responses',exercise:'crit-16',answer:'Στο παράδειγμα, το ομαδικό παιχνίδι συγκεντρώνει τις περισσότερες δηλώσεις.'},nutrition:{labels:['Ποικιλία','Ενημέρωση για συστατικά','Προσιτές τιμές'],values:[11,9,10],total:30,unit:'hypothetical_responses',exercise:'crit-18',answer:'Η ποικιλία συγκεντρώνει 11 από τις 30 υποθετικές απαντήσεις.'}};
for(const p of Object.values(packetById).filter(p=>p.visual)){
 const graphic=packetGraphic(p),links=idsFor(p.id,'packet');
 assert(graphic.includes('role="img"')&&graphic.includes('aria-label="'+esc(p.alt)+'"'),p.id);
 assert.equal(links.length,8,p.id);
 const n=firstNumbers[p.id];
 if(n){
  assert.equal(n.values.reduce((a,b)=>a+b,0),n.total,p.id);
  for(let i=0;i<n.labels.length;i++){
   assert(graphic.includes('>'+esc(n.labels[i])+'</text>'),p.id);
   assert(graphic.includes('>'+n.values[i]+(n.unit==='minutes'?'΄':'')+'</text>'),p.id);
   assert(graphic.includes('width="'+(n.values[i]/Math.max(...n.values)*290)+'"'),p.id);
  }
  assert.equal(rows.find(r=>r.id===n.exercise).q.answer,n.answer,p.id);
  numeric.push({id:n.exercise,evidence:p.id,kind:n.unit,status:'matched'});
 }
 evidence.push({id:p.id,kind:n?'original_numeric_svg':'original_schematic_svg',label:'Γ',title:p.title,alt:p.alt,source:p.source,linkedExercises:links,numeric:n||null,review:'source_rendering_checked'});
}
for(const [id,v] of Object.entries(visual5ia3)){
 const p=packetById[id],graphic=caseVisual5ia3(id);
 assert(p&&v.alt.trim()&&v.title.trim(),id);
 assert(graphic.includes('role="img"')&&graphic.includes('aria-label="'+esc(v.alt)+'"'),id);
 assert(graphic.includes('Πρωτότυπη εκπαιδευτική προσομοίωση'),id);
 assert.equal(v.kind,p.survey?'Δ':'Γ',id);
 const links=idsFor(id,'caseId');
 assert(links.length>0,id);
 evidence.push({id:id+'-'+v.kind,folder:id,kind:'additional_schematic_svg',label:v.kind,title:v.title,alt:v.alt,source:p.source,linkedExercises:links,review:'source_rendering_checked'});
}
for(const p of Object.values(packetById).filter(p=>p.survey)){
 const s=p.survey,graphic=surveyGraphic094(p),links=idsFor(p.id,'caseId'),active=rows.filter(r=>r.q.caseId===p.id&&r.q.dataQuestion);
 assert.equal(s.n,30,p.id);assert.equal(s.labels.length,3,p.id);assert.equal(new Set(s.labels).size,3,p.id);assert.equal(s.values.length,3,p.id);
 assert(s.values.every(v=>Number.isInteger(v)&&v>=0&&v<=s.n),p.id);assert.equal(s.values.reduce((a,b)=>a+b,0),s.n,p.id);
 assert(p.context.includes('Υποθετική μικροέρευνα ('+s.n+' άτομα, μία επιλογή ανά άτομο): '+s.question),p.id);
 assert(graphic.includes(esc(s.question))&&graphic.includes('Υποθετικά δεδομένα για εκπαιδευτική χρήση. Μία επιλογή ανά άτομο.'),p.id);
 assert(graphic.includes('<th scope="col">Επιλογή</th>')&&graphic.includes('<th scope="col">Απαντήσεις</th>'),p.id);
 assert(graphic.includes('aria-label="'+esc('Υποθετική μικροέρευνα: '+s.question+' Σύνολο '+s.n+' απαντήσεις, μία επιλογή ανά άτομο.')+'"'),p.id);
 assert.equal((graphic.match(/aria-hidden="true"/g)||[]).length,3,p.id);
 for(let i=0;i<3;i++){assert(p.context.includes(s.labels[i]+': '+s.values[i]),p.id);assert(graphic.includes('<th scope="row">'+esc(s.labels[i])+'</th><td><strong>'+s.values[i]+'</strong>'),p.id);assert(graphic.includes('width:'+100*s.values[i]/s.n+'%'),p.id);}
 for(const {id,q} of active){
  const labels=[...q.prompt.matchAll(/«([^»]+)»/g)].map(m=>m[1]);let kind;
  if(id.startsWith('read-')){
   assert.equal(labels.length,2,id);const a=s.values[s.labels.indexOf(labels[0])],b=s.values[s.labels.indexOf(labels[1])];assert(Number.isInteger(a)&&Number.isInteger(b)&&a!==b,id);
   const winner=a>b?labels[0]:labels[1],diff=Math.abs(a-b);assert(q.answer.includes('«'+winner+'»'),id);assert(diff===1?q.answer.includes('μία περισσότερη απάντηση'):q.answer.includes(diff+' περισσότερες απαντήσεις'),id);kind='difference';
  }else if(id.startsWith('com-')){
   const max=Math.max(...s.values),winners=s.labels.filter((_,i)=>s.values[i]===max);assert(q.answer.includes('υποθετική')&&q.answer.includes(s.n+' ατόμων'),id);assert.equal(JSON.stringify([...q.answer.matchAll(/«([^»]+)»/g)].map(m=>m[1])),JSON.stringify(winners),id);assert(q.answer.includes(winners.length>1?'('+max+' απαντήσεις η καθεμία)':'('+max+')'),id);kind='caption';
  }else if(id.startsWith('crit-')){
   const value=s.values[s.labels.indexOf(labels[0])];assert(Number.isInteger(value)&&q.answer.includes(value+' από τα '+s.n+' άτομα'),id);kind='interpretation'; // Additional arithmetic and inference checks are in stage6-audit.mjs.
  }else assert.fail(id);
  numeric.push({id,evidence:p.id+'-Γ',kind,status:'matched'});
 }
 evidence.push({id:p.id+'-Γ',folder:p.id,kind:'hypothetical_survey_table',label:'Γ',title:s.question,source:p.source,linkedExercises:links,directNumericExercises:active.map(r=>r.id),numeric:{labels:s.labels,values:s.values,total:s.n},review:'source_rendering_checked'});
}
assert.equal(evidence.length,36);assert.equal(numeric.length,38);assert.equal(new Set(numeric.map(r=>r.id)).size,38);
assert.equal(rows.length,1500);assert.equal(rows.filter(r=>r.q.dataQuestion).length,35);
assert.equal(evidence.filter(e=>e.kind==='hypothetical_survey_table').length,20);
assert.equal(evidence.filter(e=>e.kind==='additional_schematic_svg').length,9);
assert.equal(evidence.filter(e=>e.kind==='hypothetical_survey_table'&&e.directNumericExercises.length>0).length,15);
const expected=['crit-19','desc-13'];for(const id of expected)assert(review095.reasons[id]?.some(x=>x.startsWith('v1.0-rc.1 / Στάδιο 6: 6Δ2:')),id);
for(const e of evidence){e.provenance={production:e.kind==='hypothetical_survey_table'?'structured_hypothetical_data':'inline_svg_generated_by_application',declaredStatus:'educational_simulation',thematicReference:e.source,rightsStatus:'creator_confirmation_pending',licence:null};}
const priorReport={scope:'Folder evidence only. Source and generated markup checks, plus provisional provenance classification. Not a visual screenshot review, independent pedagogical certification or clearance of rights. Mission and route visuals are excluded from counts.',summary:{evidence:36,originalFolderGraphics:7,additionalSchematics:9,surveyTables:20,numericVisuals:23,numericExercises:38,markedSurveyExercises:35,surveysWithDirectNumericExercises:15,originalGraphicLinks:56,additionalGraphicLinks:evidence.filter(e=>e.kind==='additional_schematic_svg').reduce((n,e)=>n+e.linkedExercises.length,0),surveyFolderLinks:evidence.filter(e=>e.kind==='hypothetical_survey_table').reduce((n,e)=>n+e.linkedExercises.length,0),targetedRevisions:expected.length,accessibleTableNames:20,provenanceEntries:evidence.length,rightsConfirmed:0,independentlyVerified:0},evidence,numeric};

/* 8D1: distinguish folder availability from direct pedagogical use. */
const explicit={
 language:['dia-13'],generations:['crit-14'],leisure:['crit-15'],sport:['crit-16'],
 health:['desc-13','crit-17'],nutrition:['crit-18'],laughter:['crit-19'],
 'c093-18-Γ':['desc-52'],'c093-19-Γ':['desc-53'],'c093-27-Γ':['desc-61'],
 'c093-29-Γ':['desc-63'],'c093-30-Γ':['desc-64'],'c094-11-Δ':['desc-85'],
 'c094-15-Δ':['desc-93'],'c094-16-Δ':['crit-65'],'c094-20-Δ':['desc-99']
};
const byId=new Map(rows.map(r=>[r.id,r.q]));
const findings={
 health:['crit-17: να αποσαφηνιστεί ο προσδιορισμός «αφίσα Β» ως η δεξιά αφίσα του Γ, για να διακρίνεται από το κείμενο Β.','the-12: η διαφήμιση Β και το οπτικό Γ παρέχουν συναφείς πληροφορίες· δεν αποτελεί αποκλειστικά οπτική άσκηση.'],
 'c093-29-Γ':['desc-63: να εξεταστεί αν ο «σαφέστερος διαχωρισμός» της ώρας και του τόπου αποδίδεται οπτικά επαρκώς ή αν τεκμηριώνεται κυρίως η μεγέθυνση.'],
 'c094-11-Δ':['desc-85: το υλικό των κουμπιών τεκμηριώνεται από το Α, όχι αποκλειστικά από τη σχηματική εικόνα. Να διατηρηθεί η διάκριση.']
};
const records=evidence.map(ev=>{
 const direct=ev.kind==='hypothetical_survey_table'?ev.directNumericExercises:explicit[ev.id];
 assert(Array.isArray(direct),ev.id);
 for(const id of direct)assert(ev.linkedExercises.includes(id),id);
 return {...ev,availableInFolder:ev.linkedExercises.length,directExerciseIds:direct,
 directExercises:direct.map(id=>({id,prompt:byId.get(id).prompt,answer:byId.get(id).answer,why:byId.get(id).why})),
 findings:findings[ev.id]||[],review:'source_and_link_inventory_only',screenshotReviewed:false};
});
const {missions,missionVisual,routes,routeArtwork}=runInNewContext(
 extract('const missionChoice=','function prepareMission')+'\n'+
 extract('function missionVisual(a,q)','function missionInput(a,q)')+'\n'+
 extract('const routes =','const routeById=')+'\n'+
 extract('function routeArtwork()','function routeStage(r)')+'\n;({missions,missionVisual,routes,routeArtwork})',{esc});
const art=missions.desc,museum=routes.find(r=>r.id==='museum');
assert.equal(Object.keys(missions).length,14);
assert.equal(routes.length,8);
const artMarkup=missionVisual({def:art,r:0,passed:false},art.rounds[0]);
const routeMarkup=routeArtwork();
assert(artMarkup.includes('role="img"')&&artMarkup.includes('aria-label=')&&artMarkup.includes('τοξωτή γέφυρα'),'mission-desc');
assert(routeMarkup.includes('role="img"')&&routeMarkup.includes('figcaption')&&routeMarkup.includes('κρήνη στο προσκήνιο'),'route-museum');
const altOf=s=>s.match(/<svg[^>]*aria-label="([^"]+)"/)?.[1];
const supplemental=[
 {id:'mission-desc-art',kind:'mission_schematic_svg',title:art.title,alt:altOf(artMarkup),directActivities:art.rounds.map((q,i)=>({id:'mission-desc-'+(i+1),prompt:q.prompt,answer:q.answer,why:q.why})),findings:['Στο πρώτο ερώτημα αναφέρεται κεραμοσκεπή, ενώ η σχηματική απόδοση και η περιγραφή δηλώνουν κόκκινη στέγη. Να εξεταστεί η ακρίβεια του ειδικότερου χαρακτηρισμού.','Στο δεύτερο ερώτημα αναφέρεται πέτρινη γέφυρα· το υλικό δεν τεκμηριώνεται αναμφίβολα από σχηματική απόδοση.'],review:'source_and_link_inventory_only',screenshotReviewed:false,rightsStatus:'creator_confirmation_pending'},
 {id:'route-museum-art',kind:'route_schematic_svg',title:'Πλατεία στο δειλινό',alt:altOf(routeMarkup),directActivities:[{id:'route-museum-1',...museum.stages[0]},{id:'route-museum-writing',prompt:museum.writing,criteria:museum.criteria}],relatedActivities:['route-museum-2','route-museum-3'],findings:[],review:'source_and_link_inventory_only',screenshotReviewed:false,rightsStatus:'creator_confirmation_pending'}
];
assert(supplemental.every(e=>e.alt),'supplemental alt');
const directIds=records.flatMap(e=>e.directExerciseIds);
assert.equal(records.length,36);assert.equal(supplemental.length,2);
assert.equal(directIds.length,52);assert.equal(new Set(directIds).size,52);
assert.equal(records.reduce((n,e)=>n+e.availableInFolder,0),537);
const report8d1={stage:'8Δ1',date:'2026-12-07',baseline:'b2f4bb0cfcc0bec48b615b5d4aab304b00c3ca7b',
 scope:'Απογραφή εκπαιδευτικών οπτικών τεκμηρίων στον κώδικα και έλεγχος συνδέσεων. Όχι οπτική επιθεώρηση στιγμιοτύπων ή πιστοποίηση δικαιωμάτων.',
 summary:{...priorReport.summary,folderEvidence:36,supplementalIllustrations:2,educationalEvidence:38,folderAssociations:537,directBankExercises:52,originalDirect:8,additionalDirect:9,surveyDirect:35,supplementalDirectActivities:4,missionCount:14,routeCount:8,screenshotReviewed:0},
 records,supplemental,
 interface:{missions:Object.entries(missions).map(([id,m])=>({id,visual:m.visual,category:m.visual==='art'?'educational_evidence':(['house','bridge','film','train','dialogue','paper','office','museum','scale'].includes(m.visual)?'interactive_representation':'progress_only')})),routes:routes.map(r=>({id:r.id,visual:r.id==='museum'?'route map + educational illustration':'route map'})),scope:'Χωριστή καταγραφή λειτουργικών αναπαραστάσεων· δεν προσμετρώνται στα 38 τεκμήρια. Ο τρισδιάστατος χάρτης πόλης, τα εικονίδια και οι λοιπές διακοσμήσεις εξαιρούνται από την απογραφή τεκμηρίων.'}
};
mkdirSync(new URL('dist/',root),{recursive:true});
writeFileSync(new URL('dist/Logopoli_v1.0-rc.1_stage8d1-evidence.json',root),JSON.stringify(report8d1,null,2)+'\n');
console.log(JSON.stringify(report8d1.summary,null,2));
