'use strict';
const server=JSON.parse(document.getElementById('serverState').textContent);
const {printStories,references}=server;
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const dateZM=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka',day:'numeric',month:'short',year:'numeric'});
function lastScan(){
 const check=server.lastCheck;
 if(!check)return '';
 const catTime=new Date(check.checked).toLocaleTimeString('en-GB',{timeZone:'Africa/Lusaka',hour:'2-digit',minute:'2-digit'});
 return 'News checked '+dateZM(check.checked)+' at '+catTime+' CAT · '+check.added+(check.added===1?' new story':' new stories');
}
const imageLink=id=>id.startsWith('photo-')?'/api/photo?id='+id:'assets/'+id+'.webp';
function asStory(p){
 const body=p.body.split(/\n+/).map(x=>escapeHTML(x.trim())).filter(Boolean);
 return {title:escapeHTML(p.title),deck:escapeHTML(p.deck),cat:p.cat,img:p.img,sec:'News / '+dateZM(p.when),
 page:1000+p.id,path:p.path,slug:'news-'+p.id,mins:Math.max(1,Math.ceil(p.body.split(/\s+/).length/215)),L:body,R:[],links:[],
 x:p.img==='engineers'?73:50,publisher:escapeHTML(p.publisher),sourceDate:p.sourceDate,also:escapeHTML(p.also),daily:p.daily,credit:escapeHTML(p.credit),source:escapeHTML(p.source),web:true,featured:p.featured,when:p.when};
}
let stories=[...server.posts.map(asStory),...printStories];
const latest=()=>[...stories.filter(s=>s.web),...[10,26,14,19].map(n=>printStories.find(s=>s.page===n)),...printStories.filter(s=>![10,26,14,19].includes(s.page))];
function featureIds(){
 const picks=[];
 for(const s of [...stories.filter(o=>o.featured),...[5,26,35,19,14,12,10].map(n=>printStories.find(o=>o.page===n))]){
  if(!picks.some(p=>p.img===s.img))picks.push(s);
  if(picks.length===4)break;
 }
 return picks.map(p=>p.page);
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!reducedMotion.matches;
function setMotion(value){
 motion=value;
 document.body.classList.toggle('quiet',!motion);
 all('.toggleMotion').forEach(b=>{
  b.innerHTML=transport();
  b.setAttribute('aria-label',(motion?'Pause':'Play')+' page motion');
 });
}
reducedMotion.addEventListener('change',ev=>setMotion(!ev.matches));
const featureDuration=7500;
let elapsed=0,previous=performance.now();
const compactDate=matchMedia('(max-width: 460px)');
compactDate.addEventListener('change',clock);
function clock(){
 const now=new Date();
 $('#clock').textContent=now.toLocaleTimeString('en-GB',{timeZone:'Africa/Lusaka',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' CAT';
 $('#localdate').textContent=now.toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka',dateStyle:compactDate.matches?'medium':'full'});
}
function transport(){
 return motion?'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>';
}
function wire(){
 const links=sorted.slice(0,8).map(s=>`<a href="${url(s)}">${s.title}</a>`).join('');
 $('#wire').innerHTML=`<div class="wrap ribbon"><span class="wireLabel">${icon('bolt')} Headlines</span><div class="crawl"><div class="belt"><div>${links}</div><div inert>${links}</div></div></div><button class="toggleMotion" aria-label="${motion?'Pause':'Play'} page motion">${transport()}</button></div>`;
 document.body.classList.toggle('quiet',!motion);
}
function initialiseLive(){
 clock();setInterval(clock,10000);
 all('.deskLink').forEach(a=>a.hidden=!server.owner);
 wire();
 document.addEventListener('click',e=>{
  const toggle=e.target.closest('.toggleMotion');
  if(toggle){
   setMotion(!motion);
   if(!toggle.matches(':focus-visible'))toggle.blur();
  }
 });
 setInterval(()=>{
  const now=performance.now(),delta=Math.min(300,now-previous);previous=now;
  const el=$('.hero');
  if(!el||!motion||document.hidden||$('dialog[open]')||el.querySelector(':focus-visible')||el.querySelector('.pageControls:hover,.leadInfo:hover,.bookmark:hover')||$('.dropmenu:not([hidden])')||el.getBoundingClientRect().bottom<70)return;
  elapsed+=delta;
  el.style.setProperty('--progress',(elapsed/featureDuration*100)+'%');
  if(elapsed>=featureDuration)feature(slide+1);
 },100);
 setInterval(refreshNews,45000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshNews()});
}
async function api(path,body){
 const opts={cache:'no-store',headers:{'X-Energy-Connect':'magazine'}};
 if(body){opts.method='POST';opts.headers['Content-Type']=body instanceof Blob?'image/webp':'application/json';opts.body=body instanceof Blob?body:JSON.stringify(body)}
 const r=await fetch('/api/'+path,opts);
 const data=await r.json().catch(()=>null);
 if(!r.ok||!data)throw Error(data?.error||'Could not save your changes. Please try again.');
 return data;
}
function applyPosts(posts){
 server.posts=posts;stories=[...posts.map(asStory),...printStories];sorted=latest();slides=featureIds();
 saved=saved.filter(id=>story(id));wire();
}
async function refreshNews(){
 if(document.hidden||location.hash.startsWith('#campaigns')||location.hash.startsWith('#newsroom')||$('dialog[open]')||$('input:focus,textarea:focus,.signup input:valid'))return;
 const route=location.hash;
 try{
  const data=await api('news');
  if(route!==location.hash||(data.lastCheck?.checked===server.lastCheck?.checked&&JSON.stringify(data.posts)===JSON.stringify(server.posts)))return;
  server.lastCheck=data.lastCheck;
  applyPosts(data.posts);
  if(!server.storyPath&&(!route||/^#(home|news|briefing|electricity|investment|infrastructure|saved)(\/|$)/.test(route))){
   const y=scrollY;render();scrollTo(0,y);
  }
  toast('News feed updated');
 }catch{}
}
const signup=`<form class="signup"><label>Email address<input name="email" placeholder="you@example.com" autocomplete="email" required type="email" maxlength="254"></label><button class="btn" type="submit">Subscribe</button><small>By subscribing, you agree to receive magazine updates. <a href="#privacy">Privacy</a></small><output role="status"></output></form>`;
document.addEventListener('submit',async e=>{
 const form=e.target;
 if(!form.matches('.signup'))return;
 e.preventDefault();
 const button=form.querySelector('button');button.disabled=true;
 try{await api('subscribe',{email:form.elements.email.value});form.innerHTML='<b role="status">Thank you. Your email is on the subscriber list.</b>'}
 catch(err){button.disabled=false;form.querySelector('output').textContent=err.message}
});
let desk=null;
const artwork={engineers:'Solar engineers',solar:'Solar farm',solarline:'Power lines at sunset',battery:'Battery storage',grid:'Transmission network',dam:'Hydropower',meeting:'Project finance',mine:'Mining operations',roof:'Rooftop solar',fish:'Market trader'};
async function loadDesk(id){
 try{
  const data=await api('news?edit=1');
  if(!$('#desk'))return;
  desk=data;server.lastCheck=desk.lastCheck;applyPosts(desk.posts);
  drawDesk(id);
 }catch(e){if($('#desk'))$('#desk').textContent=e.message}
}
function drawDesk(id){
 const area=$('#desk');if(!area)return;
 if(id==='subscribers'){
  area.innerHTML=`<div class="deskbar"><h2>Subscribers (${desk.subscribers.length})</h2><a class="btn line" href="#newsroom">All stories</a></div>${desk.subscribers.length?table(['Email','Subscribed'],desk.subscribers.map(x=>[escapeHTML(x.email),dateZM(x.created)])):'<p>No newsletter sign-ups yet.</p>'}`;return;
 }
 if(!id){
  area.innerHTML=`<div class="deskbar"><a class="btn" href="#newsroom/new">New story</a><a class="btn line" href="#campaigns">Ad manager</a><a class="btn line" href="#newsroom/subscribers">Subscribers (${desk.subscribers.length})</a></div><h2>Daily news</h2><p>${lastScan()||"Waiting for the first check."}</p><h2>Web stories</h2><p>Publish to the website whenever news breaks. The print edition keeps its original text and page numbers.</p>${desk.entries.map(e=>`<div class="entry"><div><small>${e.published?(e.changes?'Published · Draft changes':'Published'):'Draft'} · ${dateZM(e.modified)}</small><h3>${escapeHTML(e.story.title)}</h3></div><div class="row">${e.published?`<a class="underline" href="#story/news-${e.id}">Read</a>`:''}<a class="btn line" href="#newsroom/${e.id}">Edit</a></div></div>`).join('')||'<p class="noWeb">No web stories yet. Select <b>New story</b> to write your first update.</p>'}<h2>Magazine archive</h2><p>${printStories.length} articles · March 2027 preview</p>${readBtn}`;
  return;
 }
 const record=desk.entries.find(x=>x.id===+id);
 if(id!=='new'&&!record){area.innerHTML='<p>Story unavailable. <a href="#newsroom">Return to newsroom</a></p>';return}
 const s=record?.story||{img:'solarline',cat:'Electricity'};
 const v=escapeHTML;
 area.innerHTML=`<div class="deskbar"><h2>${record?'Edit story':'New story'}</h2><a class="underline" href="#newsroom">All stories</a></div>
 <form id="editor"><label>Headline<input name="title" value="${v(s.title)}" required maxlength="150"></label>
 <label>Summary<textarea rows="3" name="deck" maxlength="360">${v(s.deck)}</textarea></label>
 <label>Story text<textarea name="body" rows="10" maxlength="45000" placeholder="Use a new line for each paragraph. Start a subheading with #.">${v(s.body)}</textarea></label>
 <div class="editorGrid"><label>Category<select name="cat">${categories.map(c=>`<option ${s.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>
 <label>Source link (optional)<input name="source" type="url" placeholder="https://" value="${v(s.source)}" maxlength="1000"></label></div>
 <div class="editorGrid"><div><label>Illustration<select name="img">${Object.entries(artwork).map(([k,title])=>`<option value="${k}" ${s.img===k?'selected':''}>${title}</option>`).join('')}${s.img.startsWith('photo-')?`<option selected value="${s.img}">Current photo</option>`:''}</select></label>
 <label>Or upload your own image<input type="file" accept="image/jpeg,image/png,image/webp" name="photo"></label>
 <label>Image credit<input name="credit" maxlength="100" value="${v(s.credit)}"></label></div>
 <img id="photoPreview" src="${imageLink(s.img)}" alt="Selected story image"></div>
 <label class="check"><input name="featured" type="checkbox" ${s.featured?'checked':''}> Feature on the homepage carousel</label>
 <div class="row"><button class="btn line" value="draft">Save draft</button><button class="btn" value="publish">${record?.published?'Publish changes':'Publish story'}</button>${record?.published?'<button class="underline" value="withdraw" formnovalidate>Unpublish</button>':''}</div><output role="status"></output></form>`;
 const form=$('#editor'),el=form.elements,img=$('#photoPreview');
 let localPhoto;
 el.img.onchange=()=>{el.photo.value='';if(localPhoto)URL.revokeObjectURL(localPhoto);img.src=imageLink(el.img.value)};
 el.photo.onchange=()=>{if(localPhoto)URL.revokeObjectURL(localPhoto);const file=el.photo.files[0];img.src=file?(localPhoto=URL.createObjectURL(file)):imageLink(el.img.value)};
 form.onsubmit=async e=>{
  e.preventDefault();
  const action=e.submitter?.value||'draft';
  const status=form.querySelector('output');
  const item=Object.fromEntries(new FormData(form));delete item.photo;item.featured=el.featured.checked;
  if(action==='publish'&&(!item.body.trim()||!item.deck.trim())){status.textContent='Add a summary and story text to publish.';return}
  if(action==='withdraw'&&!confirm('Remove this story from the website and keep its last saved draft?'))return;
  all('#editor button').forEach(b=>b.disabled=true);status.textContent='Saving…';
  try{
   if(action!=='withdraw'&&el.photo.files[0]){
    await img.decode();
    const canvas=document.createElement('canvas'),scale=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight));
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.87));
    if(!blob||blob.type!=='image/webp')throw Error('Please use Chrome to upload a photo.');
    item.img=(await api('photo',blob)).id;
   }
   const result=await api('news',{id:record?.id,modified:record?.modified,action,story:action==='withdraw'?undefined:item});
   if(localPhoto)URL.revokeObjectURL(localPhoto);
   applyPosts(result.posts);desk=result;
   if(!form.isConnected)return;
   location.hash=action==='publish'?'#home':'#newsroom';
   toast(action==='publish'?'Story published':action==='draft'?'Draft saved':'Story unpublished');
  }catch(err){status.textContent=err.message;all('#editor button').forEach(b=>b.disabled=false)}
 };
}
