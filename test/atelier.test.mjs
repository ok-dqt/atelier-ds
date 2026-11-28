import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm, symlink, mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {esc,render,templates} from '../src/render.mjs';
const cli=resolve('bin/atelier-ds.mjs');
const run=(cwd,...argv)=>spawnSync(process.execPath,[cli,...argv],{cwd,encoding:'utf8'});
const withTemp=fn=>async()=>{const tmp=await mkdtemp(join(tmpdir(),'ac-'));try{await fn(tmp)}finally{await rm(tmp,{recursive:true,force:true})}};
test('doctor and 6-surface metadata',withTemp(async d=>{
 const a=run(d,'doctor','--json');assert.equal(a.status,0);assert.equal(JSON.parse(a.stdout).runtimeDependencies,0);
 const b=run(d,'list','--json');assert.equal(b.status,0);assert.deepEqual(Object.keys(JSON.parse(b.stdout)),Object.keys(templates));
}));
test('installation is project-scoped and refuses overwrite',withTemp(async d=>{
 assert.equal(run(d,'init').status,0);
 const base=join(d,'.agents/skills/atelier-ds');
 assert.match(await readFile(join(base,'SKILL.md'),'utf8'),/^---\nname: atelier-ds/);
 assert.equal((await readdir(join(base,'references'))).length,3);
 assert.equal(run(d,'init').status,1);
}));
test('path and symlink escape rejected',withTemp(async d=>{
 for(const x of ['..','../outside','/tmp/escape','.'])assert.equal(run(d,'render','all','--out',x).status,1);
 await mkdir(join(d,'dir'));await symlink(join(d,'dir'),join(d,'alias'),'dir');
 assert.equal(run(d,'init','--dir','alias/skill').status,1);
}));
test('render creates complete linked offline set, escapes customized text',withTemp(async d=>{
 const marker='<img src=x onerror="unsafe">';
 assert.equal(run(d,'render','social','--title',marker,'--out','result').status,0);
 const a=await readFile(join(d,'result/social.html'),'utf8');assert(a.includes(esc(marker)));assert(!a.includes(marker));
 const index=await readFile(join(d,'result/index.html'),'utf8');
 for(const k of Object.keys(templates)){assert(index.includes('./'+k+'.html'));assert.match(await readFile(join(d,'result',k+'.html'),'utf8'),/<main class="at-frame">/)}
 for(const s of ['atelier.css','examples.css','tokens.css','interactions.js'])await readFile(join(d,'result',s));
 assert.equal(run(d,'render','all','--out','result').status,1);
 assert.equal(run(d,'render','constructor').status,1);
}));
test('keyboard semantics and reduced-motion rules',async()=>{
 assert.match(render('mobile'),/<label>显示每日摘要<input type="checkbox"/);
 assert.match(render('site'),/<dialog[^>]*aria-labelledby/);
 assert.match(render('operations'),/<th scope="col">/);
 assert.match(await readFile('styles/atelier.css','utf8'),/prefers-reduced-motion:reduce/);
});
test('core text contrast and generated CSS sync',async()=>{
 const t=JSON.parse(await readFile('src/tokens.json','utf8'));
 const css=await readFile('styles/tokens.css','utf8');
 const luminance=s=>{
 const ch=s.slice(1).match(/../g).map(x=>Number.parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return ch[0]*.2126+ch[1]*.7152+ch[2]*.0722;
 };
 for(const [a,b] of [['ink','bg'],['muted','bg'],['ink','surface'],['on-accent','accent'],['on-dark','dark']]){
  const li=[luminance(t.color[a]),luminance(t.color[b])].sort((a,b)=>b-a);assert((li[0]+.05)/(li[1]+.05)>=4.5,a+' '+b);
 }
 for(const [k,v] of Object.entries({...t.color,...t.size,...t.font,...t.effect}))assert(css.includes('--at-'+k+': '+v+';'));
});
