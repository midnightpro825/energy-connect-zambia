'use strict';
const placements={
 top:['Top banner','Below the main menu on desktop and beside the newsletter on the mobile homepage','1,456 × 180'],
 tower:['Skyscraper','Beside In focus on the homepage, plus news and sector pages','600 × 1,200'],
 leader:['Premium leaderboard','Below In focus on the homepage','1,940 × 250'],
 mobile:['Mobile banner','Below the main menu on phones and beside the newsletter on the desktop homepage','640 × 150'],
 inline:['In-article banner','Inside articles and the homepage news feed','1,400 × 360'],
 sidebar:['Homepage sidebar','Beside In focus on the homepage','600 × 500'],
 features:['Features banner','Above Features','1,940 × 250'],
 projects:['Project spotlight','Between Features and Industry news','1,940 × 250'],
 industry:['Industry sidebar','Alongside Industry news','600 × 700'],
 power:['Power data banner','Below Power data','1,940 × 250'],
 explore:['Explore sidebar','Alongside More to explore','600 × 600'],
 bottom:['Bottom banner','Above the website footer','1,940 × 250']
};
// Move the same slots at breakpoints so a resize never creates a second impression.
const homeSlots={top:document.querySelector('[data-space="top"]'),mobile:document.querySelector('[data-space="mobile"]')};
const phoneScreen=matchMedia('(max-width:730px)'),compactScreen=matchMedia('(max-width:1000px)');
function positionHomeAds(){
 const home=document.querySelector('.tradeBody');
 const {top,mobile}=homeSlots;
 const place=(el,parent,before=null)=>{
  if(el&&parent&&(el.parentNode!==parent||el.nextElementSibling!==before))parent.insertBefore(el,before);
 };
 const dock=document.querySelector('#bannerDock');
 if(!home){
  place(top,dock);
  place(mobile,dock);
  return;
 }
 const aside=home.querySelector('.tradeAside'),news=home.querySelector('.newsStream');
 const tower=home.querySelector('[data-space="tower"]');
 if(phoneScreen.matches){
  place(mobile,dock);
  place(top,home.querySelector('.briefRail'),home.querySelector('.briefLink'));
  place(tower,news,news.querySelectorAll('.item')[1]);
 }else{
  place(top,dock);
  place(mobile,home.querySelector('.briefRail'),home.querySelector('.briefLink'));
  place(tower,aside,aside.querySelector('.spot-sidebar'));
 }
 const explore=home.querySelector('[data-space="explore"]'),list=home.querySelector('.shortlist');
 if(compactScreen.matches)place(explore,list,list.querySelectorAll('.paperMini')[2]);
 else place(explore,home.querySelector('.exploreGrid'));
}
for(const media of [phoneScreen,compactScreen])media.addEventListener('change',positionHomeAds);
const spot=id=>`<div class="spot spot-${id}" data-space="${id}"></div>`;
const adEsc=escapeHTML;
function promotion(slot,ad,preview=false){
 if(!ad)return sampleCreative(slot);
 const item=ad,label='Advertisement';
 const src=item.local||imageLink(item.img);
 const href=preview?'':`href="${adEsc(item.link)}" rel="sponsored noopener noreferrer" target="_blank"`;
 const title=adEsc(item.brand+' — '+item.headline);
 return `<a class="creative commercial ${item.full?'finished':''}" ${href} aria-label="${label} · ${title}">
 <img alt="${item.full?title:''}" src="${adEsc(src)}">
 ${item.full?'':`<span class="pitch"><small>${adEsc(item.brand)}</small><strong>${adEsc(item.headline)}</strong></span><span class="response">${adEsc(item.cta)}</span>`}</a>`;
}
let stopServing=()=>{};
function mountPlacements(route){
 stopServing();
 positionHomeAds();
 const privateView=['newsroom','campaigns','ad-samples'].includes(route);
 document.body.classList.toggle('office',privateView);
 if(privateView)return;
 if(route==='story'){
  const paragraphs=all('.copy>p:not(.note)');
  const target=paragraphs[paragraphs.length>2?1:0];
  if(target)target.insertAdjacentHTML('afterend',spot('inline'));
  else $('.copy')?.insertAdjacentHTML('beforeend',spot('inline'));
 }
 const positions=all('[data-space]').map(el=>({el,slot:el.dataset.space,items:[],sent:new Set(),held:false,seen:0,elapsed:0}));
 let closed=false,clockOffset=0,busy=false,prev=performance.now(),loaded=0;
 const now=()=>Date.now()+clockOffset;
 function report(p,kind){
  const item=p.current;
  if(!item||!item.receipt||now()>=item.ends||now()>item.receipt.until)return;
  const key=item.id+'-'+kind;
  if(p.sent.has(key))return;
  p.sent.add(key);
  fetch('/api/placements',{method:'POST',headers:{'Content-Type':'application/json','X-Energy-Connect':'magazine'},body:JSON.stringify({...item.receipt,kind}),keepalive:true}).catch(()=>{});
 }
 function display(p,item){
  p.current=item;p.elapsed=0;p.seen=0;
  const el=p.el;
  el.classList.toggle('paid',!!item);
  el.classList.toggle('exampleSpace',!item);
  if(!item&&route==='home'&&el.parentElement.id==='bannerDock'){
   p.banner=createSponsor(el,p.slot);
   return;
  }
  p.banner=null;
  el.innerHTML=`<div class="adNotice">${item?"Advertisement":"Sample advert"}</div>${promotion(p.slot,item)}<button class="cycle" type="button" hidden></button>`;
  const anchor=el.querySelector('a');
  anchor.onclick=()=>report(p,'click');
  anchor.onauxclick=e=>{if(e.button===1)report(p,'click')};
  anchor.querySelector('img').onerror=()=>{if(item){p.items=p.items.filter(x=>x.id!==item.id);display(p,p.items[0])}};
  const button=el.querySelector('.cycle');
  const state=()=>{button.textContent=p.held?'Play':'Pause';button.setAttribute('aria-label',(p.held?'Resume':'Pause')+' '+placements[p.slot][0]+' rotation')};
  button.onclick=()=>{p.held=!p.held;state()};state();
  button.hidden=p.items.length<2||!motion;
 }
 function reconcile(p,items){
  p.items=items.filter(x=>x.ends>now());
  const current=p.items.find(x=>x.id===p.current?.id&&x.version===p.current?.version);
  if(current)p.current=current;
  else if(p.items.length||p.current)display(p,p.items[Math.floor(Math.random()*p.items.length)]);
  if(!p.banner)p.el.querySelector('.cycle').hidden=p.items.length<2||!motion;
 }
 async function refresh(){
  if(busy||closed||document.hidden)return;
  busy=true;
  try{
   const data=await api('placements');
   if(closed)return;
   clockOffset=data.now-Date.now();loaded=performance.now();
   positions.forEach(p=>reconcile(p,data.items.filter(i=>i.placement===p.slot)));
  }catch{if(!closed&&performance.now()-loaded>120000)positions.forEach(p=>reconcile(p,[]))}
  finally{busy=false}
 }
 function syncBanner(){
  if(route!=='home')return;
  for(const p of positions){
   if(!p.current&&['top','mobile'].includes(p.slot)&&!!p.banner!==(p.el.parentElement.id==='bannerDock'))display(p,null);
  }
 }
 phoneScreen.addEventListener('change',syncBanner);
 positions.forEach(p=>display(p,null));
 refresh();
 function visible(){
  prev=performance.now();positions.forEach(p=>{p.seen=0});
  if(!document.hidden)refresh();
 }
 const timer=setInterval(()=>{
  const tick=performance.now(),delta=Math.min(300,tick-prev);prev=tick;
  if(document.hidden)return;
  const covered=$('dialog[open]')||$('.dropmenu:not([hidden])');
  const header=$('header').getBoundingClientRect();
  for(const p of positions){
   if(p.banner){p.banner.advance(tick,delta,covered,header);continue}
   if(!p.current)continue;
   if(p.items.some(i=>i.ends<=now()))reconcile(p,p.items);
   if(!p.current)continue;
   const a=p.el.querySelector('.creative'),rect=a.getBoundingClientRect(),img=a.querySelector('img');
   const clip=header.top<=0?header.bottom:0;
   const area=Math.max(0,Math.min(innerHeight,rect.bottom)-Math.max(clip,rect.top))*Math.max(0,Math.min(innerWidth,rect.right)-Math.max(0,rect.left));
   if(covered||!img.naturalWidth||!rect.width||area<.5*rect.width*rect.height){p.seen=0;continue}
   if(!p.seen)p.seen=tick;
   if(tick-p.seen>=1000)report(p,'view');
   p.el.querySelector('.cycle').hidden=p.items.length<2||!motion;
   if(!motion||p.held||p.items.length<2||p.el.matches(':focus-within')||(matchMedia('(hover: hover)').matches&&p.el.matches(':hover')))continue;
   p.elapsed+=delta;
   if(p.elapsed>=12000)display(p,p.items[(p.items.indexOf(p.current)+1)%p.items.length]);
  }
 },200);
 const update=setInterval(refresh,45000);
 document.addEventListener('visibilitychange',visible);
 stopServing=()=>{closed=true;phoneScreen.removeEventListener('change',syncBanner);clearInterval(timer);clearInterval(update);document.removeEventListener('visibilitychange',visible)};
}


