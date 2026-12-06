// Apply shared interface safeguards to both legacy pages and newly created projects.
function upgradeInterface(markup) {
  const theme=markup.includes('king-page')?'#faf8ee':markup.includes('poetry-page')?'#f6f1e7':markup.includes('liuxing-page')?'#f3f7f6':markup.includes('liushun-page')?'#f3f5fa':'#f7f9f7';
  markup=markup.replace('</head>','<meta name="theme-color" content="'+theme+'"><link rel="stylesheet" href="/interface-upgrades.css"><link rel="stylesheet" href="/site-structure.css"><link rel="stylesheet" href="/tool-project-themes.css"><script defer src="/interface-upgrades.js"></script></head>');
  markup=markup.replace(/<body\b[^>]*>/,m=>m+'<a class="skip-link" href="#main-content">跳至主要内容</a>')
    .replace(/<main\b([^>]*)>/,'<main$1 id="main-content" tabindex="-1">');
  return markup.replace(/<img\b[^>]*>/g,tag=>{
    const src=tag.match(/\bsrc="([^"]+)"/)?.[1];
    const path=src?'/'+src.replace(/^\//,'').split('?')[0]:'';
    const size=IMAGE_DIMENSIONS[path];
    if(size){
      if(!/\bwidth=/.test(tag))tag=tag.replace(/\s*\/?>$/,' width="'+size[0]+'"$&');
      if(!/\bheight=/.test(tag))tag=tag.replace(/\s*\/?>$/,' height="'+size[1]+'"$&');
    }
    const responsive=RESPONSIVE_IMAGES[path];
    if(responsive&&!/\bsrcset=/.test(tag)){
      const candidates=[...responsive.variants,{src:path,width:responsive.width}].sort((a,b)=>a.width-b.width);
      const srcset=candidates.map(item=>item.src+' '+item.width+'w').join(', ');
      tag=tag.replace(/\s*\/?>$/,' srcset="'+srcset+'"'+(/\bsizes=/.test(tag)?'':' sizes="(max-width:700px) 90vw, (max-width:1100px) 80vw, 1100px"')+'$&');
    }
    if(/data-critical-image/.test(tag))tag=tag.replace(/\sloading="[^"]*"/,'').replace(/\s*\/?>$/,' loading="eager" fetchpriority="high"$&');
    return tag;
  });
}
