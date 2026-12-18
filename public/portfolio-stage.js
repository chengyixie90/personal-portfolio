(() => {
 const main=document.querySelector('main'),hero=main?.querySelector(':scope>.hero'),work=document.querySelector('#work');
 if(!hero||!work||document.querySelector('.ps-stage')||document.documentElement.dataset.canvasMode==='edit')return;
 const body=document.body;body.id='portfolio-stage';main.classList.add('ps-stage');
 const sections=[hero,work,document.querySelector('#about'),document.querySelector('#contact')];
 if(sections.some(s=>!s))return;
 sections.forEach((section,i)=>{section.classList.add('ps-scene','ps-'+['home','work','about','contact'][i]);section.setAttribute('aria-label',['首页','作品','关于','联系'][i]);if(!i)section.id='home'});
 document.querySelectorAll('body>header nav a').forEach(a=>a.dataset.scene=({work:'1',about:'2',contact:'3'})[a.hash.slice(1)]||'0');document.querySelector('body>header .logo').dataset.scene='0';
 const grid=work.querySelector('.grid'),originals=[...grid.children];grid.classList.add('ps-gallery-track');const viewport=document.createElement('div');viewport.className='ps-gallery-viewport';viewport.setAttribute('role','group');grid.before(viewport);viewport.append(grid);originals.forEach(a=>a.classList.add('ps-gallery-item'));
 const toolbar=document.createElement('div');toolbar.className='stage-gallery-toolbar';toolbar.innerHTML='<output class="ps-project-position" aria-hidden="true"></output><span class="ps-project-announcement" role="status" aria-live="polite" aria-atomic="true"></span><div><button type="button" data-project-prev aria-label="上一个项目">向左</button><button type="button" data-project-next aria-label="下一个项目">向右</button></div>';viewport.before(toolbar);const map=document.createElement('div');map.className='ps-gallery-map';map.setAttribute('aria-label','飘带项目导航');work.append(map);
 sections.slice(2).forEach(section=>{const pane=document.createElement('div');pane.className='stage-reading-pane';pane.append(...section.childNodes);section.append(pane)});
 hero.querySelectorAll('svg path').forEach(p=>p.setAttribute('d',p.getAttribute('d').replaceAll('1800','2400')));
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('ps-ribbons');svg.setAttribute('viewBox','0 0 1000 560');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.innerHTML='<defs/><path class="ps-ribbon-one"/><path class="ps-ribbon-two"/><g class="ps-gallery-glow"/>';main.prepend(svg);
 const footer=document.querySelector('body>footer'),nav=document.createElement('nav');nav.className='stage-nodes';nav.setAttribute('aria-label','首页章节');['首页','作品','关于','联系'].forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.dataset.scene=i;b.textContent=name;nav.append(b)});footer.append(nav);const status=document.createElement('output');status.className='stage-status';status.setAttribute('aria-live','polite');footer.append(status);const toggle=document.createElement('button');toggle.id='reading-mode';toggle.type='button';toggle.textContent='连续阅读';footer.append(toggle);
 const data=document.createElement('script');data.id='stage-project-data';data.type='application/json';data.textContent=JSON.stringify(originals.map(a=>({id:a.dataset.project,title:a.querySelector('h3').textContent,category:a.dataset.category})));body.append(data);
})();
(() => {
'use strict';
if(!document.querySelector('.ps-stage'))return;
const root=document.body,stage=document.querySelector('.ps-stage'),scenes=[...stage.querySelectorAll(':scope>.ps-scene')],header=document.querySelector('body>header'),footer=document.querySelector('body>footer');
const names=['首页','作品','关于','联系'],ids=['home','work','about','contact'],reduced=matchMedia('(prefers-reduced-motion:reduce)'),desktop=matchMedia('(min-width:980px) and (min-height:700px)');
const nav=[...document.querySelectorAll('[data-scene]')],status=document.querySelector('.stage-status'),modeButton=document.querySelector('#reading-mode'),bridge=document.querySelector('.ribbon-bridge');
const metadata=JSON.parse(document.querySelector('#stage-project-data').textContent),viewport=document.querySelector('.ps-gallery-viewport'),track=document.querySelector('.ps-gallery-track'),ribbonMap=document.querySelector('.ps-gallery-map'),counter=document.querySelector('.ps-project-position');
const originals=[...track.children];let projects=metadata.slice(),count=projects.length,current=Math.max(0,ids.indexOf(location.hash.slice(1))),busy=false,stageEnabled=false,userReading=false;
let project=0,position=0,target=0,step=1,cardWidth=1,viewLeft=0,viewWidth=1,stageWidth=1,motion=false,wheelActive=false,drag=null,anim=0,paintFrame=0,wheelFrame=0,wheelPixels=0,wheelTimer,sceneFrame=0;
const ribbon=document.querySelector('.ps-ribbons'),paths=[ribbon.querySelector('.ps-ribbon-one'),ribbon.querySelector('.ps-ribbon-two')],glow=ribbon.querySelector('.ps-gallery-glow'),defs=ribbon.querySelector('defs');
const focusPaths=[],focusGradients=[];let stops=[];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mod=x=>((x%Math.max(1,count))+Math.max(1,count))%Math.max(1,count);
try{userReading=sessionStorage.getItem('portfolio-local-reading')==='yes'}catch{}
 const home=[[-200,125,100,230,350,88,560,172,780,388,1000,260,1200,200,1200,282,1000,342,780,470,550,254,350,170,100,315,-200,207],[-200,330,100,220,360,328,560,259,820,40,1000,160,1200,230,1200,310,1000,240,820,120,570,340,360,408,100,300,-200,410]];
 const work=[[-200,30,100,100,350,-15,560,42,780,130,1000,10,1200,20,1200,55,1000,45,780,163,560,75,350,18,100,133,-200,63],[-200,475,100,430,360,535,560,480,820,410,1000,515,1200,465,1200,490,1000,540,820,435,560,505,360,560,100,455,-200,500]];
 const about=[[-200,90,100,40,350,180,560,100,780,20,1000,130,1200,80,1200,118,1000,168,780,58,560,138,350,218,100,78,-200,128],[-200,460,100,540,360,410,560,470,820,560,1000,390,1200,450,1200,480,1000,420,820,590,560,500,360,440,100,570,-200,490]];
 const contact=[[-200,175,100,270,350,150,560,225,780,340,1000,200,1200,250,1200,320,1000,270,780,410,560,295,350,220,100,340,-200,245],[-200,380,100,290,360,450,560,360,820,240,1000,380,1200,310,1200,365,1000,435,820,295,560,415,360,505,100,345,-200,435]];
 const shapes=[home,work,about,contact];
 // Interpolate sampled edges with one natural spline: retain the wave, remove local angle/curvature jumps.
 const ribbonGeometryCache=new WeakMap();
 function edgeSpline(points){
  const n=points.length,x=points.map(p=>p[0]),y=points.map(p=>p[1]),h=x.slice(1).map((v,i)=>v-x[i]),second=new Array(n).fill(0),diag=new Array(n).fill(0),rhs=new Array(n).fill(0),upper=new Array(n).fill(0);
  for(let i=1;i<n-1;i++){const lower=h[i-1],main=2*(h[i-1]+h[i]),value=6*((y[i+1]-y[i])/h[i]-(y[i]-y[i-1])/h[i-1]);const factor=i===1?0:lower/diag[i-1];diag[i]=main-factor*upper[i-1];upper[i]=h[i];rhs[i]=value-factor*rhs[i-1]}
  for(let i=n-2;i>0;i--)second[i]=(rhs[i]-upper[i]*second[i+1])/diag[i];
  const segments=h.map((width,i)=>{const leftSlope=(y[i+1]-y[i])/width-width*(2*second[i]+second[i+1])/6,rightSlope=(y[i+1]-y[i])/width+width*(second[i]+2*second[i+1])/6;return[x[i],y[i],x[i]+width/3,y[i]+leftSlope*width/3,x[i+1]-width/3,y[i+1]-rightSlope*width/3,x[i+1],y[i+1]]});
  return{segments,x,y,second};
 }
 function sampleCubic(p,includeStart){const result=[];for(let i=includeStart?0:1;i<=8;i++){const t=i/8,u=1-t;result.push([u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]])}return result}
 function ribbonGeometry(a){
  if(ribbonGeometryCache.has(a))return ribbonGeometryCache.get(a);
  const upper=edgeSpline([...sampleCubic(a.slice(0,8),true),...sampleCubic(a.slice(6,14),false)]);
  const lower=edgeSpline([...sampleCubic([a[26],a[27],a[24],a[25],a[22],a[23],a[20],a[21]],true),...sampleCubic([a[20],a[21],a[18],a[19],a[16],a[17],a[14],a[15]],false)]);
  const fmt=n=>Number(n.toFixed(4));let path=`M${upper.x[0]},${upper.y[0]}`;
  for(const s of upper.segments)path+='C'+s.slice(2).map(fmt).join(',');
  path+=`L${lower.x.at(-1)},${lower.y.at(-1)}`;
  for(const s of [...lower.segments].reverse())path+='C'+[s[4],s[5],s[2],s[3],s[0],s[1]].map(fmt).join(',');
  const geometry={path:path+'Z',upper,lower};ribbonGeometryCache.set(a,geometry);return geometry;
 }
 function d(a){return ribbonGeometry(a).path}
 function splineY(spline,x){const{segments}=spline;let index=segments.findIndex(s=>x<=s[6]);if(index<0)index=segments.length-1;const p=segments[index],t=Math.max(0,Math.min(1,(x-p[0])/(p[6]-p[0]))),u=1-t;return u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]}
 function ribbonCenter(a,x){const g=ribbonGeometry(a);return(splineY(g.upper,x)+splineY(g.lower,x))/2}

