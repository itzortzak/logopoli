import { chromium, firefox, webkit } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(new URL('../',import.meta.url).pathname);
const read=async p=>JSON.parse(await readFile(resolve(root,p),'utf8'));
const ledger=await read('docs/review-stage10d.json');
const a=await read('docs/review-stage10a.json'),b=await read('docs/review-stage10b.json'),c=await read('docs/review-stage10c.json');
const sampled=[...new Set([...ledger.samples,...a.rows,...b.revisions,...c.revisions].map(r=>r.id))];
const engine=process.argv[2]||'chromium',type={chromium,firefox,webkit}[engine];assert(type);
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.setHeader('Content-Type',extname(p)==='.js'?'text/javascript; charset=utf-8':'text/html; charset=utf-8');res.end(await readFile(p));}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const report={engine,stations:[],passed:false};let browser;
try{
 browser=await type.launch({headless:true});const context=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});const p=await context.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/index.html');assert.equal(await p.locator('#score').textContent(),'0/1500');
 for(const station of ledger.levels){
  const found=await p.evaluate(({station,sampled})=>{
   const verify=(condition,msg)=>{if(!condition)throw Error(station.id+': '+msg)};
   document.querySelector('[data-id="'+station.id+'"]').click();
   const available=[...document.querySelector('#level').options].slice(1).map(o=>({disabled:o.disabled,text:o.textContent}));
   station.levels.forEach((n,i)=>{verify(available[i].disabled===(n===0),'level '+(i+1)+' disabled');verify(available[i].text.endsWith('('+n+')'),'level count')});
   let correct=0,wrong=0;
   const pick=v=>{const btn=[...document.querySelectorAll('[data-opt]')].find(b=>b.textContent===v);verify(btn&&!btn.disabled,'option missing');btn.click()};
   const solve=(q,values,ok,id)=>{
    verify(document.querySelector('#check').disabled,id+' initial check enabled');
    for(const v of values)pick(v);
    verify(!document.querySelector('#check').disabled,id+' check remains disabled');
    document.querySelector('#check').click();
    const f=document.querySelector('#feedback');verify(f.textContent.includes(q.why),id+' missing feedback');
    verify(f.textContent.includes(ok?'Σωστή απάντηση.':'Χρειάζεται επανεξέταση.'),id+' incorrect feedback');
    verify(f.getAttribute('aria-live')==='polite',id+' live region');
   };
   const m=current;
   for(const [i,q] of m.items.entries()){
    const id=m.id+'-'+i;start(i);
    verify(document.querySelector('.question').textContent===q.prompt,id+' wrong prompt');
    const before=Object.keys(state.solved).length,attempts=state.attempts[id]||0;
    const testWrong=sampled.includes(id)||q.type==='order';
    if(testWrong){
     const wrongAnswer=q.type==='choice'?[q.options.find(v=>v!==q.answer)]:[q.answer[1],q.answer[0],...q.answer.slice(2)];
     solve(q,wrongAnswer,false,id);wrong++;
     verify(!state.solved[id]&&Object.keys(state.solved).length===before,id+' wrong answer counted');
     verify(document.querySelector('#feedback').textContent.includes(q.type==='choice'?q.answer:q.answer.join(' → ')),id+' solution missing');
     document.querySelector('#retry').click();
    }
    const answer=q.type==='choice'?[q.answer]:q.answer;
    solve(q,answer,true,id);correct++;
    verify(state.solved[id]===true&&Object.keys(state.solved).length===before+1,id+' correct score not recorded');
    verify(state.attempts[id]===attempts+(testWrong?2:1),id+' attempt count');
    if(testWrong){
     document.querySelector('#retry').click();solve(q,answer,true,id);
     verify(Object.keys(state.solved).length===before+1,id+' duplicate score');
     verify(state.attempts[id]===attempts+3,id+' repeated attempt count');
    }
   }
   document.querySelector('#close').click();
   return {id:station.id,correct,wrong,repeated:wrong};
  },{station,sampled});
  await p.waitForFunction(()=>!modal.open&&current===null);
  assert.equal(found.correct,station.levels.reduce((x,y)=>x+y,0));report.stations.push(found);console.log(JSON.stringify(found));
 }
 assert.equal(await p.locator('#score').textContent(),'1500/1500');
 assert.equal(await p.locator('#complete').textContent(),'14/14');
 await p.reload();assert.equal(await p.locator('#score').textContent(),'1500/1500');assert.equal(await p.locator('#complete').textContent(),'14/14');
 assert.equal(await p.locator('#written').textContent(),'0/14');assert.equal(await p.locator('#missionScore').textContent(),'0/14');
 assert.deepEqual(errors,[]);
 report.passed=true;
 await context.close();
}finally{
 await browser?.close();await new Promise(r=>server.close(r));
 await mkdir(resolve(root,'dist/browser'),{recursive:true});
 await writeFile(resolve(root,'dist/browser/'+engine+'-stage10d.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report));
}
