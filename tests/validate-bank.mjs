import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2);
const modules = runInNewContext(scripts[0]+'\nmodules');
const prompts = new Set();
const counts = {};
assert.equal(modules.length,14);
for (const m of modules) {
  counts[m.id]=m.items.length;
  for (const [i,q] of m.items.entries()) {
    const id=m.id+'-'+i;
    assert(q.prompt.trim() && q.why.trim() && (q.source||m.source).trim(),id);
    assert(!prompts.has(q.prompt.trim()),'Duplicate prompt: '+id);
    prompts.add(q.prompt.trim());
    assert([1,2,3].includes(q.level),id);
    assert.equal(new Set(q.options).size,q.options.length,id);
    if(q.type==='choice') assert.equal(q.options.filter(a=>a===q.answer).length,1,id);
    else if(q.type==='order') assert.equal(JSON.stringify([...q.options].sort()),JSON.stringify([...q.answer].sort()),id);
    else assert.fail('Unknown type: '+id);
  }
}
assert.equal(prompts.size,500);
assert.deepEqual(counts,{"lex":65,"var":35,"com":35,"dia":25,"desc":35,"nar":35,"par":50,"coh":35,"edit":65,"read":30,"sum":25,"the":20,"news":20,"crit":25});
const added = JSON.parse(readFileSync(new URL('../content/v092.json', import.meta.url), 'utf8'));
assert.equal(added.length,253);
for (const m of modules) {
  const expectedItems=added.filter(q=>q.id===m.id).map(({id,...q})=>q);
  assert.equal(JSON.stringify(m.items.slice(-expectedItems.length)),JSON.stringify(expectedItems));
}
console.log(JSON.stringify({total:prompts.size,counts},null,2));