const opacity=[0,.23,.17,.18];
function makeFocusLayers(){for(let i=0;i<metadata.length;i++){const gradient=document.createElementNS('http://www.w3.org/2000/svg','linearGradient');gradient.id='stage-focus-'+i;gradient.setAttribute('gradientUnits','userSpaceOnUse');gradient.setAttribute('x1','-95');gradient.setAttribute('x2','95');for(const[offset,alpha]of[[0,0],[.35,.95],[.65,.95],[1,0]]){const stop=document.createElementNS('http://www.w3.org/2000/svg','stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color','#52788d');stop.setAttribute('stop-opacity',alpha);gradient.append(stop)}defs.append(gradient);focusGradients.push(gradient);const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('fill','url(#'+gradient.id+')');glow.append(path);focusPaths.push(path)}}
makeFocusLayers();
function workShape(){
 const phase=position*2*Math.PI/Math.max(1,count);
 // The gallery reserves 88px below its viewport. Keep the band between the links and the note.
 const height=stage.clientHeight||560;
 const points=work[1];
 return points.map((value,i)=>{
  if(i%2===0)return value;
  const center=(value+points[points.length-i])/2;
  const wave=(center-480)*.16+3*Math.sin(phase+points[i-1]/180);
  const edge=i<points.length/2?-10:10;
  return (height-52+wave+edge)/height*560;
 });
}
function ribbonFocus(shape,presence){const geometry=d(shape);glow.style.opacity=String(presence);ribbonMap.style.opacity=presence>0?'1':'0';const p=mod(position);focusPaths.forEach((path,i)=>{if(i>=count)path.style.opacity='0'});stops.forEach((button,i)=>{const difference=i-p-count*Math.round((i-p)/count),left=viewLeft+difference*step,right=left+cardWidth,x=(left+cardWidth/2)/stageWidth*1000,visible=Math.min(1,Math.max(0,Math.min(right,viewLeft+viewWidth)-Math.max(left,viewLeft))/cardWidth);focusGradients[i].setAttribute('gradientTransform',`translate(${x} 0) scale(${cardWidth/stageWidth*1000/190} 1)`);focusPaths[i].setAttribute('d',geometry);focusPaths[i].style.opacity=String(visible);button.style.left=x/10+'%';button.style.top=ribbonCenter(shape,x)/560*100+'%';button.style.color=visible>.6?'#fff':'var(--ink)';button.setAttribute('aria-pressed',String(visible>.5));button.dataset.visibleFraction=visible.toFixed(3);button.inert=presence===0||x<0||x>1000})}
function band(from,to,t,presence=from===1&&to===1?1:0){const moving=workShape();const blend=shapes[from].map((a,i)=>{const start=from===1&&i===1?moving:a,end=to===1&&i===1?moving:shapes[to][i];return start.map((v,j)=>v+(end[j]-v)*t)});ribbon.style.opacity='1';const tint=opacity[from]+(opacity[to]-opacity[from])*t;paths.forEach((path,i)=>{path.setAttribute('d',d(blend[i]));path.style.opacity=String(tint)});ribbonFocus(blend[1],presence)}
function refreshHover(){viewport.classList.toggle('ps-moving',busy||motion||wheelActive||!!drag)}
function marker(index,moving=false){nav.forEach(n=>{if(Number(n.dataset.scene)===index)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});status.textContent=(moving?'前往':'已停留 · ')+names[index]}
function announceProject(){
 const output=document.querySelector('.ps-project-announcement');
 if(!output||motion||wheelActive||drag)return;
 const value=count?'第 '+(project+1)+' 个，共 '+count+' 个项目：'+projects[project].title:'暂无项目';
 if(output.textContent!==value)output.textContent=value;
}
function remember(){announceProject();try{sessionStorage.setItem('portfolio-local-project',projects[project]?.id||'')}catch{}}
function restoreScene(){if(!stageEnabled)return;scenes.forEach((scene,i)=>{scene.style.visibility=i===current?'visible':'hidden';scene.style.opacity=i===current?'1':'0';scene.style.transform='none';scene.inert=i!==current;scene.setAttribute('aria-hidden',String(i!==current))});band(current,current,1);bridge.style.opacity='0';bridge.style.transform='none';marker(current);if(current===1)announceProject();if(current===2){const pane=scenes[2].querySelector('.stage-reading-pane');if(pane.scrollHeight>pane.clientHeight+2)status.textContent='关于 · 可向下阅读'}refreshHover()}
function go(index,{historyMode='push',instant=false}={}){index=Math.max(0,Math.min(3,index));if(busy){if(historyMode!==null)return;cancelAnimationFrame(sceneFrame);busy=false;restoreScene()}
 if(historyMode&&location.hash!=='#'+ids[index])history[historyMode+'State']({...history.state,portfolioScene:index},'','#'+ids[index]);
 if(!stageEnabled){current=index;marker(index);document.getElementById(ids[index]).scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth'});return}
 if(current===index)return;
 if(instant){current=index;restoreScene();if(current===1)measureGallery();return}const from=current,dir=index>from?1:-1;busy=true;stopGallery();refreshHover();marker(index,true);const start=performance.now();function frame(now){const t=reduced.matches?1:Math.min(1,(now-start)/1000),out=smooth(t/.4),into=smooth((t-.57)/.43);scenes.forEach((scene,i)=>{const visible=i===from||i===index;scene.style.visibility=visible?'visible':'hidden';scene.inert=true;scene.setAttribute('aria-hidden',String(!visible));scene.style.opacity=i===from?String(1-out):i===index?String(into):'0';scene.style.transform=i===from?`translateY(${-24*dir*out}px)`:`translateY(${22*dir*(1-into)}px)`});band(from,index,smooth(t),from===1?1-out:index===1?into:0);if((from===1&&index===2)||(from===2&&index===1)){bridge.style.opacity=String(Math.sin(Math.PI*t)*.78);bridge.style.transform=`translate(${(t-.5)*22}%,${-Math.sin(Math.PI*t)*12}px)`}if(t<1)sceneFrame=requestAnimationFrame(frame);else{current=index;busy=false;restoreScene();if(current===1)measureGallery()}}sceneFrame=requestAnimationFrame(frame)}
function measureGallery(){if(!track.children.length)return;const cards=[...track.children];const a=cards[0].getBoundingClientRect(),b=cards[1]?.getBoundingClientRect(),v=viewport.getBoundingClientRect(),s=stage.getBoundingClientRect();step=b?b.left-a.left:a.width+28;cardWidth=a.width;viewLeft=v.left-s.left;viewWidth=v.width;stageWidth=s.width||1;drawGallery()}
function sizeCopies(){if(!stageEnabled)return;stage.style.removeProperty('--stage-copy-height');const copies=[...track.querySelectorAll('.story-card-copy')];copies.forEach(el=>el.style.flex='0 0 auto');const max=Math.max(0,...copies.map(el=>el.scrollHeight));copies.forEach(el=>el.style.removeProperty('flex'));stage.style.setProperty('--stage-copy-height',max+'px');measureGallery()}
function drawGallery(){paintFrame=0;refreshHover();track.style.transform=`translate3d(${count>1?-(count+mod(position))*step:0}px,0,0)`;project=Math.round(mod(position))%Math.max(1,count);counter.textContent=(count?String(project+1).padStart(2,'0'):'00')+' / '+String(count).padStart(2,'0')+(count>1?' · 循环':'');if(current===1&&!busy){const shape=workShape();paths[1].setAttribute('d',d(shape));paths.forEach(path=>path.style.opacity=String(opacity[1]));ribbon.style.opacity='1';ribbonFocus(shape,1)}const activeLeft=(count+mod(position))*step;[...track.children].forEach((card,i)=>{const left=i*step-activeLeft;card.inert=count>1?(left+cardWidth<0||left>viewWidth):false})}
function paintGallery(){if(!paintFrame)paintFrame=requestAnimationFrame(drawGallery)}
function stopGallery(){cancelAnimationFrame(anim);motion=false;target=position}
function restoreGalleryFocus(previous){
 if(!previous)return;
 const view=viewport.getBoundingClientRect();
 const link=[...track.querySelectorAll('a.project')].find(a=>{const r=a.getBoundingClientRect();return a.href===previous.href&&r.left>=view.left-1&&r.right<=view.right+1&&!a.closest('[inert]')});
 if(link&&document.activeElement!==link)link.focus({preventScroll:true});
}
function moveGalleryTo(destination,focusTarget=null){if(count<2)return;cancelAnimationFrame(anim);const from=position;target=destination;if(reduced.matches){position=destination;drawGallery();restoreGalleryFocus(focusTarget);remember();return}motion=true;refreshHover();const start=performance.now();function move(now){const t=Math.min(1,(now-start)/250);position=from+(destination-from)*(1-Math.pow(1-t,3));drawGallery();if(t<1)anim=requestAnimationFrame(move);else{motion=false;position=target=destination;drawGallery();restoreGalleryFocus(focusTarget);remember()}}anim=requestAnimationFrame(move)}
function gallery(index,animate=true){if(!count)return;const delta=index-project;if(!animate){stopGallery();project=mod(index);position=target=project;measureGallery();announceProject();return}if(count===1)return;moveGalleryTo((motion?target:Math.round(position))+delta)}
track.addEventListener('focusin',event=>{
 const card=event.target.closest('.ps-gallery-item');
 if(!card||!event.target.matches(':focus-visible')||drag||wheelActive)return;
 const box=card.getBoundingClientRect(),view=viewport.getBoundingClientRect();
 const shift=box.left<view.left-1?box.left-view.left:box.right>view.right+1?box.right-view.right:0;
 // Keyboard only: reveal the focused card with the smallest move, without centering mouse clicks.
 if(Math.abs(shift)>1)moveGalleryTo(position+shift/step,event.target.closest('a.project'));
});
function wheelGallery(pixels){if(count<2)return;stopGallery();wheelActive=true;refreshHover();wheelPixels+=pixels;if(!wheelFrame)wheelFrame=requestAnimationFrame(()=>{wheelFrame=0;position+=wheelPixels/step;target=position;wheelPixels=0;drawGallery()});clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{wheelActive=false;refreshHover();remember()},180)}
function coast(velocity){stopGallery();if(reduced.matches||Math.abs(velocity)<.00005){refreshHover();remember();return}motion=true;refreshHover();let last=performance.now();function glide(now){const dt=Math.min(32,now-last);last=now;position+=velocity*dt;velocity*=Math.exp(-dt/150);target=position;drawGallery();if(Math.abs(velocity)>.00004)anim=requestAnimationFrame(glide);else{motion=false;refreshHover();remember()}}anim=requestAnimationFrame(glide)}
function rebuild(category='all'){stopGallery();const filtered=originals.filter(card=>category==='all'||card.dataset.category===category);projects=filtered.map(card=>metadata.find(p=>p.id===card.dataset.project));count=projects.length;track.replaceChildren();if(count>1){for(let set=0;set<3;set++)for(const original of filtered){const card=original.cloneNode(true);if(set!==1)card.classList.add('stage-clone');track.append(card)}}else for(const original of filtered)track.append(original.cloneNode(true));for(const card of track.children){card.querySelectorAll('img,a').forEach(el=>el.draggable=false);card.querySelectorAll('img').forEach(el=>el.decoding='async')}
 ribbonMap.replaceChildren();stops=projects.map((p,i)=>{const button=document.createElement('button');button.type='button';button.textContent=String(i+1).padStart(2,'0');button.setAttribute('aria-label','定位'+p.title);button.onclick=()=>{const delta=mod(i-project+count/2)-count/2;gallery(project+delta)};ribbonMap.append(button);return button});position=target=project=0;document.querySelector('[data-project-prev]').disabled=count<2;document.querySelector('[data-project-next]').disabled=count<2;if(stageEnabled)sizeCopies();else measureGallery();drawGallery();announceProject()}
