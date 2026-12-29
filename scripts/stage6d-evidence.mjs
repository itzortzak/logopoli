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
const report={scope:'Folder evidence only. Source and generated markup checks, plus provisional provenance classification. Not a visual screenshot review, independent pedagogical certification or clearance of rights. Mission and route visuals are excluded from counts.',summary:{evidence:36,originalFolderGraphics:7,additionalSchematics:9,surveyTables:20,numericVisuals:23,numericExercises:38,markedSurveyExercises:35,surveysWithDirectNumericExercises:15,originalGraphicLinks:56,additionalGraphicLinks:evidence.filter(e=>e.kind==='additional_schematic_svg').reduce((n,e)=>n+e.linkedExercises.length,0),surveyFolderLinks:evidence.filter(e=>e.kind==='hypothetical_survey_table').reduce((n,e)=>n+e.linkedExercises.length,0),targetedRevisions:expected.length,accessibleTableNames:20,provenanceEntries:evidence.length,rightsConfirmed:0,independentlyVerified:0},evidence,numeric};
mkdirSync(new URL('dist/',root),{recursive:true});writeFileSync(new URL('dist/Logopoli_v1.0.1-rc.1_stage6d-evidence.json',root),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary,null,2));
