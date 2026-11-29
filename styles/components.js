(() => {
 'use strict';
 const announce=(message)=>{
  let target=document.querySelector('.ak-toast');
  if(!target&&message){target=document.createElement('div');target.className='ak-toast';target.setAttribute('role','status');target.setAttribute('aria-live','polite');document.body.append(target)}
  if(target)target.textContent=message;
 };
 const select=(root,tab,focus)=>{
  for(const b of root.querySelectorAll('[role=tab]')){
   const chosen=b===tab;
   b.setAttribute('aria-selected',String(chosen));b.tabIndex=chosen?0:-1;
   const panel=document.getElementById(b.getAttribute('aria-controls'));
   if(panel)panel.hidden=!chosen;
  }
  if(focus)tab.focus();
 };
 for(const dialog of document.querySelectorAll('dialog.at-dialog')){
   dialog.addEventListener('close',()=>{const back=dialog.atTrigger; if(back?.isConnected)back.focus({preventScroll:true});});
 }
 document.addEventListener('click',async e=>{
  if(!(e.target instanceof Element))return;
  const trigger=e.target.closest('button');
  if(!trigger||trigger.disabled)return;
  if(trigger.dataset.akAnnounce)announce(trigger.dataset.akAnnounce);
  if(trigger.hasAttribute('data-ak-clear'))announce('');
  if(trigger.hasAttribute('data-ak-toggle')){const on=trigger.getAttribute('aria-pressed')!=='true';trigger.setAttribute('aria-pressed',String(on));trigger.firstElementChild.textContent=on?'★':'☆'}
  if(trigger.dataset.akDialog){
   const dialog=document.getElementById(trigger.dataset.akDialog);
   if(dialog?.showModal&&!dialog.open){dialog.atTrigger=trigger;dialog.showModal()}
  }
  const tabs=trigger.closest('[data-ak-tabs]');
  if(tabs&&trigger.matches('[role=tab]'))select(tabs,trigger,false);
  const pager=trigger.closest('[data-ak-pagination]');
  if(pager&&trigger.dataset.akStep){
   const n=Math.max(1,Math.min(3,Number(pager.dataset.page||1)+Number(trigger.dataset.akStep)));
   pager.dataset.page=String(n);pager.querySelector('[data-ak-page]').textContent='第 '+n+' / 3 页';
   pager.querySelector('[data-ak-step="-1"]').disabled=n===1;
   pager.querySelector('[data-ak-step="1"]').disabled=n===3;
   if(trigger.disabled)pager.querySelector('button:not(:disabled)')?.focus();
  }
  if(trigger.hasAttribute('data-ak-loading')){
   const box=trigger.closest('[data-ak-load]'), pending=box.querySelector('.ak-skeleton'), done=box.querySelector('[data-ak-loaded]');
   pending.hidden=!pending.hidden; pending.setAttribute('aria-busy',String(!pending.hidden));
   done.hidden=!pending.hidden;trigger.textContent=pending.hidden?'恢复加载':'显示内容';
  }
  if(trigger.hasAttribute('data-ak-copy')){
   const code=trigger.closest('.ak-source').querySelector('code');
   try{await navigator.clipboard.writeText(code.textContent);announce('示例 HTML 已复制')}
   catch{const r=document.createRange();r.selectNodeContents(code);const s=window.getSelection();s.removeAllRanges();s.addRange(r);announce('无法直接复制，已选中代码')}
  }
 });
 document.addEventListener('input', e=>{
  const x=e.target;
  if(!(x instanceof HTMLInputElement))return;
  if(x.matches('[data-ak-range]')){const y=x.parentElement.querySelector('output');if(y)y.value=x.value+'%'}
  if(x.matches('[data-ak-query]')){
   const pane=x.closest('[data-ak-filter]'),q=x.value.trim().toLowerCase();
   let count=0;
   for(const i of pane.querySelectorAll('[data-ak-item]')){i.hidden=!i.textContent.toLowerCase().includes(q);if(!i.hidden)count++}
   pane.querySelector('[data-ak-count]').textContent=count?count+' 项结果':'没有匹配结果';
  }
 });
 document.addEventListener('keydown',e=>{
  if(!(e.target instanceof Element))return;
  const current=e.target.closest('[role=tab]');
  if(current&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   const root=current.closest('[data-ak-tabs]');if(!root)return;
   e.preventDefault();
   const list=[...root.querySelectorAll('[role=tab]:not(:disabled)')],i=list.indexOf(current);
   const next=e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowRight'?1:list.length-1))%list.length;
   select(root,list[next],true);
  }
  if(e.key==='Escape'){
   const popup=e.target.closest('[data-ak-popup][open]');
   if(popup){popup.open=false;popup.querySelector('summary').focus()}
  }
 });
})();
