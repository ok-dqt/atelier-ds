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
 assert.equal((await readdir(join(base,'references'))).length,8);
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

test('same labeled split control and script ship in render, compose and installed Skill',withTemp(async d=>{
 assert.equal(run(d,'init').status,0);
 const base=join(d,'.agents/skills/atelier-ds');
 for(const n of ['jobradar','resume','atelier'])assert.match(await readFile(join(base,'objects',n+'.svg'),'utf8'),/viewBox="0 0 112 112"/);
 const css=await readFile(join(base,'appearance.css'),'utf8');
 assert.match(css,/min-height:44px/);
 assert.match(css,/@media print/);
 assert.equal(run(d,'render','all','--out','demo').status,0);
 for(const key of ['index',...Object.keys(templates)]){
  const html=await readFile(join(d,'demo',key+'.html'),'utf8');
  assert.match(html,/data-at-set-mode="light" aria-pressed="true".*data-at-set-mode="dark"/);
 }
 assert.equal(run(d,'scaffold','site','--out','brief').status,0);
 assert.equal(run(d,'compose','brief/brief.json','--out','site').status,0);
 assert.match(await readFile(join(d,'site/index.html'),'utf8'),/data-at-set-mode="dark"/);
 assert.equal(await readFile(join(d,'site/appearance.js'),'utf8'),await readFile(join(base,'appearance.js'),'utf8'));
}));
test('catalog surface seams and studio blue have independent mode values',async()=>{
 const {color,darkColor}=JSON.parse(await readFile('src/tokens.json','utf8'));
 const contrast=(a,b)=>{
  const lum=(s)=>s.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
  const [h,l]=[lum(a),lum(b)].sort((x,y)=>y-x);
  return(h+.05)/(l+.05);
 };
 for(const p of [color,darkColor]){
  for(const b of ['bg','surface','catalog-tile','segment-face','segment-track'])assert(contrast(p.muted,p[b])>=4.5,b);
  for(const b of ['button-studio','button-studio-hover'])assert(contrast(p['on-accent'],p[b])>=4.5,b);
 }
 for(const k of ['catalog-rim','catalog-top','button-studio','segment-edge','segment-track','segment-face'])assert.notEqual(color[k],darkColor[k],k);
});
test('studio blue is the same as the system action; danger has a distinct role',async()=>{
 const {color,darkColor}=JSON.parse(await readFile('src/tokens.json','utf8'));
 for (const palette of [color,darkColor]){
  assert.equal(palette['button-studio'],palette.accent);
  assert.equal(palette['button-studio-hover'],palette['accent-hover']);
  assert.notEqual(palette['button-studio'],palette.danger);
 }
});

test('base surfaces and text stay neutral, while blue is reserved for actions',async()=>{
 const {color,darkColor}=JSON.parse(await readFile('src/tokens.json','utf8'));
 const nearGray=x=>{
  const rgb=x.substring(1,7).match(/../g).map(k=>parseInt(k,16));
  return Math.max(...rgb)-Math.min(...rgb)<=3;
 };
 for(const p of [color,darkColor]){
  for(const k of ['bg','surface','surface-raised','surface-recessed','ink','muted','border','catalog-tile','catalog-rim','segment-track','segment-face','segment-edge','hover-surface','overlay']){
   assert(nearGray(p[k]),k+' is tinted: '+p[k]);
  }
  assert(!nearGray(p.accent));
 }
 assert.equal(color.bg,'#FFFFFF');
 assert.equal(darkColor.bg,'#1A1A1C');
 assert.equal(darkColor.surface,'#232325');
});

test('product detail routes have headings, real links and non-dialog navigation',withTemp(async d=>{
 assert.equal(run(d,'scaffold','product-detail','--out','brief').status,0);
 const built=run(d,'product','brief/brief.json','--out','detail');assert.equal(built.status,0,built.stderr);
 const h=await readFile(join(d,'detail/index.html'),'utf8');
 for(const x of ['id="features"','id="get-started"','aria-current="page"','data-at-set-mode="dark"','JobRadar'])assert(h.includes(x),x);
 assert(!h.includes('<dialog'));
 await readFile(join(d,'detail/product-detail.css'));
 await readFile(join(d,'detail/objects/jobradar.svg'));
}));
test('product briefs reject unsafe routes and escape user-supplied text',async()=>{
 const {validateProduct,productPage}=await import('../src/product.mjs');
 const sample=JSON.parse(await readFile('examples/jobradar.json','utf8'));
 for(const href of ['javascript:alert(1)','//wrong.com/x','/a/../b','https://u:p@host.test/'])assert.throws(()=>validateProduct({...sample,primary:{...sample.primary,href}}));
 assert.match(productPage({...sample,heading:'<script>bad</script>'}),/&lt;script&gt;bad/);
});

test('component handbook exports 34 uniquely addressed examples with an agent-readable registry',withTemp(async d=>{
 const x=run(d,'kit','--out','book');
 assert.equal(x.status,0,x.stderr);
 const manifest=JSON.parse(await readFile(join(d,'book/components.json'),'utf8'));
 assert.equal(manifest.length,34);assert.equal(new Set(manifest.map(i=>i.id)).size,34);
 const html=await readFile(join(d,'book/index.html'),'utf8');
 for(const i of manifest){assert(i.states.length>=2);assert(i.keyboard);assert(html.includes('id="'+i.id+'"'));assert(html.includes(esc(i.markup)));}
 await readFile(join(d,'book/components.css'));await readFile(join(d,'book/components.js'));await readFile(join(d,'book/objects/atelier.svg'));
 assert.equal(run(d,'kit','--out','book').status,1);
 assert.equal(run(d,'init').status,0);
 await readFile(join(d,'.agents/skills/atelier-ds/components.json'));
}));
