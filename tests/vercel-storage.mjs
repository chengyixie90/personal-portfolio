import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPersistence} from '../editor/vercel-store.mjs';
import {createPortfolioHandler} from '../api/site.js';
const blobs=new Map();let seq=0;
class BlobAlreadyExistsError extends Error{}class BlobPreconditionFailedError extends Error{}
const backend={async get(path){const b=blobs.get(path);return b?{statusCode:200,stream:new Blob([b.bytes]).stream(),blob:{etag:b.etag,size:b.bytes.length}}:null;},
async put(path,data,options){const prev=blobs.get(path);if(prev&&!options.allowOverwrite)throw new BlobAlreadyExistsError('already exists');if(options.ifMatch&&options.ifMatch!==prev?.etag)throw new BlobPreconditionFailedError('precondition');const bytes=Buffer.isBuffer(data)?data:Buffer.from(await new Response(data).arrayBuffer());blobs.set(path,{bytes,etag:String(++seq)});return {etag:String(seq)};},
async del(paths){for(const path of [paths].flat())blobs.delete(path);}};
const persistence=createPersistence(backend);
const protectedApp=createPortfolioHandler({persistence,environment:{VERCEL_ENV:'preview',PORTFOLIO_PREVIEW_SETUP:'1'}});
const publicApp=createPortfolioHandler({persistence,environment:{VERCEL_ENV:'production'}});
const key=crypto.randomUUID()+crypto.randomUUID();let cookie='';
const req=(path,method='GET',data,extra={})=>new Request('https://portfolio.test'+path,{method,headers:{origin:'https://portfolio.test',cookie,...extra},...(data?{body:typeof data==='object'&&!Buffer.isBuffer(data)?JSON.stringify(data):data}:{})});
let response=await publicApp(req('/api/editor/auth','POST',{action:'setup',key,confirm:key},{'oai-authenticated-user-id':'spoof','oai-authenticated-user-email':'vercel-owner@portfolio.invalid'}));
assert.equal(response.status,403,'public requests cannot spoof owner headers');
response=await protectedApp(req('/api/editor/auth','POST',{action:'setup',key,confirm:key}));assert.equal(response.status,200);cookie=response.headers.get('set-cookie').split(';')[0];
let state=await (await publicApp(req('/api/editor/state'))).json();assert.equal(state.uploadChunkBytes,3*1024*1024);
assert.equal(state.draft.state.projects.length,6);
state.draft.state.settings.about='Vercel 持久保存验收';
assert.equal((await publicApp(req('/api/editor/draft','PUT',{revision:0,state:state.draft.state}))).status,200);
const reloadedApp=createPortfolioHandler({persistence:createPersistence(backend),environment:{VERCEL_ENV:'production'}});
assert.equal((await (await reloadedApp(req('/api/editor/state'))).json()).draft.state.settings.about,'Vercel 持久保存验收');
// Concurrent snapshots cannot overwrite one another.
const a=await persistence.open(),b=await persistence.open();await a.DB.prepare("UPDATE portfolio_state SET revision=revision+1 WHERE slot='draft'").run();await b.DB.prepare("UPDATE portfolio_state SET revision=revision+1 WHERE slot='draft'").run();await a.commit();await assert.rejects(()=>b.commit(),BlobPreconditionFailedError);a.close();b.close();
const id=crypto.randomUUID();const bytes=Buffer.alloc(4*1024*1024);bytes.set(Buffer.from([137,80,78,71,13,10,26,10]));
const size=3*1024*1024;
for(let i=0;i<2;i++){response=await publicApp(req('/api/editor/uploads/chunk?id='+id+'&total=2&index='+i,'POST',bytes.subarray(i*size,Math.min(bytes.length,(i+1)*size))));assert.equal(response.status,200);}
response=await publicApp(req('/api/editor/uploads/finish?id='+id+'&total=2&name=large.png&mime=image%2Fpng','POST',{}));assert.equal(response.status,201);const media=await response.json();assert.equal((await publicApp(req(media.url))).status,200);
response=await publicApp(req(media.url,'GET',null,{cookie:''}));assert.equal(response.status,404,'draft upload is private');
// A real video traverses the same upload pipeline and keeps byte-exact playback data.
const videoBytes=await readFile(new URL('../public/assets/ad15.mp4',import.meta.url));
const videoId=crypto.randomUUID();
assert.equal((await publicApp(req('/api/editor/uploads/chunk?id='+videoId+'&total=1&index=0','POST',videoBytes))).status,200);
response=await publicApp(req('/api/editor/uploads/finish?id='+videoId+'&total=1&name=video-test.mp4&mime=video%2Fmp4','POST',{}));
assert.equal(response.status,201);const videoMedia=await response.json();
assert.deepEqual(Buffer.from(await (await publicApp(req(videoMedia.url))).arrayBuffer()),videoBytes);
const d=await (await publicApp(req('/api/editor/state'))).json();d.draft.state.settings.portrait=media.url;
assert.equal((await publicApp(req('/api/editor/draft','PUT',{revision:d.draft.revision,state:d.draft.state}))).status,200);
assert.equal((await publicApp(req('/api/editor/publish','POST',{revision:d.draft.revision+1,liveRevision:0}))).status,200);
assert.equal((await publicApp(req(media.url,'GET',null,{cookie:'',range:'bytes=0-127'}))).status,206);
assert.ok((await (await publicApp(req('/'))).text()).includes('Vercel 持久保存验收'));
assert.equal([...blobs.keys()].filter(k=>k.startsWith('portfolio/chunks/')).length,0);
// Interface upgrades must reach actual server-rendered pages, including legacy templates.
const homeHTML=await (await publicApp(req('/'))).text();
assert.match(homeHTML,/class="skip-link"/);
assert.match(homeHTML,/id="main-content"/);
assert.match(homeHTML,/name="theme-color"/);
assert.match(homeHTML,/interface-upgrades\.css/);
assert.match(homeHTML,/<img[^>]+poetry-cover[^>]+width="/);
const demo=structuredClone(d.draft.state);
const project={id:crypto.randomUUID(),slug:'interface-demo',title:'界面测试',summary:'',category:'video',cover:'/assets/ad30-poster.webp',state:'hidden',blocks:[{id:'video-demo',type:'video',title:'示例',text:'',motion:'inherit',width:'normal',space:'normal',ratio:'landscape',align:'image-left',items:[],src:videoMedia.url,poster:'',caption:'说明',alt:'',loop:false,subtitles:'WEBVTT\n\n00:00.000 --> 00:01.000\n字幕',transcript:'完整说明 <script>alert(1)</script>'}]};
demo.projects.push(project);
response=await publicApp(req('/api/editor/canvas','POST',{state:demo,projectId:project.id,animate:false}));
assert.equal(response.status,200);
const canvasHTML=await response.text();
assert.match(canvasHTML,/loading="eager" fetchpriority="high"/);
assert.match(canvasHTML,/<track kind="captions"/);
assert.match(canvasHTML,/&lt;script&gt;alert/);
assert.match(canvasHTML,/查看视频文字说明/);
// Reading structure, optional evidence and editor compatibility.
assert.equal((homeHTML.match(/class="story-project"/g)||[]).length,6);
for(const path of ['/poetry','/flow','/king','/liuxing','/liushun','/ads']) {
 const page=await (await publicApp(req(path))).text();
 assert.match(page,/case-reading-note/);
 assert.ok(!page.includes('%%FIELD-'));
}
const poetryPage=await (await publicApp(req('/poetry'))).text();
assert.match(poetryPage,/<details class="case-supplement">/);
assert.match(poetryPage,/id="poetry-physical"/);
const adsPage=await (await publicApp(req('/ads'))).text();
assert.match(adsPage,/过程材料 · 手绘分镜/);
assert.equal((adsPage.match(/class="material-disclosure"/g)||[]).length,8);
const edited=await (await publicApp(req('/api/editor/state'))).json();
const first=edited.draft.state.projects[0];
first.focus='自定义阅读重点';first.cardLabel='自定义项目定位';
response=await publicApp(req('/api/editor/canvas','POST',{state:edited.draft.state,projectId:first.id,animate:false}));
assert.equal(response.status,200);
const editingPage=await response.text();
assert.match(editingPage,/自定义阅读重点/);
assert.match(editingPage,/data-canvas-text="project.focus"/);
assert.ok(!editingPage.includes('<details class="case-supplement">'),'all source material stays visible in edit mode');
// Hidden projects and manual order remain driven by the saved state.
edited.draft.state.projects.reverse();edited.draft.state.projects[0].state='hidden';
response=await publicApp(req('/api/editor/canvas','POST',{state:edited.draft.state,projectId:null,animate:false}));
const reorderedHome=await response.text();
assert.equal((reorderedHome.match(/class="story-project"/g)||[]).length,5);
assert.ok(reorderedHome.indexOf('data-project="liushun"')<reorderedHome.indexOf('data-project="poetry"'));
// Public motion must coexist with editable source and published ordering.
assert.match(homeHTML,/portfolio-stage\.js/);
assert.match(homeHTML,/portfolio-transitions\.js/);
assert.ok(!reorderedHome.includes('portfolio-stage.js'),'editing stays in a directly editable linear canvas');
assert.ok(!editingPage.includes('portfolio-project-meta'),'editing never duplicates the project cover');
assert.match(poetryPage,/id="portfolio-project-meta"/);
const beforePublish=await (await publicApp(req('/api/editor/state'))).json();
const staged=beforePublish.draft.state;
staged.projects.reverse();
staged.projects[0].state='hidden';
const custom=structuredClone(project);custom.state='visible';custom.title='新增项目 </script> 安全标题';staged.projects.push(custom);
response=await publicApp(req('/api/editor/draft','PUT',{revision:beforePublish.draft.revision,state:staged}));
assert.equal(response.status,200);
response=await publicApp(req('/api/editor/publish','POST',{revision:beforePublish.draft.revision+1,liveRevision:1}));
assert.equal(response.status,200);
const publishedHome=await (await reloadedApp(req('/'))).text();
assert.equal((publishedHome.match(/class="story-project"/g)||[]).length,6);
assert.ok(publishedHome.indexOf('data-project="liushun"')<publishedHome.indexOf('data-project="poetry"'));
assert.ok(!publishedHome.includes('data-project="ads"'));
const customPage=await (await reloadedApp(req('/interface-demo'))).text();
assert.match(customPage,/id="portfolio-project-meta"/);
assert.ok(!customPage.includes('新增项目 </script>'),'metadata cannot end its script element');
assert.match(customPage,/<track kind="captions"/);
assert.equal((await reloadedApp(req(videoMedia.url,'GET',null,{cookie:'',range:'bytes=0-511'}))).status,206);
assert.match(await (await reloadedApp(req('/liushun'))).text(),/下一项目：流形/);
assert.equal((await publicApp(req('/api/editor/auth','POST',{action:'logout'}))).status,200);
assert.equal((await publicApp(req('/api/editor/state'))).status,403);
console.log('PASS: private persistent storage, fresh-process reload, conditional writes, protected setup, spoof denial, chunk upload, draft media isolation, publish, byte ranges and logout.');
