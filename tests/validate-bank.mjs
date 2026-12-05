import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2);
for(const s of scripts)new Function(s);
const {modules,bank093,packetLinks}=runInNewContext(scripts[0]+'\n;({modules,bank093,packetLinks})');
const prompts=new Set(),counts={};
for(const m of modules){counts[m.id]=m.items.length;for(const [i,q] of m.items.entries()){const id=m.id+'-'+i;assert(q.prompt.trim()&&q.why.trim()&&(q.source||m.source).trim(),id);assert(!prompts.has(q.prompt.trim()),id);prompts.add(q.prompt.trim());assert([1,2,3].includes(q.level),id);assert.equal(new Set(q.options).size,q.options.length,id);if(q.type==='choice')assert.equal(q.options.filter(a=>a===q.answer).length,1,id);else if(q.type==='order')assert.equal(JSON.stringify([...q.options].sort()),JSON.stringify([...q.answer].sort()),id);else assert.fail(id);}}
assert.equal(prompts.size,1000);assert.deepEqual(counts,{"lex":135,"var":70,"com":65,"dia":55,"desc":65,"nar":65,"par":100,"coh":65,"edit":135,"read":70,"sum":55,"the":40,"news":40,"crit":40});
const data=JSON.parse(readFileSync(new URL('../content/v093.json',import.meta.url),'utf8'));
assert.equal(JSON.stringify(data),JSON.stringify(bank093));assert.equal(data.rows.length,500);
assert.equal(Object.keys(data.cases).length,30);
let linked=0;for(const [id,p] of Object.entries(data.cases)){assert(p.context.includes('Β —'));const links=packetLinks[id];linked+=links.length;for(const {m,i} of links){assert.equal(m.items[i].caseId,id);assert(m.items[i].context.includes(p.context));}}
assert.equal(linked,360);
console.log(JSON.stringify({total:prompts.size,counts,linked},null,2));
