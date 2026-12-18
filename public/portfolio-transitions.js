(() => {
'use strict';
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),metaNode=document.querySelector('#portfolio-project-meta');
const tones={poetry:['#f6f2e9','#514b43','#b2a087'],flow:['#f7f9f7','#304a59','#82adbd'],king:['#faf8ee','#4c5842','#9ba66e'],liuxing:['#f3f7f6','#2c4446','#60968c'],liushun:['#f3f5fa','#304968','#748fba'],ads:['#f7f9f7','#304a59','#88aab7']};
let project=null,record=null;
try{project=metaNode?JSON.parse(metaNode.textContent):null;record=JSON.parse(sessionStorage.getItem('portfolio-route-cover'))}catch{}
function svgRibbon(){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 1000 560');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('portfolio-case-ribbons');const data=['M-150 15C100 65 260-25 490 18S800 65 1150 12L1150 35C800 88 700 65 490 41S100 88-150 38Z','M-150 552C100 580 300 525 515 553S850 578 1150 544L1150 560C850 594 700 577 515 569S100 596-150 568Z'];data.forEach(d=>{const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path)});return svg}
if(project){
 const opening=document.querySelector('main .case-opening'),heading=opening?.querySelector('.case-heading');
 if(opening&&heading){
  document.body.classList.add('portfolio-case');const palette=tones[project.id]||tones[project.slug]||['#f7f9f7','#304a59','#52788d'];document.body.style.setProperty('--case-accent',palette[2]);
  const hero=document.createElement('div');hero.className='portfolio-case-hero';const back=opening.querySelector(':scope>.back-link');if(back)hero.append(back);const copy=document.createElement('div');copy.className='portfolio-case-copy';copy.append(heading);hero.append(copy);
  const preview=opening.querySelector(':scope>.case-preview');
  if(project.cover){const figure=document.createElement('figure');figure.className='portfolio-case-visual';const a=document.createElement('a');a.href=project.cover;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','查看'+project.title+'封面大图');const img=document.createElement('img');img.src=project.cover;img.alt=project.title+'项目封面';img.loading='eager';img.fetchPriority='high';if(project.responsive){const source=project.responsive;img.width=source.width;img.height=source.height;img.srcset=[...source.variants,{src:project.cover,width:source.width}].sort((a,b)=>a.width-b.width).map(item=>item.src+' '+item.width+'w').join(', ');img.sizes='(max-width:700px) 90vw, 44vw'}a.append(img);figure.append(a);hero.append(figure)}
  if(preview)hero.append(preview);
  hero.prepend(svgRibbon());opening.prepend(hero);
  // Move a repeated cover rather than present the same artwork twice; keep its caption.
  const duplicate=[...opening.querySelectorAll('img')].find(img=>!hero.contains(img)&&new URL(img.src,location.href).href===new URL(project.cover||'/',location.href).href);
  if(duplicate){const figure=duplicate.closest('figure');if(figure){const caption=figure.querySelector('figcaption');if(caption){caption.classList.add('portfolio-original-caption');figure.before(caption)}figure.remove()}}
 }
}
function clearNames(){document.querySelectorAll('[data-route-name]').forEach(el=>{el.style.removeProperty('view-transition-name');el.removeAttribute('data-route-name')})}
function name(el,value){if(!el)return;el.style.viewTransitionName=value;el.dataset.routeName=value}
function selectCover(url){
 const home=document.querySelector('.ps-stage');
 if(home){const signature=window.portfolioStage?.capture();if(signature)try{sessionStorage.setItem('portfolio-gallery-state',JSON.stringify(signature))}catch{}
 const candidates=[...document.querySelectorAll('.story-card')].filter(a=>new URL(a.href,location.href).pathname===url.pathname);const chosen=candidates.find(a=>{const r=a.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&!a.closest('[inert]')});if(chosen){name(chosen.querySelector('.story-cover'),'portfolio-panel');name(chosen.querySelector('.story-cover img'),'portfolio-cover');name(document.querySelector('.ps-ribbons'),'portfolio-ribbons')}
 }else{name(document.querySelector('.portfolio-case-hero'),'portfolio-panel');name(document.querySelector('.portfolio-case-visual img'),'portfolio-cover');name(document.querySelector('.portfolio-case-ribbons'),'portfolio-ribbons')}
}
function outgoing(url){clearNames();window.portfolioStage?.freeze();selectCover(url)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download')||reduced.matches)return;const url=new URL(a.href,location.href);if(url.origin!==location.origin||url.pathname===location.pathname||url.pathname.startsWith('/admin')||url.pathname.startsWith('/media/')||/\.(pdf|png|webp|jpg|mp4)$/i.test(url.pathname))return;
 const card=a.closest('.story-card'),next=a.closest('.case-next');if(card||next||a.hash==='#work'){
 try{sessionStorage.setItem('portfolio-route-cover',JSON.stringify({href:url.pathname,from:location.pathname,time:Date.now()}))}catch{}outgoing(url);
 if(!('onpageswap'in window)){e.preventDefault();document.querySelector('main')?.animate([{opacity:1},{opacity:.35}],{duration:220,fill:'forwards'});setTimeout(()=>location.assign(url.href),220)}
 }
});
addEventListener('pageswap',event=>{if(!event.viewTransition||reduced.matches)return;event.viewTransition.ready.catch(()=>{});try{outgoing(new URL(event.activation.entry.url));event.viewTransition.finished.then(clearNames,clearNames)}catch{}});
addEventListener('pagereveal',event=>{if(!event.viewTransition||reduced.matches)return;event.viewTransition.ready.catch(()=>{});const hero=document.querySelector('.portfolio-case-hero');if(hero){name(hero,'portfolio-panel');name(hero.querySelector('.portfolio-case-visual img'),'portfolio-cover');name(hero.querySelector('svg'),'portfolio-ribbons')}else if(record&&Date.now()-record.time<300000){try{selectCover(new URL(record.from,location.href))}catch{}}event.viewTransition.finished.then(clearNames,clearNames)});
addEventListener('pageshow',()=>{clearNames();document.querySelector('main')?.getAnimations().filter(a=>a.playState==='finished').forEach(a=>a.cancel())});
})();
