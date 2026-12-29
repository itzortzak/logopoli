import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const version='1.0.1-rc.1';
const html=read('index.html'),inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const base=inline[0][1]+'\n'+['v094','v095-review'].map(p=>read('content/'+p+'.js')).join('\n');
const patches=['stage10a-review','stage10b-review','stage10c-review'].map(p=>read('content/'+p+'.js')).join('\n');
const extract=extra=>JSON.parse(JSON.stringify(vm.runInNewContext(base+'\n'+extra+'\n;({modules,packetById})')));
const before=extract(''),after=extract(patches);
const ledger=[JSON.parse(read('docs/review-stage10a.json')).rows,JSON.parse(read('docs/review-stage10b.json')).revisions,JSON.parse(read('docs/review-stage10c.json')).revisions].flat();
const known=new Set(ledger.map(r=>r.id)),actual=[],fields={},answerChanges=[];
assert.equal(known.size,39);
assert.deepEqual(before.packetById,after.packetById);
assert.deepEqual(before.modules.map(({items,...m})=>m),after.modules.map(({items,...m})=>m));
for(let j=0;j<before.modules.length;j++){
 const m=before.modules[j],n=after.modules[j];assert.equal(m.id,n.id);assert.equal(m.items.length,n.items.length);
 for(let i=0;i<m.items.length;i++){
  const id=m.id+'-'+i,q=m.items[i],r=n.items[i];
  const changed=Object.keys({...q,...r}).filter(k=>JSON.stringify(q[k])!==JSON.stringify(r[k]));
  if(changed.length){actual.push(id);assert(known.has(id),id);for(const field of changed){assert(['prompt','options','answer','why'].includes(field),id+':'+field);fields[field]=(fields[field]||0)+1;}}
  if(changed.includes('answer')){answerChanges.push(id);assert.equal(q.options.indexOf(q.answer),r.options.indexOf(r.answer),id);}
 }
}
assert.deepEqual(new Set(actual),known);assert.deepEqual(answerChanges,['coh-94']);
assert.equal(after.modules.flatMap(m=>m.items).length,1500);
assert.equal(Object.keys(after.packetById).length,57);
assert.equal((html.match(/1\.0\.1-rc\.1/g)||[]).length,4);
assert(!html.includes('v1.0.0'));
assert(html.includes("const key='logopoli-v01'"));assert(html.includes("const tKey='logopoli-teacher-v08'"));
assert(read('CITATION.cff').includes('version: "'+version+'"'));
assert(!read('CITATION.cff').includes('date-released:'));
const meta=JSON.parse(read('docs/zenodo-v1.0.1-rc.1-draft.json'));
assert.equal(meta.version,version);assert(!('publication_date' in meta));
assert(!meta.related_identifiers.some(r=>r.relation==='isIdenticalTo'));
assert.equal(JSON.parse(read('.zenodo.json')).version,'1.0.0');
const result={version,activities:1500,stations:14,folders:57,changed:actual.length,unchanged:1500-actual.length,fields,answerChanges,ids:actual};
console.log(JSON.stringify(result,null,2));
