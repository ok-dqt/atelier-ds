import {appearance} from './appearance.mjs';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {dirname,resolve,relative,sep,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
const {art:artPalette}=JSON.parse(await readFile(new URL('./tokens.json',import.meta.url),'utf8'));
import {esc,templates} from './render.mjs';
const colors={blue:['#3869AD','#6E9EDA','#152955','#F3F7FC'],red:['#A83942','#D26972','#512532','#FFF6F6'],green:['#3A6E4C','#73A286','#233E37','#F1F7F3']};
export const surfaces=Object.keys(templates);
const keys=(d,valid,field)=>{if(!d||typeof d!=='object'||Array.isArray(d))throw Error(field+' 必须是对象。');for(const k of Object.keys(d))if(!valid.includes(k))throw Error(field+' 出现未知字段 '+k);};
function itemText(d,k,n,required=false){
 const v=d[k];
 if(v===undefined&&!required)return '';
 if(typeof v!=='string'||[...v].length>n||!v.trim()||/\p{Cc}/u.test(v))throw Error(k+' 必须是 1–'+n+' 字的单行文字。');
 return v.trim();
}
const urlFor=v=>{if(!v)return '';let u;try{u=new URL(v)}catch{throw Error('链接必须是绝对 HTTPS URL。')}if(u.protocol!=='https:'||u.username||u.password)throw Error('链接必须是无凭据的 HTTPS URL。');return u.href;};
export function validate(d){
 keys(d,['surface','title','summary','brand','label','source','accent','items','image','grid','theme','layout','artMode'],'brief');
 if(!surfaces.includes(d.surface))throw Error('surface 必须是 '+surfaces.join(', ')+' 之一。');
 const limit=['launch','social'].includes(d.surface)?3:d.surface==='launcher'?16:8;
 if(!Array.isArray(d.items)||d.items.length<1||d.items.length>limit)throw Error('当前场景需要 1–'+limit+' 个条目。');
 const b={surface:d.surface,title:itemText(d,'title',72,true),summary:itemText(d,'summary',220,true),brand:itemText(d,'brand',36)||'Atelier DS',label:itemText(d,'label',25)||templates[d.surface].label,source:itemText(d,'source',140),accent:d.accent??'blue'};
 if(!Object.hasOwn(colors,b.accent))throw Error('accent 仅支持 blue、red、green。');
 b.items=d.items.map((i,n)=>{
  keys(i,['title','detail','url','checked','status'],'items['+n+']');
  if(i.checked!==undefined&&typeof i.checked!=='boolean')throw Error('checked 必须是布尔值。');
  if(i.status!==undefined&&!['todo','doing','done'].includes(i.status))throw Error('status 必须是 todo、doing 或 done。');
  return {title:itemText(i,'title',55,true),detail:itemText(i,'detail',150),url:urlFor(itemText(i,'url',300)),checked:i.checked??false,status:i.status??'todo'};
 });
 if(b.surface==='launcher'){
  if(d.grid!==undefined&&![3,4].includes(d.grid))throw Error('应用桌面仅支持 3 或 4 列。');
  if(d.theme!==undefined&&!['classic','mist','graphite'].includes(d.theme))throw Error('未知应用桌面主题。');
  if(b.items.some(i=>!i.url))throw Error('应用桌面每个入口必须有有效 HTTPS 地址。');
  b.grid=d.grid??3;b.theme=d.theme??'classic';
 }else if(d.grid!==undefined||d.theme!==undefined)throw Error('grid 和 theme 只适用于应用桌面。');
 const layouts={launch:['reveal','statement'],social:['editorial','statement']};
 if(d.layout!==undefined&&!layouts[b.surface]?.includes(d.layout))throw Error('当前场景不支持该物料版式。');
 if(layouts[b.surface])b.layout=d.layout??layouts[b.surface][0];
 if(d.artMode!==undefined&&(!layouts[b.surface]||!['light','dark'].includes(d.artMode)))throw Error('artMode 只适用图卡，值为 light 或 dark。');
 if(d.artMode!==undefined)b.artMode=d.artMode;
 if(b.layout==='statement'&&d.image!==undefined)throw Error('宣言版式只排文字；有配图请切换版式。');
 if(d.image!==undefined){

  if(!['site','launch','social'].includes(d.surface))throw Error('此场景不支持品牌配图。');
  keys(d.image,['path','alt','credit','rights'],'image');
  if(!['own','licensed','permission'].includes(d.image.rights))throw Error('配图必须明确是自有、获许可或已授权。');
  b.image={path:itemText(d.image,'path',180,true),alt:itemText(d.image,'alt',150,true),credit:itemText(d.image,'credit',100,true),rights:d.image.rights};
 }
 return b;
}
export async function loadBrief(file,cwd){
 const cwdReal=await realpath(cwd);
 async function local(name,base){
  if(isAbsolute(name))throw Error('只接受当前项目内的相对文件。');
  const p=resolve(base,name);
  const safe=v=>{const r=relative(cwdReal,v);return r&&!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep)};
  if(!safe(p)||!safe(await realpath(p))||(await lstat(p)).isSymbolicLink())throw Error('文件路径越出当前项目或使用符号链接。');
  return p;
 }
 const p=await local(file,cwdReal);
 if((await lstat(p)).size>65536)throw Error('Brief JSON 限 64KB。');
 const b=validate(JSON.parse(await readFile(p,'utf8')));
 if(b.image){
  const img=await local(b.image.path,dirname(p));const info=await lstat(img);
  if(!info.isFile()||info.size>5*1024*1024)throw Error('配图只接受不超过 5 MB 的 PNG/JPEG。');
  const raw=await readFile(img);
  const png=raw.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpg=raw[0]===255&&raw[1]===216&&raw[2]===255;
  if(!png&&!jpg)throw Error('配图格式须为 PNG/JPEG。');
  b.image.data='data:image/'+(png?'png':'jpeg')+';base64,'+raw.toString('base64');
 }
 return b;
}
const primitive=(b,letter=esc([...b.brand][0]))=>{
 const [c,l,d]=colors[b.accent];
 return `<svg viewBox="0 0 96 96" role="img" aria-label="${esc(b.brand)} 原创标记" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="satin" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#adb4bd"/></linearGradient><linearGradient id="enamel" x2=".1" y2="1"><stop stop-color="${l}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><rect x="7" y="7" width="82" height="82" rx="18" fill="url(#satin)" stroke="#8d949f"/><rect x="12" y="12" width="72" height="72" rx="14" fill="url(#enamel)" stroke="${c}"/><path d="M18 26Q22 17 34 17H68" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"/><text x="48" y="65" text-anchor="middle" fill="white" font-family="sans-serif" font-size="47" font-weight="650">${letter}</text></svg>`;
};
const nav=b=>`<div class="at-composition-nav"><strong>${esc(b.brand)}</strong><span>${esc(b.label)}</span></div>`;
const statuses={todo:'待开始',doing:'进行中',done:'已完成'};
const caption=b=>b.source?`<p class="at-caption">来源：${esc(b.source)}</p>`:'';
const links=i=>i.url?`<a class="at-button" href="${esc(i.url)}">打开${esc(i.title)}</a>`:'';
const factRows=b=>b.items.map(i=>`<li><strong>${esc(i.title)}</strong>${i.detail?`<span>${esc(i.detail)}</span>`:''}${i.url?`<a href="${esc(i.url)}">原文</a>`:''}</li>`).join('');
const full=(b,inner)=>`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${esc(b.title)}</title><script src="./appearance.js"></script><link rel="stylesheet" href="./atelier.css"><link rel="stylesheet" href="./composition.css"><link rel="stylesheet" href="./appearance.css"><script src="./compose.js" defer></script></head><body data-at-profile="${b.surface}"><div class="at-modebar at-no-print">${appearance()}</div>${inner}</body></html>\n`;
export function composeHtml(b, artwork){
 const title=esc(b.title),summary=esc(b.summary);
 const id=createHash('sha256').update(JSON.stringify({...b,image:undefined})).digest('hex').slice(0,18);
 const side=`<aside><ul>${b.items.map((i,n)=>`<li><a href="#item-${n}">${esc(i.title)}</a></li>`).join('')}</ul></aside>`;
 const logo=`<div class="at-feature-icon">${primitive(b)}</div>`;
 const hero=`<header class="at-feature-header">${logo}<h1>${title}</h1><p>${summary}</p></header>`;
 const touch=b.items.map((i,n)=>`<label class="at-setting"><span><strong>${esc(i.title)}</strong>${i.detail?`<small>${esc(i.detail)}</small>`:''}</span><span class="at-switch"><input type="checkbox" data-key="${n}" ${i.checked?'checked':''}></span></label>`).join('');
 const ops=b.items.map((i,n)=>`<tr><td><label><input type="checkbox" data-key="${n}" ${i.checked||i.status==='done'?'checked':''}> ${esc(i.title)}</label></td><td>${esc(i.detail)||'—'}</td><td>${i.url?`<a href="${esc(i.url)}">打开资料</a>`:'—'}</td></tr>`).join('');
 const asset=b.image?`<figure class="at-real-image"><img src="${b.image.data}" alt="${esc(b.image.alt)}"><figcaption>${esc(b.image.credit)}</figcaption></figure>`:'';
 let html;
 if(b.surface==='mobile')html=`<div class="at-production-phone" data-store="${id}"><header class="at-os-bar"><span></span><h1 class="at-os-bar-title">${title}</h1><button type="button" class="at-text-button" data-reset>还原</button></header><main><p class="at-mobile-lead">${summary}</p><section class="at-group" aria-label="设置选项">${touch}</section>${caption(b)}<p class="at-caption" data-runtime-status role="status"></p></main></div>`;
 if(b.surface==='desktop')html=`<main class="at-frame"><section class="at-window"><header class="at-window-bar"><span class="at-window-dots" aria-hidden="true"><i></i><i></i><i></i></span><strong>${esc(b.brand)}</strong></header><div class="at-production-desk">${side}<section><h1>${title}</h1><p>${summary}</p><div class="at-segment" aria-label="按状态筛选"><button type="button" data-filter="all" aria-pressed="true">全部</button><button type="button" data-filter="done" aria-pressed="false">已完成</button><button type="button" data-filter="todo" aria-pressed="false">待办</button></div><div class="at-work-items">${b.items.map((i,n)=>`<article class="at-row" id="item-${n}" data-status="${i.status}"><div><strong>${esc(i.title)}</strong><p>${esc(i.detail)}</p>${links(i)}</div><span class="at-pill">${statuses[i.status]}</span></article>`).join('')}</div><p data-empty hidden>没有符合当前状态的条目。</p>${caption(b)}</section></div></section></main>`;
 if(b.surface==='site')html=`${nav(b)}<main class="at-live-site">${hero}${asset}<div class="at-product-grid">${b.items.map(i=>`<article class="at-panel"><h2>${esc(i.title)}</h2><p>${esc(i.detail)}</p>${links(i)}</article>`).join('')}</div>${caption(b)}</main>`;
 if(b.surface==='launch'||b.surface==='social')html=`${nav(b)}<main class="at-graphic-work"><figure class="at-graphic at-graphic-${b.surface}"><img data-artwork src="${artwork?'data:image/svg+xml;base64,'+Buffer.from(artwork).toString('base64'):'./artwork.svg'}" alt="${esc(b.title+'：'+b.summary+(b.image?'；配图：'+b.image.alt:''))}"></figure><section class="at-art-meta" aria-label="物料正文"><h1>${title}</h1><p>${summary}</p><ul class="at-facts">${factRows(b)}</ul>${caption(b)}${b.image?`<p class="at-caption">配图：${esc(b.image.credit)}</p>`:''}<div class="at-stack"><button type="button" class="at-button at-button-primary" data-save-png>导出 PNG</button><a class="at-button" href="./artwork.svg" download>下载 SVG 源文件</a><p data-png-status role="status"></p></div></section></main>`;
 if(b.surface==='launcher')html=`<main class="at-launch-body" data-launch-theme="${b.theme}" data-grid="${b.grid}"><header class="at-launch-head"><div><h1>${title}</h1><p>${summary}</p></div><label>材质 <select data-theme-choice aria-label="桌面材质"><option value="classic"${b.theme==='classic'?' selected':''}>经典</option><option value="mist"${b.theme==='mist'?' selected':''}>白雾</option><option value="graphite"${b.theme==='graphite'?' selected':''}>石墨</option></select></label></header><div class="at-segment at-launch-layout" aria-label="图标布局"><button type="button" data-columns="3" aria-pressed="${b.grid===3}">九宫格</button><button type="button" data-columns="4" aria-pressed="${b.grid===4}">十六宫格</button></div><nav class="at-launchtile-grid" aria-label="工作工具">${b.items.map((i,n)=>`<a class="at-launch-link" href="${esc(i.url)}"${i.detail?` title="${esc(i.detail)}"`:''}><span class="at-launch-glyph" data-tone="${n%4}" aria-hidden="true">${esc([...i.title][0])}</span><small>${esc(i.title)}</small></a>`).join('')}${Array.from({length:16-b.items.length},(_,i)=>`<span class="at-launch-slot" aria-hidden="true"${i+b.items.length>=9?' data-over-nine':''}></span>`).join('')}</nav>${caption(b)}</main>`;
 if(b.surface==='operations')html=`${nav(b)}<main class="at-ops-doc at-frame" data-store="${id}"><header><h1>${title}</h1><p>${summary}</p></header><table class="at-table"><thead><tr><th scope="col">确认项</th><th scope="col">执行口径</th><th scope="col">资料</th></tr></thead><tbody>${ops}</tbody></table>${caption(b)}<p role="status" data-runtime-status></p><div class="at-no-print"><button type="button" data-print class="at-button at-button-primary">打印或另存 PDF</button> <button type="button" data-reset class="at-button">还原清单</button></div></main>`;
 return full(b,html);
}
const seg=new Intl.Segmenter('zh',{granularity:'grapheme'});
function wrap(text,width,max,field){
 const tokens=text.match(/[A-Za-z0-9][A-Za-z0-9._@/#:+-]*|[^\sA-Za-z0-9]|\s+/gu)??[];
 const lines=[];let line='',size=0;
 const units=s=>[...seg.segment(s)].reduce((n,{segment:g})=>n+(/^[\x00-\x7f]$/.test(g)?.61:1.05),0);
 for(const t of tokens){
  const tw=units(t);
  if(tw>width)throw Error(field+' 含过长的名称或字符段，请缩短。');
  if(size+tw>width && line.trim() && !'，。！？、；：）》」'.includes(t)){lines.push(line.trim());line='';size=0}
  if(line||t.trim()){line+=t;size+=tw}
 }
 if(line.trim())lines.push(line.trim());
 if(lines.length>max)throw Error(field+' 超出版面，请缩短内容。');
 return lines;
}
const svgText=(arr,x,y,lineH,size,fill,weight=400,anchor='start')=>arr.map((s,i)=>`<text x="${x}" y="${y+i*lineH}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`).join('');
export function composeSvg(b){
 const social=b.surface==='social', layout=b.layout??(social?'editorial':'reveal');
 const w=social?1080:1600,h=social?1440:900, c=social?84:104;
 const statement=layout==='statement';
 const mode=b.artMode??(social&&!statement?'light':'dark');
 const {ink,muted,rule,accent}=artPalette[mode];
 const baseBg=statement&&mode==='dark'?artPalette.statementDark[b.accent]:artPalette[mode].bg;
 const typeHeight=social?80:76;
 const hasImage=Boolean(b.image);
 const budget=social?10:(hasImage?9:statement?15:18);
 let title=wrap(b.title,budget,social?3:2,'标题');
 if(title.length>1){
  const split=b.title.match(/^(.+?[，。；：])(.+)$/u);
  if(split){
   const a=wrap(split[1],budget,3,'标题');
   const z=wrap(split[2].trim(),budget,3,'标题');
   if(a.length===1&&z.length===1)title=[a[0],z[0]];
  }
 }
 const summary=wrap(b.summary,social?27:(hasImage?22:37),social?4:3,'摘要');
 const tx=statement||!social&&!hasImage?w/2:c;
 const anchor=tx===c?'start':'middle';
 const ty=social?(statement?340:248):(statement?285:hasImage?280:243);
 const sy=ty+(title.length-1)*(typeHeight+12)+(social?81:73);
 const after=sy+(summary.length-1)*42;
 const facts=b.items.flatMap(i=>wrap(i.title+(i.detail?'：'+i.detail:''),social?30:(hasImage?25:41),2,'条目'));
 const stageY=hasImage&&social?after+58:167;
 const imgH=social?300:530;
 const image=hasImage?`<image href="${b.image.data}" x="${social?c:802}" y="${stageY}" width="${social?w-c*2:694}" height="${imgH}" preserveAspectRatio="xMidYMid meet"/>`:'';
 const listY=hasImage&&social?stageY+imgH+67:social?Math.max(after+100,statement?860:650):Math.max(after+86,hasImage?537:554);
 const step=social?49:34, footerY=h-92;
 if(listY+(facts.length-1)*step>footerY-45)throw Error('正文或条目超出版面，请缩短或拆成另一张卡。');
 const factX=(hasImage&&!social)||(social&&!statement)?c:w/2;
 const factAnchor=factX===c?'start':'middle';
 const sign=wrap(b.source||b.brand,social?37:55,1,'来源');
 const edited=social&&!statement&&!hasImage;
 const rowBlock=edited?b.items.map((i,n)=>{
  const y=listY+n*172;
  const label=wrap(i.title,23,1,'条目标题');
  const detail=i.detail?wrap(i.detail,23,2,'条目说明'):[];
  if(y+(detail.length?49+(detail.length-1)*45:0)>footerY-51)throw Error('图卡正文超出版面，请缩短或拆成另一张卡。');
  return '<path d="M'+c+' '+(y-54)+'h'+(w-2*c)+'" stroke="'+rule+'" stroke-opacity=".46"/>'+svgText(label,c,y,45,35,ink,650)+svgText(detail,c,y+49,45,31,muted);
 }).join(''):'';
 const credit=hasImage?svgText(wrap('配图：'+b.image.credit,social?37:55,1,'配图署名'),c,footerY+31,22,21,muted):'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" lang="zh-CN" role="img" aria-label="${esc(b.title)}" data-layout="${layout}" data-art-mode="${mode}"><g font-family="PingFang SC, Noto Sans CJK SC, Microsoft YaHei, sans-serif"><rect width="${w}" height="${h}" fill="${baseBg}"/><rect x="${c}" y="75" width="27" height="5" fill="${accent[b.accent]}"/>${svgText([b.brand],c,112,29,25,ink,650)}${svgText([b.label],w-c,112,29,22,muted,500,'end')}<path d="M${c} 137h${w-2*c} M${c} ${footerY-34}h${w-2*c}" stroke="${rule}"/>${svgText(title,tx,ty,typeHeight+12,typeHeight,ink,690,anchor)}${svgText(summary,tx,sy,42,30,muted,450,anchor)}${image}${edited?rowBlock:`<path d="M${factAnchor==='start'?factX:(w-46)/2} ${listY-47}h46" stroke="${accent[b.accent]}" stroke-width="3"/>${svgText(facts,factX,listY,step,27,ink,450,factAnchor)}`}${svgText(sign,c,footerY,26,22,muted)}${credit}</g></svg>\n`;
}
