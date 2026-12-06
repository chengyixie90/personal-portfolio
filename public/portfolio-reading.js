(() => {
  // A chapter link can point inside optional evidence. Open its ancestors first.
  function revealTarget(hash) {
    let target;
    try {target=hash?document.getElementById(decodeURIComponent(hash.slice(1))):null;} catch {return;}
    if(!target)return;
    const parents=[];
    for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.matches('details:not([open])'))parents.push(parent);
    for(const parent of parents.reverse())parent.open=true;
    if(target.matches('details'))target.open=true;
    if(parents.length)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const url=new URL(link.href,location.href);
    if(url.origin===location.origin&&url.pathname===location.pathname)revealTarget(url.hash);
  });
  addEventListener('hashchange',()=>revealTarget(location.hash));
  revealTarget(location.hash);
})();
