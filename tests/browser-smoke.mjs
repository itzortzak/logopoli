import { chromium, firefox, webkit } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(new URL('../',import.meta.url).pathname);
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();const bytes=await readFile(p);res.setHeader('Content-Type',extname(p)==='.js'?'text/javascript; charset=utf-8':'text/html; charset=utf-8');res.end(bytes)}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const results=[];await mkdir(resolve(root,'dist/browser'),{recursive:true});
const engine=process.argv[2]||'chromium',type={chromium,firefox,webkit}[engine];
assert(type,'Unknown engine');
let browser;
try{
 browser=await type.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce',acceptDownloads:true});
 const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url())});
 const click=async s=>p.locator(s).click();const close=async()=>{if(await p.locator('#modal').evaluate(d=>d.open))await click('#close');};
 const check=async(s,v)=>assert.equal((await p.locator(s).textContent()).trim(),v);
 await p.goto(base+'/index.html');await check('#score','0/1500');assert.equal(await p.locator('#locations [data-id]').count(),14);results.push('initialisation');
 // Later editorial reviews intentionally supersede earlier snapshots. Keep the historical
 // ledgers immutable and compare active content with the latest documented values.
 const stage11a=JSON.parse(await readFile(resolve(root,'docs/review-stage11a.json'),'utf8'));
 const stage11b=JSON.parse(await readFile(resolve(root,'docs/review-stage11b.json'),'utf8'));
 const stage11c=JSON.parse(await readFile(resolve(root,'docs/review-stage11c.json'),'utf8'));
 const stage11cEntries=(await Promise.all(stage11c.entry_files.map(async f=>JSON.parse(await readFile(resolve(root,'docs',f),'utf8'))))).flatMap(r=>r.entries);
 const stage11d=JSON.parse(await readFile(resolve(root,'docs/review-stage11d.json'),'utf8'));
 const stage11dEntries=(await Promise.all(stage11d.entry_files.map(async f=>JSON.parse(await readFile(resolve(root,'docs',f),'utf8'))))).flatMap(r=>r.entries);
 const all11=[...stage11a.entries,...stage11b.entries,...stage11cEntries,...stage11dEntries];
 assert.equal(all11.length,1500);assert.equal(new Set(all11.map(r=>r.id)).size,1500);
 const current11=new Map(all11.map(r=>[r.id,r.after]));
 assert.equal(stage11cEntries.length,530);
 const latest=(id,key,fallback)=>current11.get(id)?.[key]??fallback;
 const stage10Expected=stage=>stage.map(r=>Object.fromEntries(Object.entries(r.after).map(([k,v])=>[k,latest(r.id,k,v)])));
 const stage10a=JSON.parse(await readFile(resolve(root,'docs/review-stage10a.json'),'utf8'));
 const actualStage10a=await p.evaluate(ids=>ids.map(id=>{const [m,i]=id.split('-');return modules.find(x=>x.id===m).items[Number(i)].options;}),stage10a.rows.map(r=>r.id));
 assert.deepEqual(actualStage10a,stage10a.rows.map(r=>latest(r.id,'options',r.after)));
 results.push('stage 10A active distractors');
 const stage10b=JSON.parse(await readFile(resolve(root,'docs/review-stage10b.json'),'utf8'));
 const actualStage10b=await p.evaluate(ids=>ids.map(id=>{const [m,i]=id.split('-');return modules.find(x=>x.id===m).items[Number(i)].options;}),stage10b.revisions.map(r=>r.id));
 assert.deepEqual(actualStage10b,stage10b.revisions.map(r=>latest(r.id,'options',r.after)));
 results.push('stage 10B active distractors');
 const stage10c=JSON.parse(await readFile(resolve(root,'docs/review-stage10c.json'),'utf8'));
 const changes10c=stage10c.revisions.map(r=>({id:r.id,keys:Object.keys(r.after)}));
 const readChanges=changes=>changes.map(({id,keys})=>{const [m,i]=id.split('-');const q=modules.find(x=>x.id===m).items[Number(i)];return Object.fromEntries(keys.map(k=>[k,q[k]]));});
 assert.deepEqual(await p.evaluate(readChanges,changes10c),stage10Expected(stage10c.revisions));
 results.push('stage 10C active terminology (latest reviewed values)');
 const changes11c=all11.map(r=>({id:r.id,keys:Object.keys(r.after)}));
 assert.deepEqual(await p.evaluate(readChanges,changes11c),all11.map(r=>r.after));
 results.push('stage 11C: all 1500 reviewed exercises match the active bank');


 await p.screenshot({path:resolve(root,'dist/browser/'+engine+'-desktop.png')});
 const bank=await p.evaluate(()=>modules.map(m=>({id:m.id,items:m.items.map(q=>({type:q.type,answer:q.answer}))})));
 async function solve(q){const a=Array.isArray(q.answer)?q.answer:[q.answer];for(const v of a){await p.locator('[data-opt]').filter({hasText:v}).evaluateAll((els,v)=>{const b=els.find(e=>e.textContent===v);if(!b)throw Error('Answer button not found');b.click()},v)}await click('#check');assert.match(await p.locator('#feedback').textContent(),/Σωστή απάντηση/);}
 for(const m of bank){await click('#locations [data-id="'+m.id+'"]');await click('[data-q="0"]');await solve(m.items[0]);await close();}
 await check('#score','14/1500');results.push('14 stations: answer and feedback');
 await click('#locations [data-id="lex"]');await click('[data-q="0"]');const wrong=await p.locator('[data-opt]').evaluateAll((els,a)=>els.find(e=>e.textContent!==a).dataset.opt,bank[0].items[0].answer);await click('[data-opt="'+wrong+'"]');await click('#check');assert.match(await p.locator('#feedback').textContent(),/Χρειάζεται επανεξέταση/);await click('#retry');await solve(bank[0].items[0]);await close();await check('#score','14/1500');results.push('wrong answer, retry, no duplicate scoring');
 const order=bank.flatMap(m=>m.items.map((q,i)=>({...q,i,id:m.id}))).find(q=>q.type==='order'&&q.i>0);
 await click('#locations [data-id="'+order.id+'"]');await click('[data-q="'+order.i+'"]');await p.locator('[data-opt]').first().click();await click('[data-remove="0"]');await solve(order);await close();results.push('order and undo');
 await click('#locations [data-id="lex"]');await p.locator('#level').selectOption('1');await p.locator('#unsolved').check();assert(await p.locator('#banklist [data-q]').count()>0);await click('#random');assert(await p.locator('#check').isVisible());await close();results.push('level and unsolved filters');
 await click('#locations [data-id="lex"]');await click('#write');await p.locator('#draft').fill('Δοκιμαστικό κείμενο χωρίς προσωπικά δεδομένα.');await click('#saveText');await close();await p.reload();await check('#score','15/1500');await check('#written','1/14');results.push('reload persistence and writing');
 await click('#corpus');assert.equal(await p.locator('[data-packet]:visible').count(),57);await p.locator('#folderKind095').selectOption('data');assert.equal(await p.locator('[data-packet]:visible').count(),20);await p.locator('#folderSearch095').fill('αποκλειστικη ανυπαρκτη αναζητηση');assert.equal(await p.locator('[data-packet]:visible').count(),0);await p.locator('#folderSearch095').fill('');await click('[data-packet="c094-01"]');assert.equal(await p.locator('.survey094 tbody tr').count(),3);assert(await p.locator('.reading095 article').count()>=2);await click('#readingSize095');assert.equal(await p.locator('#readingSize095').getAttribute('aria-pressed'),'true');await click('#packetStart');assert(await p.locator('#check').isVisible());await close();await p.reload();assert.equal(await p.locator('#readingSize095').getAttribute('aria-pressed'),'true');results.push('folder filter, text, graph, font preference');
 await click('#teacher');await click('#tNew');await p.locator('#tTitle').fill('Δοκιμαστικό σχέδιο');await p.locator('#tN').fill('3');await click('#tRandom');await click('#tStore');assert.match(await p.locator('#mtitle').textContent(),/Δοκιμαστικό σχέδιο/);await close();await p.reload();await click('#teacher');await click('#tPlans');assert.equal(await p.locator('[data-tplan]').count(),1);await close();results.push('teacher plan and persistence');
 await click('#workshop');assert.equal(await p.locator('[data-ws]').count(),7);await p.locator('[data-ws]').first().click();assert(await p.locator('#mbody').textContent());await close();await click('#routes');assert.equal(await p.locator('[data-route]').count(),8);await p.locator('[data-route]').first().click();await click('#routeGo');assert(await p.locator('#mbody').textContent());await close();results.push('writing workshop and thematic routes entry');
 // 5TH: exercise every thematic route, including an honest incomplete self-assessment.
 const routeDefs=await p.evaluate(()=>routes.map(r=>({id:r.id,stages:r.stages.map(s=>s.answer)})));
 assert.equal(routeDefs.length,8);
 for(const r of routeDefs){
  await click('#routes');await click('[data-route="'+r.id+'"]');await click('#routeGo');
  for(const answer of r.stages){
   await p.locator('[data-ropt]').evaluateAll((buttons,answer)=>{const b=buttons.find(b=>b.textContent===answer);if(!b)throw Error('Missing route answer');b.click()},answer);
   await click('#routeCheck');assert.match(await p.locator('#routeFeedback').textContent(),/Σωστά/);await click('#routeCheck');
  }
  await p.locator('#routeDraft').fill('Δοκιμαστικό κείμενο για λειτουργικό έλεγχο.');
  assert(await p.locator('#routeFinish').isDisabled());
  await p.locator('[data-rcheck]').first().check();
  await p.locator('#routeReflection').fill('Χρειάζεται πληρέστερη τεκμηρίωση και αναθεώρηση.');
  assert(await p.locator('#routeFinish').isEnabled());await click('#routeFinish');
  assert.match(await p.locator('#mbody').textContent(),/1\/3 κριτήρια σημειωμένα/);
  await click('#routeRevise');assert.equal(await p.locator('#routeReflection').inputValue(),'Χρειάζεται πληρέστερη τεκμηρίωση και αναθεώρηση.');await close();
 }
 await check('#routeScore','8/8');await p.reload();await check('#routeScore','8/8');
 results.push('5TH: 8 routes, 24 stages, self-assessment and persistence');
 // Exercise all seven workshop scenarios through their eight writing stages.
 const writingIds=await p.evaluate(()=>workshopScenarios.map(s=>s.id));
 assert.equal(writingIds.length,7);
 for(const id of writingIds){
  await click('#workshop');await click('[data-ws="'+id+'"]');
  for(let stage=0;stage<4;stage++){
   const fields=p.locator('[data-wsf]');for(let i=0;i<await fields.count();i++)await fields.nth(i).fill('Δοκιμαστικός σχεδιασμός για λειτουργικό έλεγχο.');
   await click('#wsNext');
  }
  await click('#wsNext');assert.match(await p.locator('#wsStatus').textContent(),/Σύνταξε πρώτα/);
  await p.locator('#wsDraft').fill('Αρχική μορφή δοκιμαστικού κειμένου.');await click('#wsNext');
  await p.locator('[data-wse]').first().check();await click('#wsNext');
  assert.equal(await p.locator('#wsFinal').inputValue(),'Αρχική μορφή δοκιμαστικού κειμένου.');
  await p.locator('#wsFinal').fill('Αναθεωρημένη μορφή δοκιμαστικού κειμένου.');await click('#wsNext');
  await click('#wsNext');assert.match(await p.locator('#wsStatus').textContent(),/αναστοχασμό/);
  await p.locator('[data-wsf="reflection"]').fill('Ενδεικτικός αναστοχασμός για δοκιμή.');
  await p.locator('[data-wsc]').first().check();await click('#wsNext');
  assert.match(await p.locator('#mbody').textContent(),/Ολοκληρωμένες εργασίες/);await close();
 }
 await check('#workshopScore','7/7');await p.reload();await check('#workshopScore','7/7');
 results.push('5TH: all 7 workshops, 8 stages, revision and persistence');

 const missionIds=bank.map(m=>m.id);
 for(const id of missionIds){await click('#locations [data-id="'+id+'"]');await click('#missionStart');let rounds=0;while(await p.locator('#missionCheck').count()){const progress=p.getByRole('progressbar',{name:'Πρόοδος αποστολής'});assert.equal(await progress.count(),1,id);assert.equal(Number(await progress.getAttribute('aria-valuenow')),rounds,id);const q=await p.evaluate(()=>missionRun.def.rounds[missionRun.r]);if(q.kind==='match'||q.kind==='sort'){for(let i=0;i<q.rows.length;i++){await click('[data-row="'+i+'"]');const cat=await p.evaluate(v=>missionRun.categories.indexOf(v),q.rows[i][1]);await click('[data-cat="'+cat+'"]')}}else if(q.kind==='edit'){for(const i of q.answer)await click('[data-token="'+i+'"]')}else{for(const v of Array.isArray(q.answer)?q.answer:[q.answer]){const k=await p.evaluate(v=>missionRun.options.indexOf(v),v);await click('[data-mopt="'+k+'"]')}}await click('#missionCheck');assert.match(await p.locator('#mbody .feedback').textContent(),/Σωστή λύση/);await click('#missionContinue');assert(++rounds<10)}assert(await p.locator('#doneCity').isVisible());await click('#doneCity');}await check('#missionScore','14/14');results.push('all 14 local missions');
 await p.locator('#map').focus();await click('#home');await p.locator('#map').focus();const before=await p.evaluate(()=>[player.x,player.z]);await p.keyboard.press('ArrowUp');const after=await p.evaluate(()=>[player.x,player.z]);assert.notDeepEqual(before,after);await p.locator('#help').focus();await p.keyboard.press('ArrowDown');assert.deepEqual(await p.evaluate(()=>[player.x,player.z]),after);await p.keyboard.press('Enter');assert(await p.locator('#modal').evaluate(d=>d.open));await p.keyboard.press('Escape');assert.equal(await p.locator('#modal').evaluate(d=>d.open),false);assert.equal(await p.evaluate(()=>document.activeElement.id),'help');results.push('keyboard movement, Escape, focus restoration');
 const dl=p.waitForEvent('download');await click('#report');await click('#export');assert.match((await dl).suggestedFilename(),/logopoli/);await close();results.push('report download');
 await p.setViewportSize({width:390,height:844});await p.reload();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await click('#corpus');assert(await p.evaluate(()=>document.querySelector('#modal').scrollWidth<=document.querySelector('#modal').clientWidth+2));await p.screenshot({path:resolve(root,'dist/browser/'+engine+'-mobile.png')});await close();results.push('390px layout');
 // 6D5: test whether text extends outside the viewBox (not a subjective visual inspection).
 const checkSvgText=async(svg,id)=>{const clipped=await svg.evaluate(el=>{const vb=el.viewBox.baseVal;return [...el.querySelectorAll('text')].filter(n=>{const b=n.getBBox();return b.x<vb.x-2||b.y<vb.y-2||b.x+b.width>vb.x+vb.width+2||b.y+b.height>vb.y+vb.height+2}).map(n=>n.textContent)});assert.deepEqual(clipped,[],id+' SVG text bounds');};
 const checkReadableSvg=async(svg,id)=>{const metrics=await svg.evaluate(el=>{const box=el.parentElement;box.scrollLeft=box.scrollWidth;const result={width:el.getBoundingClientRect().width,client:box.clientWidth,scroll:box.scrollWidth,end:box.scrollLeft,tab:box.tabIndex,role:box.getAttribute('role')};box.scrollLeft=0;return result});assert(metrics.width>=639,id+' original SVG scale');assert.equal(metrics.tab,0,id+' keyboard focus');assert.equal(metrics.role,'region',id);if(metrics.scroll>metrics.client+2)assert(metrics.end>0,id+' horizontal scrolling');};
 // 5H: render every visual folder and survey at mobile size.
 const visualPackets=await p.evaluate(()=>textPackets.map(({id,alt})=>({id,alt})));
 assert.equal(visualPackets.length,7);
 for(const {id,alt} of visualPackets){
  await p.evaluate(id=>openPacket(id),id);
  const svg=p.locator('.packetfigure svg');
  assert.equal(await svg.count(),1,id);
  assert.equal(await svg.getAttribute('aria-label'),alt,id);
  assert((await p.locator('.packetfigure figcaption').textContent()).includes(alt),id);
  await checkSvgText(svg,id);
  await p.locator('.packetfigure').screenshot({path:resolve(root,'dist/browser/'+engine+'-'+id+'-visual.png')});
  await checkReadableSvg(svg,id);
  await close();
 }
 const surveyPackets=await p.evaluate(()=>Object.values(bank094.cases).map(({id,survey})=>({id,survey})));
 assert.equal(surveyPackets.length,20);
 for(const {id,survey:s} of surveyPackets){
  await p.evaluate(id=>openPacket(id),id);
  const table=p.locator('.survey094 table');
  assert.equal(await table.count(),1,id);
  assert((await p.locator('.survey094 figcaption').textContent()).includes(s.question),id);
  const name='Υποθετική μικροέρευνα: '+s.question+' Σύνολο '+s.n+' απαντήσεις, μία επιλογή ανά άτομο.';
  assert.equal(await p.getByRole('table',{name,exact:true}).count(),1,id);
  assert.equal(await table.locator('th[scope="col"]').count(),2,id);
  assert.equal(await table.locator('th[scope="row"]').count(),3,id);
  assert.equal(await table.locator('.survey-bar[aria-hidden="true"]').count(),3,id);
  await p.locator('.survey094').screenshot({path:resolve(root,'dist/browser/'+engine+'-'+id+'-table.png')});
  const actual=await table.locator('tbody tr').evaluateAll(rows=>rows.map(r=>({label:r.querySelector('th').textContent,value:Number(r.querySelector('strong').textContent),width:parseFloat(r.querySelector('.survey-bar').style.width)})));
  assert.equal(actual.length,s.labels.length,id);
  for(const [i,row] of actual.entries()){
   assert.equal(row.label,s.labels[i],id);assert.equal(row.value,s.values[i],id);
   assert(Math.abs(row.width-100*s.values[i]/s.n)<0.001,id);
  }
  assert(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+2),id);
  await close();
 }
 results.push('5H: all 7 visual folders and 20 survey tables rendered at 390px');
 // 5I: all paired-text folders are available and a linked exercise carries its context.
 const pairedPackets=await p.evaluate(()=>Object.values(bank093.cases).map(({id,title})=>({id,title})));
 assert.equal(pairedPackets.length,30);
 for(const {id,title} of pairedPackets){
  await p.evaluate(id=>openPacket(id),id);
  assert.equal(await p.locator('.reading095 article').count(),2,id);
  assert.equal((await p.locator('#mtitle').textContent()).trim(),title,id);
  assert(await p.locator('[data-pq]').count()>0,id);
  await click('#packetStart');
  assert.equal(await p.locator('.reading095 article').count(),2,id);
  assert(await p.locator('#check').isVisible(),id);
  await close();
 }
 const writingModules=await p.evaluate(()=>modules.map(m=>({id:m.id,prompt:m.open,criteria:m.criteria})));
 assert.equal(writingModules.length,14);
 for(const m of writingModules){
  await click('#locations [data-id="'+m.id+'"]');await click('#write');
  assert.equal((await p.locator('.question').textContent()).trim(),m.prompt,m.id);
  assert((await p.locator('#mbody').textContent()).includes(m.criteria),m.id);
  assert(await p.locator('#draft').isVisible(),m.id);
  if(m.id==='read')assert.match(m.prompt,/Διάβασε το απόσπασμα:.*Η αμοιβαία προσοχή/);
  await close();
 }
 results.push('5I: all 30 paired-text folders and 14 short writing tasks');
 // 5IA3: nine new visual exhibits in folders, exercises and teacher materials.
 const visualCases=await p.evaluate(()=>Object.entries(visual5ia3).map(([id,v])=>{
  const n=packetLinks[id].findIndex(({m,i})=>review095.reasons[m.id+'-'+i]?.some(x=>x.startsWith('v1.0-rc.1 / Οριζόντιος έλεγχος 5ΙΑ3:')));
  return {id,alt:v.alt,kind:v.kind,n};
 }));
 assert.equal(visualCases.length,9);
 await click('#corpus');
 await p.locator('#folderSearch095').fill('');
 await p.locator('#folderKind095').selectOption('schematic');
 assert.match(await p.locator('#folderCount095').textContent(),/^9 \/ 57/);
 await p.locator('#folderKind095').selectOption('all');
 await close();

 for(const {id,alt,kind,n} of visualCases){
  assert(n>=0,id);await p.evaluate(id=>openPacket(id),id);
  const fig=p.locator('.casevisual5ia3'),svg=fig.locator('svg');
  assert.equal(await fig.count(),1,id);
  assert.equal(await svg.getAttribute('aria-label'),alt,id);
  assert((await fig.locator('figcaption').textContent()).includes('Τεκμήριο '+kind),id);
  assert((await fig.locator('figcaption').textContent()).includes('Πρωτότυπη εκπαιδευτική προσομοίωση'),id);
  await checkReadableSvg(svg,id);
  if(kind==='Δ')assert.equal(await p.locator('.survey094').count(),1,id);
  await checkSvgText(svg,id);
  await fig.screenshot({path:resolve(root,'dist/browser/'+engine+'-'+id+'-visual.png')});
  await click('[data-pq="'+n+'"]');
  assert.equal(await p.locator('.casevisual5ia3 svg').getAttribute('aria-label'),alt,id);
  const q=await p.evaluate(()=>({answer:current.items[idx].answer,teacher:tMaterial(current.items[idx])}));
  assert(q.teacher.includes('data-casevisual="'+id+'"'),id);
  await p.locator('[data-opt]').evaluateAll((buttons,answer)=>{const b=buttons.find(b=>b.textContent===answer);if(!b)throw Error('Missing visual activity answer');b.click()},q.answer);
  await click('#check');assert.match(await p.locator('#feedback').textContent(),/Σωστή απάντηση/);
  await close();
 }
 results.push('5IA3: all nine new visual exhibits, linked tasks, teacher material and mobile screenshots');
 // 6D5: exercise the 36 folder exhibits at narrow phone width; this is a layout/markup check only.
 await p.setViewportSize({width:320,height:780});
 const exhibitIds=[...new Set([...visualPackets.map(x=>x.id),...surveyPackets.map(x=>x.id),...visualCases.map(x=>x.id)])];
 let exhibits=0;
 for(const id of exhibitIds){
  await p.evaluate(id=>openPacket(id),id);
  const figures=p.locator('#mbody .packetfigure, #mbody .survey094');
  for(const fig of await figures.all()){
   assert(await fig.evaluate(e=>e.getBoundingClientRect().width>0&&e.scrollWidth<=e.clientWidth+2),id+' figure horizontal overflow');
   assert(await fig.locator('figcaption').count()===1,id);
   if(await fig.locator('svg').count())await checkReadableSvg(fig.locator('svg'),id);
   exhibits++;
  }
  await close();
 }
 assert.equal(exhibits,36);
 await p.setViewportSize({width:390,height:844});
 results.push('6D5: 36 folder exhibits at 320px, semantic tables and SVG text bounds');
 // 8D5b: inspect actual text bounds relative to adjacent chart bars, not just the viewBox.
 const checkChartLabels=async(svg,id)=>{if(!['nutrition','leisure','sport'].includes(id))return;const gaps=await svg.evaluate(el=>[...el.querySelectorAll('text[x="18"]')].map(e=>260-e.getBBox().x-e.getBBox().width));assert(gaps.length>=3,id);assert(gaps.every(g=>g>=6),id+' label overlaps bar: '+gaps);};
 for(const {id} of [...visualPackets,...visualCases]){
  await p.evaluate(id=>openPacket(id),id);
  const fig=p.locator('.packetfigure'),svg=fig.locator('svg'),fit=fig.locator('.visual-fit input');
  await checkChartLabels(svg,id);await fit.check();
  assert(await svg.evaluate(el=>el.getBoundingClientRect().width<=el.parentElement.clientWidth+2),id+' complete mobile overview');
  await svg.screenshot({path:resolve(root,'dist/browser/'+engine+'-'+id+'-8d5-overview.png')});
  await fit.uncheck();await checkReadableSvg(svg,id);await close();
 }
 results.push('8D5b: mobile full-graphic overview toggle and chart label clearance');
 // Capture both mission illustrations using their actual render functions.
 for(const id of ['mission-desc-art','route-museum-art']){
  await p.evaluate(id=>show('Έλεγχος οπτικού τεκμηρίου',id==='mission-desc-art'?missionVisual({def:missions.desc,r:0,passed:false},missions.desc.rounds[0]):routeArtwork()),id);
  const fig=p.locator(id==='mission-desc-art'?'.artframe':'.route-art'),svg=fig.locator('svg');
  await checkSvgText(svg,id);assert(await svg.evaluate(el=>el.getBoundingClientRect().width>0&&el.getBoundingClientRect().width<=el.parentElement.clientWidth+2),id);
  await fig.screenshot({path:resolve(root,'dist/browser/'+engine+'-'+id+'-8d5-mobile.png')});await close();
 }
 results.push('8D5b: two supplemental mission illustrations rendered');
 // 8D5: capture the complete graphics at desktop size and verify the keyboard-scroll region.
 await p.setViewportSize({width:1024,height:900});
 for(const {id} of [...visualPackets,...visualCases]){
  await p.evaluate(id=>openPacket(id),id);
  const fig=p.locator('.packetfigure'),svg=fig.locator('svg');
  await checkSvgText(svg,id);await checkReadableSvg(svg,id);await checkChartLabels(svg,id);
  assert(await svg.evaluate(el=>el.parentElement.scrollWidth<=el.parentElement.clientWidth+2),id+' full desktop graphic');
  await fig.screenshot({path:resolve(root,'dist/browser/'+engine+'-'+id+'-8d5-desktop.png')});
  await close();
 }
 await p.setViewportSize({width:390,height:844});
 results.push('8D5: 16 SVG scroll regions and complete desktop screenshots');



 const standalone=await ctx.newPage();standalone.on('pageerror',e=>errors.push(String(e)));await standalone.goto(base+'/dist/Logopoli_v1.0.2.html');assert.match(await standalone.locator('#score').textContent(),/\/1500/);assert.deepEqual(await standalone.evaluate(readChanges,changes10c),stage10Expected(stage10c.revisions));assert.deepEqual(await standalone.evaluate(readChanges,changes11c),all11.map(r=>r.after));results.push('standalone build including all 1500 reviewed exercises');
 // 10E: synthetic v1.0.0 local state must remain readable using the same origin and keys.
 const legacy=await browser.newContext();
 const legacyLearner={solved:{'lex-0':true,'coh-94':true},attempts:{'lex-0':2,'coh-94':1},texts:{lex:'Δοκιμαστικό κείμενο'},missions:{lex:true},routes:{},workshop:{}};
 const legacyTeacher={plans:[{id:'legacy-plan',title:'Δοκιμαστικό σχέδιο',ids:['lex-0','coh-94']}],sessions:[],assessments:[]};
 await legacy.addInitScript(({learner,teacher})=>{if(!localStorage.getItem('logopoli-v01'))localStorage.setItem('logopoli-v01',JSON.stringify(learner));if(!localStorage.getItem('logopoli-teacher-v08'))localStorage.setItem('logopoli-teacher-v08',JSON.stringify(teacher));},{learner:legacyLearner,teacher:legacyTeacher});
 const old=await legacy.newPage();old.on('pageerror',e=>errors.push(String(e)));
 for(const path of ['/index.html','/dist/Logopoli_v1.0.2.html']){
  await old.goto(base+path);assert.equal(await old.locator('#score').textContent(),'2/1500');assert.equal(await old.locator('#written').textContent(),'1/14');assert.equal(await old.locator('#missionScore').textContent(),'1/14');
  assert.deepEqual(await old.evaluate(()=>({learner:state,teacher:tData})),{learner:legacyLearner,teacher:legacyTeacher});
  assert.match(await old.locator('footer').textContent(),/Έκδοση 1\.0\.2\b/);
 }
 await legacy.close();results.push('stage 10E same-origin v1.0.0 storage compatibility');
 const blocked=await browser.newContext();await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('Blocked for test')}})});const p2=await blocked.newPage();p2.on('pageerror',e=>errors.push(String(e)));await p2.goto(base+'/index.html');assert(await p2.locator('#storageNotice096').isVisible());await blocked.close();results.push('unavailable local storage');
 assert.deepEqual(errors,[]);results.push('no uncaught JavaScript or HTTP errors');await ctx.close();
}finally{await browser?.close();await new Promise(r=>server.close(r));await writeFile(resolve(root,'dist/browser/'+engine+'-results.json'),JSON.stringify({engine,passed:results},null,2));console.log(JSON.stringify({engine,passed:results},null,2));}
