(() => {
  const filters=[...document.querySelectorAll('[data-filter]')];
  const languages=[...document.querySelectorAll('[data-guide]')];
  function applyURL(){
    const params=new URL(location.href).searchParams;
    const filter=params.get('category')||'all';
    const language=params.get('guide')||'cn';
    filters.find(b=>b.dataset.filter===filter)?.click();
    languages.find(b=>b.dataset.guide===language)?.click();
  }
  applyURL();
  function remember(key,value,defaultValue){
    const url=new URL(location.href);
    if(value===defaultValue)url.searchParams.delete(key);else url.searchParams.set(key,value);
    if(url.href!==location.href)history.pushState(null,'',url);
  }
  filters.forEach(b=>b.addEventListener('click',()=>remember('category',b.dataset.filter,'all')));
  languages.forEach(b=>b.addEventListener('click',()=>remember('guide',b.dataset.guide,'cn')));
  addEventListener('popstate',applyURL);
  // A chapter link must still work when its supporting materials start collapsed.
  function revealHash() {
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=id&&document.getElementById(id);if(!target)return;
    let parent=target.closest('details'),opened=false;
    while(parent){if(!parent.open){parent.open=true;opened=true;}parent=parent.parentElement?.closest('details');}
    if(opened){dispatchEvent(new Event('portfolio-layout'));requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));}
  }
  revealHash();addEventListener('hashchange',revealHash);
  document.querySelectorAll('.case-supplement,.material-disclosure').forEach(details=>details.addEventListener('toggle',()=>{
    const label=details.querySelector(':scope > summary > span');if(label)label.textContent=details.open?'收起材料':'展开查看';
    dispatchEvent(new Event('portfolio-layout'));
    // Loop galleries created inside a closed disclosure need their first visible measurement.
    dispatchEvent(new Event('resize'));
  }));
  // Clicking the same hash again does not fire hashchange.
  document.querySelectorAll('.case-nav a').forEach(a=>a.addEventListener('click',()=>setTimeout(revealHash,0)));
})();
