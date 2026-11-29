#!/usr/bin/env node
import {access,lstat,mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute,sep} from 'node:path';
import {render,templates} from '../src/render.mjs';
import {kitHtml} from '../src/components.mjs';
import {productPage} from '../src/product.mjs';
import {loadBrief,composeHtml,composeSvg} from '../src/compose.mjs';
const root = new URL('../',import.meta.url);
const version=JSON.parse(await readFile(new URL('package.json',root),'utf8')).version;
const nodeOk=Number(process.versions.node.split('.')[0])>=20;
const [cmd='help',...args]=process.argv.slice(2);
function parse(values,accepted){
 const map={};
 for(let i=0;i<values.length;i++){
  const k=values[i];
  if(!accepted.includes(k)||Object.hasOwn(map,k))throw new Error('非法或重复选项：'+k);
  if(k==='--json'){map[k]=true;continue}
  const v=values[++i];
  if(!v || v.startsWith('--'))throw new Error('缺少选项值：'+k);
  map[k]=v;
 }
 return map;
}
const exists=async p=>{try{await lstat(p);return true}catch(e){if(e.code==='ENOENT')return false;throw e}};
async function safePath(path){
 if(isAbsolute(path))throw new Error('只能使用工作目录下的相对路径。');
 const base=process.cwd();
 const out=resolve(base,path), rel=relative(base,out);
 if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error('不允许写到当前目录之外，也不直接写当前根目录。');
 let p=base;
 for(const segment of rel.split(sep)){
  p=join(p,segment);
  if(await exists(p)){
   const info=await lstat(p);
   if(info.isSymbolicLink()||!info.isDirectory())throw new Error('路径包含符号链接或不是目录：'+segment);
  }
 }
 return out;
}
async function writeGroup(dir,files){
 await mkdir(dir,{recursive:true});
 for(const [file] of files) if(await exists(join(dir,file)))throw new Error('拒绝覆盖文件：'+file);
 for(const [file,body] of files) await writeFile(join(dir,file),body,{flag:'wx',mode:0o644});
}
async function bundled(path){return readFile(new URL(path,root),'utf8')}
async function install(){
 const parsed=parse(args,['--dir']);
 const base=await safePath(parsed['--dir']??'.agents/skills/atelier-ds');
 if(await exists(base)&& (await readdir(base)).length)throw new Error('目标 Skill 目录不是空目录，未覆盖。');
 const names=['foundations','surfaces','qa','source-map','brand','material','product-detail','components'];
 const refs=await Promise.all(names.map(async n=>[n+'.md',await bundled('skill/references/'+n+'.md')]));
 const files=await Promise.all([['SKILL.md','skill/SKILL.md'],['tokens.json','src/tokens.json'],['tokens.css','styles/tokens.css'],['atelier.css','styles/atelier.css'],['profiles.css','styles/profiles.css'],['appearance.js','styles/appearance.js'],['appearance.css','styles/appearance.css'],['product-detail.css','styles/product-detail.css'],['product-example.json','examples/jobradar.json'],['components.json','src/components.json'],['components.css','styles/components.css'],['components.js','styles/components.js'],['brief.schema.json','src/brief.schema.json']].map(async ([n,p])=>[n,await bundled(p)]));
 await writeGroup(base,files);
 await writeGroup(join(base,'references'),refs);
 await writeGroup(join(base,'objects'),await Promise.all(['jobradar','resume','atelier'].map(async n=>[n+'.svg',await bundled('assets/objects/'+n+'.svg')])));
 console.log('已安装项目 Skill：'+relative(process.cwd(),base)+'/SKILL.md');
}
async function output(){
 const key=args[0]??'all';
 if(key!=='all'&&!Object.hasOwn(templates,key))throw new Error('未知模板，请先运行 list。');
 const parsed=parse(args.slice(1),['--out','--title','--subtitle']);
 for(const flag of ['--title','--subtitle'])if((parsed[flag]??'').length>340)throw new Error(flag+' 最长 340 个字符。');
 const dir=await safePath(parsed['--out']??'atelier-demo');
 const entries=Object.keys(templates);
 // A full, linked demonstration keeps navigation useful even when one surface is customized.
 const files=entries.map(k=>[k+'.html',render(k,k===key||key==='all'?{title:parsed['--title'],subtitle:parsed['--subtitle']}:{})]);
 files.push(['index.html',render('index')]);
 for(const n of ['tokens.css','atelier.css','profiles.css','examples.css','interactions.js','appearance.js','appearance.css'])files.push([n,await bundled('styles/'+n)]);
 await writeGroup(dir,files);
 console.log(relative(process.cwd(),join(dir,key==='all'?'index.html':key+'.html')));
}
async function compose(check=false){
 const filename=args[0];
 if(!filename||filename.startsWith('--'))throw Error('请提供已填好的项目 brief JSON。');
 const parsed=parse(args.slice(1),check?['--json']:['--out']);
 const brief=await loadBrief(filename,process.cwd());
 const visual=['launch','social'].includes(brief.surface);
 const artwork=visual?composeSvg(brief):null;
 if(check){console.log(JSON.stringify({ok:true,surface:brief.surface,version,export:visual?'HTML + editable SVG':'HTML/CSS/JS'}));return}
 const dir=await safePath(parsed['--out']??'atelier-output');
 const files=[['index.html',composeHtml(brief,artwork)]];
 for(const f of ['tokens.css','atelier.css','profiles.css','composition.css','compose.js','appearance.js','appearance.css'])files.push([f,await bundled('styles/'+f)]);
 if(artwork)files.push(['artwork.svg',artwork]);
 await writeGroup(dir,files);
 console.log(relative(process.cwd(),join(dir,'index.html')));
}
async function kit(){
 const parsed=parse(args,['--out']);
 const dir=await safePath(parsed['--out']??'atelier-kit');
 const files=[['index.html',kitHtml()],['components.json',await bundled('src/components.json')],['tokens.json',await bundled('src/tokens.json')]];
 for(const f of ['tokens.css','atelier.css','profiles.css','appearance.css','appearance.js','components.css','components.js'])files.push([f,await bundled('styles/'+f)]);
 await writeGroup(dir,files);
 await writeGroup(join(dir,'objects'),await Promise.all(['jobradar','resume','atelier'].map(async n=>[n+'.svg',await bundled('assets/objects/'+n+'.svg')])));
 console.log(relative(process.cwd(),join(dir,'index.html')));
}
async function product(){
 const filename=args[0];
 if(!filename||filename.startsWith('--')||isAbsolute(filename))throw Error('请输入项目内的产品 brief JSON。');
 const path=resolve(process.cwd(),filename), real=await (await import('node:fs/promises')).realpath(path);
 const rel=relative(await (await import('node:fs/promises')).realpath(process.cwd()),real);
 if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw Error('产品 brief 不能在项目之外。');
 const opts=parse(args.slice(1),['--out','--catalog']);
 const dir=await safePath(opts['--out']??'product-detail');
 const file=await readFile(real);
 if(file.byteLength>50000)throw Error('产品 brief 超过 50 KB。');
 const html=productPage(JSON.parse(file.toString('utf8')),{catalog:opts['--catalog']??'/'});
 const entries=await Promise.all(['tokens.css','atelier.css','profiles.css','appearance.css','appearance.js','product-detail.css'].map(async n=>[n,await bundled('styles/'+n)]));
 await writeGroup(dir,[['index.html',html],...entries]);
 await writeGroup(join(dir,'objects'),await Promise.all(['jobradar','resume','atelier'].map(async n=>[n+'.svg',await bundled('assets/objects/'+n+'.svg')])));
 console.log(relative(process.cwd(),join(dir,'index.html')));
}
async function scaffold(){
 const type=args[0];
 if(type!=='product-detail'&&!Object.hasOwn(templates,type))throw Error('请输入 list 里的场景名或 product-detail。');
 const opts=parse(args.slice(1),['--out']);
 const dir=await safePath(opts['--out']??'atelier-brief');
 if(type==='product-detail')await writeGroup(dir,[['brief.json',await bundled('examples/jobradar.json')]]);
 else await writeGroup(dir,[['brief.json',await bundled('templates/'+type+'.json')],['brief.schema.json',await bundled('src/brief.schema.json')]]);
 console.log(relative(process.cwd(),join(dir,'brief.json')));
}
try{
 if(cmd==='help'||cmd==='--help'||cmd==='-h')console.log('Atelier DS '+version+'\n  doctor [--json]\n  init [--dir .agents/skills/atelier-ds]\n  list [--json]\n  scaffold <surface> [--out atelier-brief]\n  kit [--out atelier-kit]\n  product <brief.json> [--out product-detail] [--catalog /]\n  check <brief.json>\n  compose <brief.json> [--out atelier-output]\n  render [all|mobile|desktop|site|launch|social|operations|launcher] [--out atelier-demo] [--title TEXT] [--subtitle TEXT]');
 else if(cmd==='--version')console.log(version);
 else if(cmd==='doctor'){
  const json=parse(args,['--json'])['--json'];
  await access(new URL('skill/SKILL.md',root));
  const report={version,node:process.versions.node,ok:nodeOk,runtimeDependencies:0,surfaces:Object.keys(templates)};
  console.log(json?JSON.stringify(report):`Atelier DS ${version} · Node ${report.node} · ${nodeOk?'可运行':'需要 Node 20+'} · 无运行依赖`);
  if(!nodeOk)process.exitCode=1;
 }else if(cmd==='list'){
  const json=parse(args,['--json'])['--json'];
  console.log(json?JSON.stringify(templates):Object.entries(templates).map(([k,v])=>k.padEnd(12)+v.label).join('\n'));
 }else if(!nodeOk)throw new Error('需要 Node 20 或更高版本。');
 else if(cmd==='init')await install();
 else if(cmd==='render')await output();
 else if(cmd==='kit')await kit();
 else if(cmd==='product')await product();
 else if(cmd==='scaffold')await scaffold();
 else if(cmd==='check')await compose(true);
 else if(cmd==='compose')await compose();
 else throw new Error('未知命令：'+cmd);
}catch(e){console.error('Atelier DS: '+e.message);process.exitCode=1}