const catDay=t=>new Date(t+7200000).toISOString().slice(0,10);
const ctr=(v,c)=>v?(100*c/v).toFixed(2)+'%':'—';
const integerCount=n=>n.toLocaleString('en-GB');
function stage(c,now){
 if(c.state==='archived')return 'Archived';
 if(c.state==='draft')return 'Draft';
 if(c.ends<=now)return 'Expired';
 if(c.state==='paused')return 'Paused';
 return c.starts>now?'Scheduled':'Live';
}
const option=(id,name,current)=>`<option value="${adEsc(id)}" ${id===current?'selected':''}>${adEsc(name)}</option>`;
const positionOptions=v=>Object.entries(placements).map(([key,x])=>option(key,x[0],v)).join('');
function csvDownload(rows,reportName='ads'){
 const cell=x=>{let v=String(x??'');if(/^[\s]*[=+\-@]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"'};
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='Energy-Connect-'+reportName+'-'+catDay(Date.now())+'.csv';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
let campaignFilters={from:'',to:'',show:'current',which:''};
async function campaignDesk(arg){
 const root=$('#campaignPanel');
 if(!server.owner){
  root.innerHTML=`<p>Only the editor can open campaign records.</p><a class="btn" href="${adEsc($('#managerLogin').getAttribute('href'))}" target="_top">Staff sign-in</a>`;
  return;
 }
 try{
  const data=await api('campaigns');
  if(!root.isConnected)return;
  if(!arg)dashboard(root,data);
  else {
   const source=data.campaigns.find(c=>c.id===Number(arg.replace('copy-','')));
   if(arg!=='new'&&!source)throw Error('Campaign not found.');
   editCampaign(root,data,source,arg.startsWith('copy-'));
  }
 }catch(e){
  root.innerHTML=`<p role="alert">${adEsc(e.message)}</p><a href="#campaigns" class="btn line">Back to campaigns</a> <button class="btn" id="retryDesk">Retry</button>`;
  root.querySelector('button').onclick=()=>campaignDesk(arg);
 }
}
function dashboard(root,{campaigns,metrics,now}){
 const f=campaignFilters;
 if(f.which&&!campaigns.some(x=>x.id===+f.which))f.which='';
 const at=id=>campaigns.find(c=>c.id===id);
 root.innerHTML=`<div class="managerBar"><p>Campaigns and performance · Lusaka time</p><div class="row"><a href="#newsroom" class="btn line">Newsroom</a><a href="#ad-samples" class="btn line">Sample adverts</a><a href="#campaigns/new" class="btn">New campaign</a></div></div>
 <div class="metrics"></div>
 <details class="adDetails" id="monthlyAudience"><summary>Monthly readership and referrals</summary><div id="readReport"></div></details>
 <div class="adfilters">
 <label>Campaign<select id="adChoice">${option('','All campaigns',f.which)}${campaigns.map(c=>option(String(c.id),c.name+' · '+placements[c.placement][0],f.which)).join('')}</select></label>
 <label>Show<select id="adShow">${[['current','All except archived'],['all','All statuses'],...['Live','Scheduled','Paused','Draft','Expired','Archived'].map(x=>[x,x])].map(x=>option(...x,f.show)).join('')}</select></label>
 <label>From<input type="date" id="adFrom" value="${f.from}"></label><label>Through<input type="date" id="adTo" value="${f.to}"></label>
 <button class="btn line" id="adReset">Clear</button><button class="btn" id="adExport">Export CSV</button>
 </div><div class="barCaption"><span>Totals for the selected dates · Dates are inclusive</span><button id="refreshMetrics">Refresh report</button></div>
 <div id="campaignList"></div>
 <details class="adDetails"><summary>Daily results</summary><div id="adDays"></div></details>
 <details class="adDetails" ${campaigns.length?'':'open'}><summary>Placement guide · ${Object.keys(placements).length} positions</summary>
 <div class="adGuide">${Object.entries(placements).map(([k,[name,desc,dims]])=>{
  const count=campaigns.filter(c=>c.placement===k&&stage(c,now)==='Live').length;
  return `<div><strong>${name}</strong><span>${desc}</span><small>${dims} px · ${count?count+' live':'Sample advert'}</small></div>`}).join('')}</div>
 <p>Use one position per campaign. Duplicate a campaign to book another position. Live campaigns share a position in 12-second turns while visible. Readers can pause rotation.</p></details>
 <details class="adDetails"><summary>How results are counted</summary><p>Each page view can count one impression and one click per campaign. An impression requires at least half the banner to be visible for one continuous second. A quick click can precede a qualifying impression. CTR is clicks divided by impressions. Results are grouped by Lusaka date. These counts are indicative and are not independently audited. Sample adverts and signed-in editor visits are excluded.</p></details>`;
 $('#monthlyAudience').ontoggle=e=>{if(e.target.open)readReport($('#readMonth')?.value||catDay(Date.now()).slice(0,7))};
 const refresh=()=>campaignDesk();
 $('#refreshMetrics').onclick=refresh;
 $('#adReset').onclick=()=>{campaignFilters={from:'',to:'',show:'current',which:''};refresh()};
 for(const [selector,key] of [['adFrom','from'],['adTo','to'],['adShow','show'],['adChoice','which']]){
  $('#'+selector).onchange=e=>{f[key]=e.target.value;if(key==='which'&&f.which){f.show='all';$('#adShow').value='all'}draw()};
 }
 function draw(){
  const invalid=f.from&&f.to&&f.from>f.to;
  const filtered=campaigns.filter(c=>(!f.which||+f.which===c.id)&&(f.show==='all'||(f.show==='current'?c.state!=='archived':stage(c,now)===f.show)));
  const ids=new Set(filtered.map(c=>c.id));
  const rows=metrics.filter(x=>ids.has(x.campaign)&&(!f.from||f.from<=x.day)&&(!f.to||f.to>=x.day));
  const sums=rs=>rs.reduce(([v,c],x)=>[v+x.views,c+x.clicks],[0,0]);
  const [v,k]=sums(rows);
  $('.metrics').innerHTML=[['Live campaigns',filtered.filter(c=>stage(c,now)==='Live').length],['Impressions',integerCount(v)],['Clicks',integerCount(k)],['Click-through rate',ctr(v,k)]].map(([key,n])=>`<div><small>${key}</small><strong>${n}</strong></div>`).join('');
  const tableRows=filtered.map(c=>{
   const [views,clicks]=sums(rows.filter(r=>r.campaign===c.id)),status=stage(c,now);
   const action=(value,label)=>`<button data-change="${value}" data-record="${c.id}">${label}</button>`;
   return `<tr><td><a href="#campaigns/${c.id}">${adEsc(c.name)}</a><small>${adEsc(c.creative.brand)} · ${placements[c.placement][0]}</small></td><td><span class="adStatus ${status}">${status}</span><small>${catDay(c.starts)} to ${catDay(c.ends-1)}</small></td><td>${integerCount(views)}</td><td>${integerCount(clicks)}</td><td>${ctr(views,clicks)}</td><td><div class="adActions">
   <a href="#campaigns/${c.id}">Edit</a><a href="#campaigns/copy-${c.id}">Duplicate</a>
   ${status==='Live'||status==='Scheduled'?action('paused','Pause'):status==='Paused'?action('running','Resume'):''}
   ${status==='Archived'?action('draft','Restore draft'):action('archived','Archive')}</div></td></tr>`;
  }).join('');
  const grid=(head,body)=>`<div class="adScroll"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  $('#campaignList').innerHTML=invalid?'<p role="alert">The end date must be on or after the start date.</p>':filtered.length?grid(['Campaign','Schedule','Impressions','Clicks','CTR','Manage'],tableRows):`<div class="adEmpty"><h2>${campaigns.length?'No campaigns match these filters':'Your first campaign'}</h2><p>${campaigns.length?'Clear the filters or select another status.':'All 12 positions currently show sample adverts. Add an advertiser to replace one.'}</p><a class="btn" href="#campaigns/new">Create campaign</a></div>`;
  const report=rows.map(r=>[r.day,at(r.campaign).name,at(r.campaign).creative.brand,placements[r.placement][0],r.views,r.clicks,ctr(r.views,r.clicks)]);
  const heads=['Date (CAT)','Campaign','Advertiser','Placement','Impressions','Clicks','CTR'];
  $('#adDays').innerHTML=report.length?grid(heads,report.map(a=>'<tr>'+a.map(s=>'<td>'+adEsc(s)+'</td>').join('')+'</tr>').join('')):'<p>No activity recorded for this selection.</p>';
  $('#adExport').disabled=!!invalid||!filtered.length;
  $('#adExport').onclick=()=>csvDownload([heads,...report,...filtered.map(c=>{const vals=sums(rows.filter(r=>r.campaign===c.id));return ['Total '+(f.from||'start')+' to '+(f.to||catDay(now)),c.name,c.creative.brand,'All positions',...vals,ctr(...vals)]})]);
  all('[data-change]').forEach(btn=>btn.onclick=async()=>{
   const c=at(+btn.dataset.record),state=btn.dataset.change;
   if(state==='archived'&&!confirm('Archive this campaign and stop delivery? Results will be retained.'))return;
   btn.disabled=true;
   try{await api('campaigns',{...c,state,start:catDay(c.starts),end:catDay(c.ends-1)});if(root.isConnected){toast('Campaign updated');refresh()}}
   catch(e){toast(e.message);btn.disabled=false}
  });
 }
 draw();
}

function editCampaign(root,{now},source,copy){
 const editing=source&&!copy;
 const c=source||{},ad=c.creative||{};
 const mode=ad.full?'banner':'design';
 const image=ad.img||'solarline';
 const asset=Object.hasOwn(artwork,image);
 const from=editing?catDay(c.starts):catDay(now),through=editing?catDay(c.ends-1):catDay(now+29*86400000);
 root.innerHTML=`<div class="managerBar"><h2>${editing?'Edit campaign':copy?'Duplicate campaign':'New campaign'}</h2><a class="btn line" href="#campaigns">All campaigns</a></div>
 <form id="adForm"><div class="adFields">
 <fieldset><legend>Booking</legend>
 <label>Campaign name <input name="title" required maxlength="100" value="${adEsc(copy?('Copy of '+c.name).slice(0,100):c.name)}" placeholder="Internal reference for reports"></label>
 <div class="fieldPair"><label>Advertiser<input name="brand" required maxlength="48" placeholder="Company name" value="${adEsc(ad.brand)}"></label>
 <label>Position<select name="placement">${positionOptions(c.placement||'top')}</select></label></div>
 <div class="fieldPair"><label>Start date<input type="date" name="start" required value="${from}"></label><label>Last day<input type="date" name="finish" required value="${through}"></label></div>
 <p>Inclusive dates in Lusaka time. Ads stop at midnight after the last day.</p></fieldset>
 <fieldset><legend>Ad creative</legend>
 <label>Destination URL<input required type="url" maxlength="1800" name="link" placeholder="https://example.com" value="${adEsc(ad.link)}"></label>
 <label>Format<select name="format">${option('design','Photo with headline and button',mode)}${option('banner','Finished banner artwork',mode)}</select></label>
 <label><span id="headlineLabel">Headline</span><input name="headline" required maxlength="85" placeholder="What should readers know?" value="${adEsc(ad.headline)}"></label>
 <div class="fieldPair" id="adDesign"><label>Button text<input name="cta" maxlength="24" value="${adEsc(ad.cta||'Learn more')}"></label>
 <label>Background<select name="img">${Object.entries(artwork).map(([k,v])=>option(k,v,image)).join('')}${asset?'':option(image,'Uploaded artwork',image)}</select></label></div>
 <label>Upload artwork<input type="file" name="upload" accept="image/png,image/jpeg,image/webp"></label>
 <p>Use a JPG, PNG or WebP up to 10 MB. Finished artwork is fitted without cropping. Background photos are cropped to fill.</p></fieldset>
 </div><div class="adProof">
 <h3>Placement preview</h3><p id="slotHelp"></p><div id="adSample"></div>
 <p id="sizeHelp"></p><a id="testLink" target="_blank" rel="noopener noreferrer" hidden>Test destination</a>
 <div class="proofActions"><button class="btn" value="running" id="goLive">Publish campaign</button><button class="btn line" value="${editing&&c.state!=='draft'?'paused':'draft'}">${editing&&c.state!=='draft'?'Save as paused':'Save draft'}</button></div>
 <p id="adHint"></p><output role="alert" id="adError"></output></div></form>`;
 const form=$('#adForm'),el=form.elements;
 let local='';
 function preview(){
  const place=el.placement.value,full=el.format.value==='banner',choice=placements[place];
  $('#adDesign').hidden=full;el.cta.required=!full;
  if(full&&!asset)el.img.value=image;
  $('#headlineLabel').textContent=full?'Describe the banner for screen readers':'Headline';
  $('#slotHelp').textContent=choice[0]+' · '+choice[1];
  $('#sizeHelp').textContent='Suggested artwork size · '+choice[2]+' px';
  const target=$('#testLink');target.hidden=true;
  try{const u=new URL(el.link.value);if(u.protocol==='https:'&&!u.username&&!u.password){target.href=u.href;target.hidden=false}}catch{}
  const item={brand:el.brand.value||'Advertiser',headline:el.headline.value||'Your headline will appear here',cta:el.cta.value||'Learn more',img:el.img.value,local,full};
  $('#adSample').innerHTML=full&&!local&&asset?'<div class="uploadNotice">Choose an image to preview your finished banner.</div>':`<div class="spot paid spot-${place}"><div class="adNotice">Advertisement</div>${promotion(place,item,true)}</div>`;
  const later=el.start.value>catDay(now);
  $('#goLive').textContent=later?'Schedule campaign':editing&&c.state==='running'?'Save live changes':'Publish campaign';
  $('#adHint').textContent=later?'Delivery starts on the selected date.':'Publishing makes this ad visible to readers. Saving as a draft or paused keeps it offline.';
  el.finish.min=el.start.value;
 }
 el.img.onchange=()=>{el.upload.value='';if(local)URL.revokeObjectURL(local);local='';preview()};
 el.upload.onchange=()=>{
  if(local)URL.revokeObjectURL(local);
  const file=el.upload.files[0];local=file?URL.createObjectURL(file):'';
  preview();
 };
 window.addEventListener('hashchange',()=>{if(local)URL.revokeObjectURL(local)},{once:true});
 form.addEventListener('input',preview);preview();
 form.onsubmit=async e=>{
  e.preventDefault();
  const state=e.submitter?.value;
  if(!state||form.dataset.saving)return;
  const problem=$('#adError');
  problem.textContent='';
  function lock(v){form.dataset.saving=v?'yes':'';form.querySelectorAll('button,fieldset').forEach(x=>x.disabled=v)}
  try{
   if($('#testLink').hidden)throw Error('Enter a full HTTPS link with no username or password.');
   const file=el.upload.files[0],full=el.format.value==='banner';
   let img=full&&!asset?image:el.img.value;
   if(full&&!file&&asset)throw Error('Choose the finished banner to upload.');
   if(state==='running'&&el.finish.value<catDay(now))throw Error('Extend the campaign before publishing.');
   if(state==='running'&&!confirm((el.start.value>catDay(now)?'Schedule':'Publish')+' “'+el.title.value+'” in '+placements[el.placement.value][0]+' through '+el.finish.value+'?'))return;
   lock(true);
   if(file){
    if(file.size>10485760||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP up to 10 MB.');
    const pic=new Image();pic.src=local;await pic.decode();
    const canvas=document.createElement('canvas'),scale=Math.min(1,2400/Math.max(pic.width,pic.height));
    canvas.width=Math.max(1,Math.round(pic.width*scale));canvas.height=Math.max(1,Math.round(pic.height*scale));
    canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.93));
    if(!blob||blob.type!=='image/webp'||blob.size>4000000)throw Error('Please upload a smaller image using Chrome.');
    img=(await api('photo',blob)).id;
   }
   const payload={...(editing?{id:c.id,modified:c.modified}:{}),name:el.title.value,placement:el.placement.value,state,start:el.start.value,end:el.finish.value,creative:{brand:el.brand.value,headline:el.headline.value,link:el.link.value.trim(),img,full,cta:el.cta.value.trim()||'Learn more'}};
   await api('campaigns',payload);
   if(root.isConnected){campaignFilters={show:'current',from:'',to:'',which:''};location.hash='campaigns';toast('Campaign saved')}
  }catch(err){problem.textContent=err.message;lock(false);problem.scrollIntoView({block:'nearest'})}
 };
}
