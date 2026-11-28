'use strict';
for(const root of document.querySelectorAll('[data-store]')){
 const inputs=[...root.querySelectorAll('input[data-key]')];
 const key='atelier-ds-0.2:'+root.dataset.store;
 let store=true;
 try{
  const values=JSON.parse(localStorage.getItem(key)||'{}');
  for(const input of inputs)if(typeof values[input.dataset.key]==='boolean')input.checked=values[input.dataset.key];
 }catch{store=false}
 const status=root.querySelector('[data-runtime-status]');
 function save(){
  if(store)try{
   localStorage.setItem(key,JSON.stringify(Object.fromEntries(inputs.map(i=>[i.dataset.key,i.checked]))));
   if(status)status.textContent='已保存到此浏览器。';
   return;
  }catch{store=false}
  if(status)status.textContent='仅在本页保留。';
 }
 root.addEventListener('change',e=>{if(e.target.matches('input[data-key]'))save()});
 root.querySelector('[data-reset]')?.addEventListener('click',()=>{for(const input of inputs)input.checked=input.defaultChecked;save()});
}
const filters=[...document.querySelectorAll('button[data-filter]')];
const rows=[...document.querySelectorAll('article[data-status]')];
for(const x of filters)x.addEventListener('click',()=>{
 for(const b of filters)b.setAttribute('aria-pressed',String(b===x));
 let visible=0;
 for(const row of rows){row.hidden=x.dataset.filter!=='all'&&row.dataset.status!==x.dataset.filter;if(!row.hidden)visible++}
 const empty=document.querySelector('[data-empty]');if(empty)empty.hidden=visible>0;
});
document.addEventListener('click',e=>{if(e.target.closest('button[data-print]'))window.print()});
const launcher=document.querySelector('[data-launch-theme]');
if(launcher){
 launcher.querySelector('[data-theme-choice]')?.addEventListener('change',e=>{
  if(['classic','mist','graphite'].includes(e.target.value))launcher.dataset.launchTheme=e.target.value;
 });
 const columns=[...launcher.querySelectorAll('[data-columns]')];
 for(const x of columns)x.addEventListener('click',()=>{
  launcher.dataset.grid=x.dataset.columns;
  for(const b of columns)b.setAttribute('aria-pressed',String(b===x));
 });
}
const exportPng=document.querySelector('[data-save-png]');
if(exportPng)exportPng.addEventListener('click',async()=>{
 const artwork=document.querySelector('[data-artwork]'), status=document.querySelector('[data-png-status]');
 exportPng.disabled=true;
 try{
  await artwork.decode();
  const canvas=document.createElement('canvas');
  canvas.width=artwork.naturalWidth;canvas.height=artwork.naturalHeight;
  canvas.getContext('2d').drawImage(artwork,0,0);
  const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
  if(!blob)throw Error('无法导出 PNG');
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download='atelier-'+document.body.dataset.atProfile+'.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(u),60000);
  status.textContent='PNG 已生成：'+canvas.width+' × '+canvas.height+'。';
 }catch{status.textContent='当前浏览器无法生成 PNG，可使用 SVG 源文件。';}
 finally{exportPng.disabled=false;}
});