let suppressClickUntil=0;
function beginDrag(e,id){if(busy||drag||e.button!==0)return;stopGallery();drag={id,x:e.clientX,y:e.clientY,start:position,lastX:e.clientX,lastTime:performance.now(),velocity:0,axis:null,type:e.pointerType||'mouse'};viewport.classList.add('ps-dragging');refreshHover()}
function moveDrag(e){if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>4)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';if(drag.axis!=='x')return;if(drag.id!==null&&!viewport.hasPointerCapture(drag.id))viewport.setPointerCapture(drag.id);e.preventDefault();suppressClickUntil=performance.now()+300;const now=performance.now(),dt=now-drag.lastTime;if(dt>0)drag.velocity=Math.max(-.012,Math.min(.012,-(e.clientX-drag.lastX)/step/dt*.7+drag.velocity*.3));drag.lastX=e.clientX;drag.lastTime=now;position=drag.start-dx/step;target=position;paintGallery()}
function endDrag(e,cancel=false){if(!drag)return;const before=drag;drag=null;viewport.classList.remove('ps-dragging');if(before.id!==null&&viewport.hasPointerCapture(before.id))viewport.releasePointerCapture(before.id);if(stageEnabled&&!cancel&&before.axis==='y'&&before.type==='touch'&&Math.abs(e.clientY-before.y)>60){go(current+(e.clientY<before.y?1:-1));return}const age=performance.now()-before.lastTime;coast(cancel||age>100?0:before.velocity*(age>50?.3:1))}
viewport.addEventListener('wheel',e=>{if(!stageEnabled&&(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))){e.preventDefault();wheelGallery((e.shiftKey?e.deltaY:e.deltaX)*(e.deltaMode===1?18:1))}},{passive:false});
viewport.addEventListener('pointerdown',e=>beginDrag(e,e.pointerId));viewport.addEventListener('pointermove',moveDrag);viewport.addEventListener('pointerup',e=>endDrag(e));viewport.addEventListener('pointercancel',e=>endDrag(e,true));viewport.addEventListener('mousedown',e=>{if(drag)return;e.preventDefault();beginDrag(e,null)});window.addEventListener('mousemove',e=>{if(drag?.id===null)moveDrag(e)});window.addEventListener('mouseup',e=>{if(drag?.id===null)endDrag(e)});
viewport.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopPropagation()}},true);
['touchstart','touchmove','touchend'].forEach(name=>viewport.addEventListener(name,e=>{if(stageEnabled)e.stopPropagation()},{passive:true}));
let accumulated=0,lastWheel=0,gestureUsed=false,wheelIdle,paneScrolledAt=0;
stage.addEventListener('wheel',e=>{if(!stageEnabled)return;const horizontal=e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY);if(horizontal){if(current===1&&!busy){e.preventDefault();wheelGallery((e.shiftKey?e.deltaY:e.deltaX)*(e.deltaMode===1?18:1))}return}if(!e.deltaY)return;const pane=e.target.closest('.stage-reading-pane');if(pane&&pane.scrollHeight>pane.clientHeight+2){const canScroll=e.deltaY>0?pane.scrollTop+pane.clientHeight<pane.scrollHeight-2:pane.scrollTop>1;if(canScroll)return;if(performance.now()-paneScrolledAt<320){e.preventDefault();return}}
 if((current===0&&e.deltaY<0)||(current===3&&e.deltaY>0)){e.preventDefault();return}e.preventDefault();const now=performance.now();if(now-lastWheel>240){accumulated=0;gestureUsed=false}lastWheel=now;clearTimeout(wheelIdle);wheelIdle=setTimeout(()=>{gestureUsed=false;accumulated=0},260);if(busy||gestureUsed)return;const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?500:1);if(Math.sign(delta)!==Math.sign(accumulated))accumulated=0;accumulated+=delta;if(Math.abs(accumulated)>110){gestureUsed=true;go(current+Math.sign(accumulated));accumulated=0}},{passive:false});
