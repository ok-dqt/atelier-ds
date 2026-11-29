import {esc} from './render.mjs';
import {appearance} from './appearance.mjs';

const catalogObjects=['jobradar','resume','atelier'];
const line=(v,k,max=160)=>{
 if(typeof v!=='string'||!v.trim()||v.length>max||/\p{Cc}/u.test(v))throw new Error(k+' 格式无效。');
 return v.trim();
};
const url=(v,k)=>{
 v=line(v,k,400);
 if(/^\/(?!\/)[a-z0-9][a-z0-9/._-]*(?:#[a-z0-9_-]+)?$/i.test(v)&&!v.split(/[\/#]/).includes('..'))return v;
 try{const u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
 throw new Error(k+' 必须是 HTTPS 或本站路径。');
};
const fields=(v,names,k)=>{
 if(!v||typeof v!=='object'||Array.isArray(v))throw new Error(k+' 应为对象。');
 for(const n of Object.keys(v))if(!names.includes(n))throw new Error(k+' 出现未知字段 '+n);
};
const pair=(v,k)=>{fields(v,['title','body'],k);return {title:line(v.title,k+' 标题',36),body:line(v.body,k+' 说明')}};
const link=(v,k)=>{fields(v,['label','href'],k);return {label:line(v.label,k+' 标签',32),href:url(v.href,k+' 链接')}};
export function validateProduct(v){
 fields(v,['name','category','heading','summary','object','primary','secondary','overview','steps','note','command'],'产品 brief');
 if(!catalogObjects.includes(v.object))throw new Error('object 只能是 '+catalogObjects.join('、')+'。');
 const group=(a,k,min,max)=>{if(!Array.isArray(a)||a.length<min||a.length>max)throw new Error(k+' 需要 '+min+'–'+max+' 条。');return a.map(x=>pair(x,k))};
 return {
  name:line(v.name,'名称',38),category:line(v.category,'类别',26),heading:line(v.heading,'标题',45),summary:line(v.summary,'摘要'),
  object:v.object,primary:link(v.primary,'主操作'),secondary:v.secondary?link(v.secondary,'次操作'):null,
  overview:group(v.overview,'能力',2,3),steps:group(v.steps,'步骤',2,4),note:v.note?line(v.note,'备注'):null,command:v.command?line(v.command,'命令',260):null
 };
}
export function productPage(input,{assets='./',catalog='/',studio='DesignTime Studio'}={}){
 const b=validateProduct(input);
 if(!/^(?:\.\/|\/(?!\/)[a-z0-9/._-]*)$/i.test(assets)||!assets.endsWith('/')||assets.split('/').includes('..'))throw Error('非法资源目录。');
 catalog=catalog==='/'?'/':url(catalog,'返回入口');
 const a=(x,c)=>x?`<a class="at-button ${c}" href="${esc(x.href)}">${esc(x.label)}</a>`:'';
 const rows=(items)=>items.map(x=>`<li><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p></li>`).join('');
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(b.summary)}"><meta name="color-scheme" content="light dark">
<title>${esc(b.name)} · ${esc(studio)}</title>
<link rel="icon" type="image/svg+xml" href="${assets}objects/${b.object}.svg">
<script src="${assets}appearance.js"></script><link rel="stylesheet" href="${assets}atelier.css"><link rel="stylesheet" href="${assets}appearance.css"><link rel="stylesheet" href="${assets}product-detail.css">
</head><body class="at-product-page">
<a class="at-product-skip" href="#main">跳到正文</a>
<header class="at-product-bar"><div class="at-product-shell"><a class="at-product-studio" href="${esc(catalog)}">${esc(studio)}</a>${appearance()}</div></header>
<main id="main" class="at-product-shell">
<nav class="at-product-crumb" aria-label="当前位置"><a href="${esc(catalog)}">产品目录</a><span aria-hidden="true">/</span><span aria-current="page">${esc(b.name)}</span></nav>
<header class="at-product-hero">
 <div class="at-product-intro"><p class="at-product-label">${esc(b.category)}</p><h1>${esc(b.name)}</h1><h2>${esc(b.heading)}</h2><p class="at-product-lead">${esc(b.summary)}</p>
 <div class="at-product-actions">${a(b.primary,'at-button-primary')}${a(b.secondary,'at-product-secondary')}</div></div>
 <figure class="at-product-object" data-object="${b.object}"><img class="at-object-icon" src="${assets}objects/${b.object}.svg" width="142" height="142" alt=""><figcaption>${esc(b.name)}</figcaption></figure>
</header>
<section class="at-product-section" aria-labelledby="features"><h2 id="features">它能做什么</h2><ul class="at-product-benefits" data-columns="${b.overview.length}">${rows(b.overview)}</ul></section>
<section class="at-product-section at-product-start" aria-labelledby="get-started"><h2 id="get-started">如何开始</h2><div><ol class="at-product-steps">${rows(b.steps)}</ol>
${b.command?`<pre class="at-product-code" aria-label="终端命令"><code>${esc(b.command)}</code></pre>`:''}
${b.note?`<p class="at-product-note">${esc(b.note)}</p>`:''}</div></section>
</main><footer class="at-product-footer at-product-shell"><a href="${esc(catalog)}">返回产品目录</a><span>${esc(studio)}</span></footer>
</body></html>\n`;
}
