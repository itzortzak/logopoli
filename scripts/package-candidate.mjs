import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const version='1.0.1-rc.1',prefix='Logopoli_v'+version,folder=new URL('dist/candidate/',root);
const summary=JSON.parse(execFileSync(process.execPath,[new URL('../tests/stage10e.mjs',import.meta.url).pathname],{encoding:'utf8'}));
assert.equal(summary.version,version);
const html=read('index.html');
let standalone=html;
const scripts=['v094','v095-review','stage10a-review','stage10b-review','stage10c-review'];
for(const name of scripts){
 const marker='<script src="content/'+name+'.js"></script>';
 assert(standalone.includes(marker));
 standalone=standalone.replace(marker,()=>'<script>\n'+read('content/'+name+'.js')+'\n</script>');
}
assert.equal(read('dist/'+prefix+'.html'),standalone);
assert(!/<script\s+src=/i.test(standalone));
const base=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+'\n'+scripts.map(s=>read('content/'+s+'.js')).join('\n');
const active=runInNewContext(base+'\n;modules');
const prompts=new Map(active.flatMap(m=>m.items.map((q,i)=>[m.id+'-'+i,q.prompt])));
const curriculum=JSON.parse(read('dist/'+prefix+'_curriculum.json'));
assert.equal(curriculum.rows.length,1500);assert.equal(new Set(curriculum.rows.map(r=>r.id)).size,1500);
for(const row of curriculum.rows)assert.equal(row.prompt,prompts.get(row.id),row.id);
const files=['.html','_audit.csv','_curriculum.csv','_curriculum.json','_stage6-audit.json','_stage6d-evidence.json'].map(s=>['dist/'+prefix+s,prefix+s]);
for(const name of ['LICENSE.md','LICENSE-CODE.txt','LICENSE-CONTENT.md','CITATION.cff'])files.push([name,name]);
for(const name of ['release-v1.0.1-rc.1.md','QA-stage10a.md','QA-stage10b.md','QA-stage10c.md','QA-stage10d.md','QA-stage10e.md','review-stage10a.json','review-stage10b.json','review-stage10c.json','review-stage10d.json','zenodo-v1.0.1-rc.1-draft.json','pilot-evaluation.md'])files.push(['docs/'+name,name]);
rmSync(folder,{recursive:true,force:true});mkdirSync(folder,{recursive:true});
for(const [src,dest] of files)copyFileSync(new URL(src,root),new URL(dest,folder));
const digest=name=>createHash('sha256').update(readFileSync(new URL(name,folder))).digest('hex');
let source_commit=null,source_tree=null;
try{execFileSync('git',['diff','--quiet','HEAD','--'],{cwd:root,stdio:'ignore'});source_commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();source_tree=execFileSync('git',['rev-parse','HEAD^{tree}'],{cwd:root,encoding:'utf8'}).trim();}catch{}
const manifest={version,status:'unpublished_candidate',source_commit,source_tree,change_summary:summary,files:Object.fromEntries(files.map(([,name])=>[name,digest(name)])),historical_evidence:[prefix+'_stage6-audit.json',prefix+'_stage6d-evidence.json'],zenodo_metadata_status:'draft_only'};
writeFileSync(new URL('MANIFEST.json',folder),JSON.stringify(manifest,null,2)+'\n');
const hashes=readdirSync(folder).sort().map(name=>digest(name)+'  '+name).join('\n')+'\n';
writeFileSync(new URL('SHA256SUMS.txt',folder),hashes);
console.log('Packaged '+readdirSync(folder).length+' candidate files.');
