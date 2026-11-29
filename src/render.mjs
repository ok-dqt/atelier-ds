import {appearance,version} from './appearance.mjs';
const escapeMap = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
export const esc = val => String(val).replace(/[&<>"']/g,c=>escapeMap[c]);
const art = `<div class="at-artwork"><svg viewBox="0 0 320 190" role="img" aria-label="原创绘图：一块带旋钮和指示灯的工作台面板" xmlns="http://www.w3.org/2000/svg"><rect x="25" y="30" width="270" height="130" rx="12" fill="var(--at-surface-recessed)" stroke="var(--at-hardware-rim)" stroke-width="2"/><rect x="42" y="47" width="164" height="96" rx="6" fill="var(--at-surface-raised)" stroke="var(--at-strong-border)"/><path d="M62 117l24-13 21 5 20-31 20 12 31-17" fill="none" stroke="var(--at-link)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="251" cy="95" r="24" fill="var(--at-surface)" stroke="var(--at-hardware-rim)" stroke-width="2"/><path d="M241 85l10 10" stroke="var(--at-ink)" stroke-width="3" stroke-linecap="round"/><circle cx="251" cy="130" r="4" fill="var(--at-link)"/></svg></div>`;
export const templates={
 mobile:{label:'移动界面',title:'我的偏好',subtitle:'让工作台按你的节奏运行。'},
 desktop:{label:'桌面工具',title:'工作台',subtitle:'看清正在处理什么，决定下一步做什么。'},
 site:{label:'个人／产品站',title:'把重复的事做成工具。',subtitle:'一个小工作室，做装得下日常工作的工具。'},
 launch:{label:'发布与营销',title:'工作有章法。',subtitle:'从一张清单开始，把项目交到下一位手上。'},
 social:{label:'社媒与小红书',title:'一个流程，至少跑两次。',subtitle:'第一遍梳理步骤，第二遍验证接手人能否独立完成。'},
 launcher:{label:'应用桌面',title:'工具桌面',subtitle:'在网格里组织常用工具，不需要从长菜单里找。'},
 operations:{label:'OPC 运营文件',title:'上线检查单',subtitle:'把负责人、状态和验收条件写清楚。'}
};
const menu=()=>Object.entries(templates).map(([k,v])=>`<li><a href="./${k}.html">${v.label}</a></li>`).join('');
const renderRow=(label,status)=>`<div class="at-row"><b>${label}</b><span class="at-pill">${status}</span></div>`;
const dialog=(id,title,copy)=>`<dialog class="at-dialog" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2><p>${copy}</p><form method="dialog"><button class="at-button" autofocus>关闭</button></form></dialog>`;
const button=(label,id)=>`<button type="button" class="at-button at-button-primary" data-dialog="${id}">${label}</button>`;
const heading=(label,title,sub)=>`<p class="at-kicker">${label}</p><h1 class="at-heading">${title}</h1><p class="at-intro at-muted">${sub}</p>`;
const scripts=`<script src="./interactions.js" defer></script>`;
const frame=(title,key,body)=>`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${title} · Atelier DS</title><script src="./appearance.js"></script><link rel="stylesheet" href="./atelier.css"><link rel="stylesheet" href="./examples.css"><link rel="stylesheet" href="./appearance.css">${scripts}</head>
<body data-at-profile="${key==='index'?'site':key}"><main class="at-frame"><header class="at-head at-no-print"><strong>ATELIER DS</strong>${key==='index'?'<span class="at-pill">设计系统 '+version+'</span>':'<a href="./index.html">全部示例</a>'}${appearance()}</header>${body}</main></body></html>\n`;
export function render(key, {title,subtitle}={}){
 if(key==='index')return frame('设计示例','index',`<section class="at-hero"><div>${heading('DesignTime Studio','有质感的工作界面','一套设计语言，七个可以直接打开的场景。')}`+
 `<ul class="at-catalog" aria-label="场景">${menu()}</ul></div>${art}</section>`);
 if(!Object.hasOwn(templates,key))throw new Error('未知模板：'+key);
 const base=templates[key], t=esc(title??base.title), s=esc(subtitle??base.subtitle);
 const h=heading(base.label,t,s);
 const variants={
 mobile:()=>`<div class="at-phone">${h}<section class="at-panel at-settings" aria-labelledby="pref"><h2 id="pref">工作台设置</h2><label>显示每日摘要<input type="checkbox" checked></label><label>减少通知<input type="checkbox"></label><hr class="at-divider">${button('查看显示说明','pref-help')}</section></div>${dialog('pref-help','偏好说明','这是可操作的界面示例；刷新时恢复默认，不会修改设备设置。')}`,
 desktop:()=>`${h}<div class="at-pane"><aside class="at-panel"><h2>项目</h2><a href="#queue">待处理</a><br><a href="#done">已交付</a></aside><div class="at-stack"><section class="at-panel" id="queue"><h2>待处理</h2><div class="at-stack">${renderRow('校对一期图卡','待审')}${renderRow('验证移动端交互','处理中')}</div></section><section class="at-panel" id="done"><h2>已交付</h2><p class="at-empty">还没有交付记录。</p></section></div></div>`,
 site:()=>`<section class="at-hero"><div>${h}<a class="at-button at-button-primary" href="#tools">看工具</a></div>${art}</section><hr class="at-divider"><section class="at-grid" id="tools" aria-label="产品"><article class="at-panel"><h2>工作台</h2><p>集中查看待办和验收。</p>${button('使用说明','site-help')}</article><article class="at-panel"><h2>运营模板</h2><p>从一份清单开始协作。</p><a class="at-button" href="./operations.html">查看示例</a></article></section>${dialog('site-help','工作台使用说明','打开示例后，选择待处理任务，核对状态和负责人的下一步。')}`,
 launch:()=>`<article class="at-canvas"><p class="at-kicker">DESIGNTIME STUDIO / 发布卡</p><div><h1 class="at-heading">${t}</h1><p class="at-intro">${s}</p></div><strong>组织一件事，不只展示一件事。</strong></article><p class="at-no-print">画布：1600 × 900，网页中等比预览。</p>`,
 social:()=>`<article class="at-social"><p class="at-kicker">工作手记 / 01</p><div><h1 class="at-heading">${t}</h1><p>${s}</p></div>${art}<p class="at-muted">Atelier DS · 原创示意</p></article><p class="at-no-print">画布：1080 × 1440，网页中等比预览。中间示意图可替换为有权使用的原图。</p>`,
 launcher:()=>`<div class="at-phone">${h}<section class="at-launchtile-grid"><a class="at-launch-link" href="./mobile.html"><span class="at-launch-glyph" data-tone="0">设</span><small>设置</small></a><a class="at-launch-link" href="./desktop.html"><span class="at-launch-glyph" data-tone="1">台</span><small>工作台</small></a><a class="at-launch-link" href="./site.html"><span class="at-launch-glyph" data-tone="2">站</span><small>网站</small></a></section></div>`,
 operations:()=>`<article class="at-doc">${h}<div class="at-ops"><div class="at-panel"><b>负责人</b><p>项目主理人</p></div><div class="at-panel"><b>状态</b><p>待验收</p></div><div class="at-panel"><b>修订</b><p>v0.1 示例</p></div></div><h2>验收事项</h2><table class="at-table"><thead><tr><th scope="col">事项</th><th scope="col">通过条件</th></tr></thead><tbody><tr><td>内容</td><td>核对原始依据和使用许可</td></tr><tr><td>可访问性</td><td>键盘、焦点及窄屏检查通过</td></tr><tr><td>交接</td><td>接手人能用新样例独立完成</td></tr></tbody></table><p><button type="button" class="at-button at-no-print" data-print>打印／另存为 PDF</button></p></article>`
 };
 return frame(t,key,variants[key]());
}
