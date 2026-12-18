// Public metadata follows visible content. Preview and editor pages stay out of search.
const DEFAULT_PUBLIC_ORIGIN='https://personal-portfolio-khaki-iota-95.vercel.app';
function publicOrigin(env={}) {
  try {
    const url=new URL(env.PORTFOLIO_PUBLIC_ORIGIN||DEFAULT_PUBLIC_ORIGIN);
    if(url.protocol==='https:'&&!url.username&&!url.password)return url.origin;
  } catch {}
  return DEFAULT_PUBLIC_ORIGIN;
}
function searchMetadata(markup,state,route,env,preview=false) {
  if(preview)return markup.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>');
  const project=route.home?null:state.projects.find(p=>p.slug===route.slug);
  const origin=publicOrigin(env),canonical=origin+(route.home?'/':'/'+route.slug);
  const title=project?project.title+' — 谢易宸作品集':'谢易宸 · 个人作品集';
  // The existing description is already escaped by the renderer.
  const description=markup.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/?\s*>/i)?.[1]||E(project?.summary||'谢易宸的叙事写作、原创卡牌、网站工具与短视频作品。');
  let tags='<link rel="canonical" href="'+E(canonical)+'">'+
    '<meta property="og:type" content="website"><meta property="og:locale" content="zh_CN">'+
    '<meta property="og:site_name" content="谢易宸作品集"><meta property="og:title" content="'+E(title)+'">'+
    '<meta property="og:description" content="'+description+'"><meta property="og:url" content="'+E(canonical)+'">'+
    '<meta name="twitter:card" content="summary_large_image">';
  const path=project?.cover||'/assets/poetry-cover.webp';
  try {
    const image=new URL(path,origin+'/');
    if(image.protocol==='https:')tags+='<meta property="og:image" content="'+E(image.href)+'"><meta property="og:image:alt" content="'+E(project?.title||'谢易宸作品集')+'">';
  } catch {}
  return markup.replace('</head>',tags+'</head>');
}
function sitemapXML(state,env) {
  const origin=publicOrigin(env),paths=['/',...state.projects.filter(p=>p.state==='visible').map(p=>'/'+p.slug)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    paths.map(path=>'<url><loc>'+E(origin+path)+'</loc></url>').join('')+'</urlset>';
}
