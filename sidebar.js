function setWorkbenchCardFace(card,showBack){
 card.toggleAttribute('data-flipped',showBack);
 card.querySelector('.wb-flip-front').inert=showBack;
 card.querySelector('.wb-flip-back').inert=!showBack;
}
document.addEventListener('click',event=>{
 const row=event.target.closest('[data-wb-row]');
 if(row&&!event.defaultPrevented&&!event.target.closest('a,button,input,label,select,textarea,details,[contenteditable]')){
  row.querySelector(row.dataset.wbRow)?.click();
 }
 const control=event.target.closest('[data-flip-toggle]');
 if(!control)return;
 const card=control.closest('.wb-flip'),showBack=!card.hasAttribute('data-flipped');
 setWorkbenchCardFace(card,showBack);
 card.querySelector(showBack?'.wb-flip-back':'.wb-flip-front').focus({preventScroll:true});
});

(()=>{
 const layout=document.querySelector('[data-sidebar-role]');
 if(!layout)return;
 const nav=layout.querySelector('nav');
 const key='gbh-sidebar-'+layout.dataset.sidebarRole;
 const button=document.createElement('button');
 button.type='button';button.className='sidebar-toggle';button.setAttribute('aria-controls',nav.id||(nav.id='sidebarNav'));
 layout.append(button);
 function show(collapsed){
  layout.classList.toggle('sidebar-collapsed',collapsed);
  nav.inert=collapsed;
  button.setAttribute('aria-expanded',String(!collapsed));
  button.setAttribute('aria-label',collapsed?'展开侧边栏':'收起侧边栏');
  button.textContent=collapsed?'›':'‹';
 }
 show(localStorage.getItem(key)==='closed');
 button.onclick=()=>{const collapsed=!layout.classList.contains('sidebar-collapsed');show(collapsed);localStorage.setItem(key,collapsed?'closed':'open')};
 const workspaceTabs=[...nav.querySelectorAll('#approvedNav,#agendaDraftsNav,[data-post-tab]')];
 if(workspaceTabs.length){
  const narrow=matchMedia('(max-width:720px)');
  for(const tab of workspaceTabs)tab.addEventListener('click',()=>{if(narrow.matches)show(true)});
  narrow.addEventListener('change',()=>{
   if(workspaceTabs.some(tab=>tab.classList.contains('on')))show(narrow.matches||localStorage.getItem(key)==='closed');
  });
 }
})();

(() => {
 const page=document.querySelector('.workbench-ui');
 if(!page)return;
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const flyout=page.querySelector('.wb-flyout');
 if(flyout){
  const trigger=flyout.querySelector('#filterButton');
  const panel=flyout.querySelector('#filterPanel');
  const toggle=trigger.onclick;
  let timer,pinned=false;
  function show(open){
   clearTimeout(timer);
   panel.hidden=!open;
   trigger.setAttribute('aria-expanded',String(open));
   if(!open)pinned=false;
  }
  trigger.onclick=()=>{
   clearTimeout(timer);
   if(!pinned&&!panel.hidden){pinned=true;return}
   toggle();
   pinned=!panel.hidden;
  };
  flyout.addEventListener('pointerenter',event=>{
   if(event.pointerType!=='mouse')return;
   clearTimeout(timer);
   if(panel.hidden)timer=setTimeout(()=>show(true),120);
  });
  flyout.addEventListener('pointerleave',event=>{
   if(event.pointerType!=='mouse'||pinned)return;
   clearTimeout(timer);
   if(!panel.hidden)timer=setTimeout(()=>{
    if(!panel.contains(document.activeElement))show(false);
   },300);
  });
  flyout.addEventListener('focusout',event=>{
   if(!flyout.contains(event.relatedTarget))show(false);
  });
  flyout.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!panel.hidden){
    event.preventDefault();
    show(false);
    trigger.focus();
   }
  });
  document.addEventListener('pointerdown',event=>{
   if(!flyout.contains(event.target))show(false);
  });
 }

 let destination=null;
 const entrance=page.querySelectorAll('[data-wb-reveal]');
 if('IntersectionObserver' in window&&!reducedMotion.matches&&entrance.length){
  const reveal=new IntersectionObserver((entries)=>{
   let index=0;
   for(const entry of entries){
    if(entry.intersectionRatio<.15)continue;
    reveal.unobserve(entry.target);
    if(reducedMotion.matches||destination?.root.contains(entry.target))continue;
    entry.target.animate(
     [{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],
     {duration:400,delay:index++*80,easing:'ease-out',fill:'backwards'}
    );
   }
  },{threshold:.15});
  entrance.forEach(item=>reveal.observe(item));
 }

 const directories=[...page.querySelectorAll('[data-wb-directory]')];
 const masthead=page.querySelector('.workbench-masthead');
 let update=0;
 function scrollRoot(element){
  for(let parent=element.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
   if(/auto|scroll/.test(getComputedStyle(parent).overflowY)&&parent.scrollHeight>parent.clientHeight+1)return parent;
  }
  return document.scrollingElement;
 }
 function scrollTopEdge(root){
  return root===document.scrollingElement?masthead.offsetHeight:root.getBoundingClientRect().top+root.clientTop;
 }
 function directoryTopEdge(root,directory){
  const inset=directory?parseFloat(getComputedStyle(directory).insetBlockStart)||0:0;
  const edge=scrollTopEdge(root);
  return root===document.scrollingElement?Math.max(edge,inset):edge+inset;
 }
 function select(directory,current){
  directory.querySelectorAll('a[href^="#"]').forEach(link=>{
   if(link===current)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  });
 }
 function sync(){
  for(const directory of directories){
   if(!directory.getClientRects().length)continue;
   const root=scrollRoot(directory),nav=directory.getBoundingClientRect();
   directory.toggleAttribute('data-wb-scrolled',nav.top<=directoryTopEdge(root,directory)+1&&root.scrollTop>1);
   if(destination?.directory===directory)continue;
   const anchors=[...directory.querySelectorAll('a[href^="#"]')].map(link=>{
    const target=document.getElementById(link.hash.slice(1));
    return {link,top:target?.getClientRects().length?target.getBoundingClientRect().top:Infinity};
   }).filter(anchor=>Number.isFinite(anchor.top)).sort((a,b)=>a.top-b.top);
   if(!anchors.length)continue;
   const reached=anchors.filter(anchor=>anchor.top<=nav.bottom+12);
   const atBottom=root.scrollTop>1&&root.scrollHeight-root.clientHeight-root.scrollTop<=2;
   select(directory,(atBottom?anchors.at(-1):reached.at(-1)||anchors[0]).link);
  }
 }
 function scrollToSection(target,directory){
  const root=scrollRoot(directory||target),start=root.scrollTop;
  const offset=directoryTopEdge(root,directory)+(directory?.offsetHeight||0)+12;
  const goal=Math.min(root.scrollHeight-root.clientHeight,Math.max(0,start+target.getBoundingClientRect().top-offset));
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  root.scrollTo({top:goal,behavior:'instant'});
  destination={directory,root,top:root.scrollTop};
 }
 page.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  const directory=link?.closest('[data-wb-directory]');
  if(directory&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
   const target=document.getElementById(link.hash.slice(1));
   if(!target?.getClientRects().length)return;
   event.preventDefault();
   select(directory,link);
   scrollToSection(target,directory);
   return;
  }
  const tab=event.target.closest('[data-wb-anchor]');
  if(!tab?.matches('.on,[aria-current="page"]'))return;
  const target=document.getElementById(tab.dataset.wbAnchor);
  if(target?.getClientRects().length)scrollToSection(target);
 });
 document.addEventListener('scroll',()=>{
  if(destination&&destination.root.scrollTop!==destination.top)destination=null;
  cancelAnimationFrame(update);
  update=requestAnimationFrame(sync);
 },{capture:true,passive:true});
 for(const directory of directories)select(directory,directory.querySelector('a[href^="#"]'));
})();

