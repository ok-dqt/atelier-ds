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
test('doctor and 7-surface metadata',withTemp(async d=>{
 const a=run(d,'doctor','--json');assert.equal(a.status,0);assert.equal(JSON.parse(a.stdout).runtimeDependencies,0);
 const b=run(d,'list','--json');assert.equal(b.status,0);assert.deepEqual(Object.keys(JSON.parse(b.stdout)),Object.keys(templates));
}));
test('installation is project-scoped and refuses overwrite',withTemp(async d=>{
 assert.equal(run(d,'init').status,0);
 const base=join(d,'.agents/skills/atelier-ds');
 assert.match(await readFile(join(base,'SKILL.md'),'utf8'),/^---\nname: atelier-ds/);
 assert.equal((await readdir(join(base,'references'))).length,5);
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
 for(const s of ['atelier.css','profiles.css','examples.css','tokens.css','interactions.js'])await readFile(join(d,'result',s));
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

test('all seven editable task briefs build with production exports',withTemp(async d=>{
 for(const k of Object.keys(templates)){
  const s=run(d,'scaffold',k,'--out','brief-'+k);assert.equal(s.status,0,s.stderr);
  const input='brief-'+k+'/brief.json';
  const check=run(d,'check',input);assert.equal(check.status,0,check.stderr);
  assert.equal(JSON.parse(check.stdout).surface,k);
  const a=run(d,'compose',input,'--out','out-'+k);assert.equal(a.status,0,a.stderr);
  const html=await readFile(join(d,'out-'+k,'index.html'),'utf8');assert.match(html,new RegExp('data-at-profile="'+k+'"'));
  if(k==='launch'||k==='social'){
   assert.match(html,/data-save-png/);assert.match(html,/data:image\/svg\+xml;base64/);
   const svg=await readFile(join(d,'out-'+k,'artwork.svg'),'utf8'); assert.match(svg,k==='launch'?/width="1600" height="900"/:/width="1080" height="1440"/);
  }
  if(k==='launcher'){assert.match(html,/data-grid="3"/);assert.match(html,/九宫格/);assert.match(html,/十六宫格/);}
 }
}));
test('reject incomplete brief, untrusted URLs, unknown themes and overflow',withTemp(async d=>{
 const {writeFile}=await import('node:fs/promises');
 const b={surface:'launcher',title:'我的桌面',summary:'入口发布前需要核对。',items:[{title:'编辑',url:'javascript:alert(0)'}]};
 await writeFile(join(d,'bad.json'),JSON.stringify(b));assert.equal(run(d,'check','bad.json').status,1);
 b.items[0].url='https://example.com/';b.grid=8;
 await writeFile(join(d,'bad.json'),JSON.stringify(b));assert.equal(run(d,'check','bad.json').status,1);
 const o={surface:'social',title:'我'.repeat(72),summary:'检查溢出。',items:[{title:'标题'}]};
 await writeFile(join(d,'bad.json'),JSON.stringify(o));assert.equal(run(d,'check','bad.json').status,1);
}));
test('composition validates image rights and local file boundary',withTemp(async d=>{
 const {writeFile}=await import('node:fs/promises');
 const b={surface:'social',title:'标题',summary:'摘要',items:[{title:'条目'}],image:{path:'../outside.png',alt:'图',credit:'本人',rights:'own'}};
 await writeFile(join(d,'bad.json'),JSON.stringify(b));assert.equal(run(d,'check','bad.json').status,1);
 b.image.path='fake.svg';b.image.rights='unknown';
 await writeFile(join(d,'bad.json'),JSON.stringify(b));assert.equal(run(d,'check','bad.json').status,1);
}));

test('publication modes validate, render distinctly, and do not invent product artwork',async()=>{
 const {validate,composeSvg}=await import('../src/compose.mjs');
 const brief={surface:'launch',brand:'DesignTime',title:'让工具接手重复工作',summary:'从岗位到简历，把决定权留在自己手上。',items:[{title:'JobRadar',detail:'先看匹配依据'}]};
 const reveal=composeSvg(validate(brief));
 const statement=composeSvg(validate({...brief,layout:'statement'}));
 const editorial=composeSvg(validate({...brief,surface:'social'}));
 assert.match(reveal,/data-layout="reveal"/);
 assert.match(statement,/data-layout="statement"/);
 assert.match(editorial,/data-layout="editorial"/);
 assert.notEqual(reveal,statement);
 assert.doesNotMatch(reveal,/<image|<circle|<pattern/);
 assert.throws(()=>validate({...brief,surface:'mobile',layout:'statement'}),/版式/);
 assert.throws(()=>validate({...brief,layout:'editorial'}),/版式/);
 assert.throws(()=>validate({...brief,layout:'statement',image:{}}),/配图/);
});

test('dark theme resolves complete tokens with readable foreground and no yellow paper in graphics',async()=>{
 const {validate,composeSvg}=await import('../src/compose.mjs');
 const {darkColor,color,art}=JSON.parse(await readFile('src/tokens.json','utf8'));
 const css=await readFile('styles/tokens.css','utf8');
 assert.deepEqual(Object.keys(darkColor).sort(),Object.keys(color).sort());
 assert.match(css,/prefers-color-scheme: dark/);
 assert.match(css,/\[data-at-mode="light"\]/);
 assert.match(css,/\[data-at-mode="dark"\]/);
 const y=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0);
 const ratio=(x,z)=>(Math.max(y(x),y(z))+.05)/(Math.min(y(x),y(z))+.05);
 for(const t of [color,darkColor]){
  for(const f of ['ink','muted','link'])for(const b of ['bg','surface','surface-raised','surface-recessed']) assert(ratio(t[f],t[b])>=4.5,`${f} over ${b}`);
  for(const b of ['accent','accent-hover'])assert(ratio(t['on-accent'],t[b])>=4.5,b);
 }
 for(const mode of ['light','dark']){
  for(const f of ['ink','muted'])assert(ratio(art[mode][f],art[mode].bg)>=4.5);
  for(const [k,bg] of Object.entries(art.statementDark))assert(ratio(art.dark.ink,bg)>=4.5&&ratio(art.dark.muted,bg)>=4.5&&ratio(art.dark.accent[k],bg)>=4.5);
  const b=validate({surface:'social',artMode:mode,title:'设计核验',summary:'深浅独立。',items:[{title:'正文'}]});
  const asset=composeSvg(b);
  assert(asset.includes('data-art-mode="'+mode+'"')&&asset.includes('fill="'+art[mode].bg+'"'));
  assert.doesNotMatch(asset,/FAF7EF|EFECE3|url\(#stage\)/i);
 }
 assert.throws(()=>validate({surface:'mobile',artMode:'dark',title:'界面',summary:'正文',items:[{title:'正文'}]}),/artMode/);
});
