import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2);
for(const s of scripts)new Function(s);
const extra=readFileSync(new URL('../content/v094.js',import.meta.url),'utf8');
new Function(extra);
const {modules,bank093,bank094,packetLinks}=runInNewContext(scripts[0]+'\n'+extra+'\n;({modules,bank093,bank094,packetLinks})');
const prompts=new Set(),counts={};
for(const m of modules){counts[m.id]=m.items.length;for(const [i,q] of m.items.entries()){const id=m.id+'-'+i;assert(q.prompt.trim()&&q.why.trim()&&(q.source||m.source).trim(),id);assert(!prompts.has(q.prompt.trim()),id);prompts.add(q.prompt.trim());assert([1,2,3].includes(q.level),id);assert.equal(new Set(q.options).size,q.options.length,id);if(q.type==='choice')assert.equal(q.options.filter(a=>a===q.answer).length,1,id);else if(q.type==='order')assert.equal(JSON.stringify([...q.options].sort()),JSON.stringify([...q.answer].sort()),id);else assert.fail(id);}}
assert.equal(prompts.size,1500);assert.deepEqual(counts,{"lex":200,"var":100,"com":100,"dia":80,"desc":100,"nar":100,"par":150,"coh":100,"edit":200,"read":100,"sum":80,"the":60,"news":60,"crit":70});
const data=JSON.parse(readFileSync(new URL('../content/v093.json',import.meta.url),'utf8'));
assert.equal(JSON.stringify(data),JSON.stringify(bank093));assert.equal(data.rows.length,500);
assert.equal(Object.keys(data.cases).length,30);
let linked=0;for(const [id,p] of Object.entries(data.cases)){assert(p.context.includes('Β —'));const links=packetLinks[id];linked+=links.length;for(const {m,i} of links){assert.equal(m.items[i].caseId,id);assert(m.items[i].context.includes(p.context));}}
assert.equal(linked,360);
console.log(JSON.stringify({total:prompts.size,counts,linked},null,2));

assert.equal(bank094.items.length,500);assert.equal(Object.keys(bank094.cases).length,20);
let linked094=0;for(const [id,p] of Object.entries(bank094.cases)){assert.equal(p.survey.values.reduce((a,b)=>a+b,0),p.survey.n);assert.equal(p.survey.labels.length,p.survey.values.length);for(const {m,i} of packetLinks[id]){assert.equal(m.items[i].caseId,id);assert(m.items[i].context.includes(p.context));linked094++;}}
assert.equal(linked094,370);
const old=runInNewContext(scripts[0]+'\n;modules');for(let i=0;i<old.length;i++)assert.equal(JSON.stringify(modules[i].items.slice(0,old[i].items.length)),JSON.stringify(old[i].items));
console.log('v0.9.4: 370 linked activities; 1000 previous activities unchanged');