(()=>{
 const badges=[...document.querySelectorAll('[data-sidebar-count]')];
 const lists=[...document.querySelectorAll('[data-notice-list]')];
 if(!badges.length||location.protocol==='file:')return;
 let sections={},generation=0;
 const rowId=row=>row.dataset.id||row.dataset.requestId;
 function token(section,id){return sections[section]?.unread[id]}
 function unreadIds(section){return Object.keys(sections[section]?.unread||{})}
 function paint(){
  for(const badge of badges){
   const state=sections[badge.dataset.sidebarCount];
   if(!state)continue;
   const unread=unreadIds(badge.dataset.sidebarCount).length+unreadIds(badge.dataset.sidebarInclude).length;
   const count=unread||state.total;
   badge.dataset.noticeReady='true';
   badge.hidden=count===null;
   badge.toggleAttribute('data-unread',unread>0);
   if(count!==null){
    badge.textContent=count;
    badge.setAttribute('aria-label',(unread?'未读 ':'共 ')+count+' 条');
   }
  }
  for(const list of lists){
   for(const row of list.querySelectorAll('[data-id],[data-request-id]')){
    const mark=row.querySelector('.sidebar-new-mark');
    const unread=token(list.dataset.noticeList,rowId(row));
    if(!unread){mark?.remove();continue}
    if(mark)continue;
    const title=row.querySelector('h3,strong');
    if(!title)continue;
    const label=document.createElement('span');
    label.className='sidebar-new-mark';label.textContent='新';label.setAttribute('aria-label','未读');
    title.prepend(label);
   }
  }
 }
 async function refresh(){
  const request=++generation;
  try{
   const response=await fetch('./api/sidebar-notices');
   if(!response.ok)return;
   const latest=await response.json();
   if(request!==generation)return;
   const arrivals=Object.keys(latest).filter(section=>Object.entries(latest[section].unread)
    .some(([id,version])=>token(section,id)!==version));
   const cleared=Object.keys(latest).filter(section=>unreadIds(section).some(id=>!latest[section].unread[id]));
   const projectsChanged=['applicant-projects','admin-review'].filter(section=>latest[section]?.revision!==sections[section]?.revision);
   sections=latest;paint();
   if(arrivals.length)document.dispatchEvent(new CustomEvent('workbench-notices-arrived',{detail:arrivals}));
   if(cleared.length)document.dispatchEvent(new CustomEvent('workbench-notices-cleared',{detail:cleared}));
   if(projectsChanged.length)document.dispatchEvent(new CustomEvent('workbench-projects-changed',{detail:projectsChanged}));
  }catch{}
 }
 async function read(section,id,version=token(section,id)){
  if(!version)return;
  try{
   const response=await fetch('./api/sidebar-notices/read',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
    body:JSON.stringify({section,id,version})});
   if(response.ok)await refresh();
  }catch{}
 }
 window.workbenchNotices={refresh,token,read,unreadIds};
 const observer=new MutationObserver(paint);
 for(const list of lists)observer.observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['data-notice-list']});
 document.addEventListener('toggle',event=>{
  const detail=event.target;
  if(!detail.open||!detail.matches('details[data-notice-read]'))return;
  const row=detail.closest('[data-request-id]'),list=detail.closest('[data-notice-list]');
  if(row&&list)read(list.dataset.noticeList,rowId(row));
 },true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 window.addEventListener('focus',refresh);
 setInterval(()=>{if(!document.hidden)refresh()},15000);
 refresh();
})();