document.querySelectorAll('.stage-reading-pane').forEach(pane=>pane.addEventListener('scroll',()=>{paneScrolledAt=performance.now()},{passive:true}));
nav.forEach(n=>n.addEventListener('click',e=>{e.preventDefault();go(Number(n.dataset.scene))}));document.querySelector('.hero-copy .text-link').addEventListener('click',e=>{e.preventDefault();go(1)});
document.querySelector('[data-project-prev]').onclick=()=>gallery(project-1);document.querySelector('[data-project-next]').onclick=()=>gallery(project+1);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});rebuild(b.dataset.filter)}));
root.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if((current===1||!stageEnabled)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();gallery(project+(e.key==='ArrowRight'?1:-1))}else if(stageEnabled&&['PageDown','PageUp'].includes(e.key)){e.preventDefault();go(current+(e.key==='PageDown'?1:-1))}});
function applyMode(){const enabled=desktop.matches&&!userReading;if(stageEnabled===enabled&&root.classList.contains('reading-mode')===!enabled)return;stageEnabled=enabled;viewport.setAttribute('aria-label','循环作品画廊，可左右滑动或使用方向按钮');root.classList.toggle('stage-mode',enabled);root.classList.toggle('reading-mode',!enabled);modeButton.hidden=!desktop.matches;modeButton.textContent=enabled?'连续阅读':'舞台模式';stopGallery();for(const scene of scenes){scene.inert=false;scene.removeAttribute('aria-hidden');scene.style.removeProperty('visibility');scene.style.removeProperty('opacity');scene.style.removeProperty('transform')}rebuild(document.querySelector('[data-filter].active')?.dataset.filter||'all');if(enabled)restoreScene();else{bridge.style.removeProperty('opacity');bridge.style.removeProperty('transform');marker(current)}}
modeButton.onclick=()=>{userReading=!userReading;try{sessionStorage.setItem('portfolio-local-reading',userReading?'yes':'no')}catch{}applyMode()};desktop.addEventListener('change',applyMode);
let resizeFrame=0;window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(stageEnabled){sizeCopies();if(!busy)band(current,current,1)}else measureGallery()})});
function restoreChapter(){const i=location.hash?ids.indexOf(location.hash.slice(1)):0;if(i>=0)go(i,{historyMode:null,instant:true})}
window.addEventListener('popstate',restoreChapter);
window.addEventListener('hashchange',restoreChapter);
if('ResizeObserver'in window)new ResizeObserver(()=>{measureGallery()}).observe(viewport);
applyMode();
try{const saved=JSON.parse(sessionStorage.getItem('portfolio-gallery-state'));if(saved?.signature===metadata.map(p=>p.id).join('|')&&current===1){position=target=saved.position;measureGallery();drawGallery()}}catch{}
window.portfolioStage={capture:()=>({position,signature:metadata.map(p=>p.id).join('|')}),freeze:()=>{stopGallery();cancelAnimationFrame(wheelFrame);wheelPixels=0;wheelActive=false;clearTimeout(wheelTimer)}};
if(stageEnabled&&current===0&&!reduced.matches&&!location.hash){const hero=scenes[0];hero.querySelectorAll('.ribbon-title-line path').forEach((path,i)=>path.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:950,delay:i*150,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));hero.querySelectorAll('.ribbon-title-ink').forEach((text,i)=>text.animate([{opacity:0},{opacity:1}],{duration:650,delay:700+i*120,fill:'backwards'}));hero.querySelectorAll('.hero-kicker,.portfolio-home-intro,.hero-copy>.text-link,.hero-art,.hero-foot,.eyebrow').forEach((element,i)=>element.animate([{opacity:0},{opacity:1}],{duration:700,delay:950+i*45,fill:'backwards'}))}
})();
