'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const paths={
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 chart:'M4 19V9m8 10V4m8 15v-7',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18',
 home:'M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10',
 mail:'M3 5h18v14H3ZM3 6l9 7 9-7',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 search:'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0M16 16l5 5',
 save:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4.6L5 21Z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M5 19 19 5',
 next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7', down:'M5 9l7 7 7-7',
 time:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 7v5l3 2',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 zoom:'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0M16 16l5 5M7 10.5h7M10.5 7v7',
 link:'M9 15l6-6M11 6l2-2a5 5 0 0 1 7 7l-3 3M13 18l-2 2a5 5 0 1 1-7-7l3-3'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
all('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
$('#localdate').textContent=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'Africa/Lusaka'}).format(new Date());
const mail='labrakainvestments@gmail.com',wa='https://wa.me/260962683271';
const story=n=>stories.find(s=>s.page===n), url=s=>s.path||'/news/'+s.slug;
const picture=(s,cls='')=>`<img class="${cls}" src="${imageLink(s.img)}" ${cls==='banner'?'fetchpriority="high"':'loading="lazy"'} style="--pos:${s.x}%" alt="${cls==='banner'?s.title:''}">`;
const btn=(a,title,k=a)=>`<button class="icon" data-act="${a}" aria-label="${title}" title="${title}">${icon(k)}</button>`;
const readBtn=`<button class="btn" data-act="reader">${icon('book')} Read magazine</button>`;
const edition=`<aside class="edition"><h2 class="railTitle"><span>Digital edition</span></h2><button class="cover" data-act="reader"><img src="assets/pages/1.webp" alt="Open the first issue of Energy Connect Zambia"></button><b>March 2027 · Preview</b>${readBtn}<a class="download" href="march-2027.pdf" download>${icon('download')} Download PDF</a></aside>`;
const newsletter=`<section class="newsletter"><h2 class="railTitle"><span>Newsletter</span></h2><p>Get the next edition of Energy Connect Zambia in your inbox.</p>${signup}</section>`;
let saved=[];
try{saved=JSON.parse(localStorage.getItem('ecz.reading')||'[]').filter(n=>story(n))}catch{}
const saveBtn=(s,label=false)=>`<button data-act="save" data-page="${s.page}" class="${label?'pill':'icon bookmark'} ${saved.includes(s.page)?'marked':''}" aria-label="Save story" aria-pressed="${saved.includes(s.page)}">${icon('save')}${label?(saved.includes(s.page)?'Saved':'Save'):''}</button>`;
const recent=(nums=sorted.filter(s=>s.page!==slides[0]).slice(0,4).map(s=>s.page),heading='Latest stories')=>`<section class="recent"><h2 class="railTitle"><span>${heading}</span></h2>${nums.map(story).map(s=>`<a href="${url(s)}">${picture(s)}<div><small>${s.cat}${s.web?' · '+dateZM(s.when):''}</small><b>${s.title}</b></div></a>`).join('')}</section>`;
const searchform=`<form class="railSearch"><label for="quick">Search stories</label><div><input id="quick" type="search" placeholder="Topic or keyword"><button class="btn">Search</button></div></form>`;
const rails=()=>`<div class="leftcol">${spot("tower")}${edition}</div><aside class="rightcol">${newsletter}${searchform}${recent(sorted.slice(0,5).map(s=>s.page),'Recent stories')}</aside>`;
let slides=featureIds();let slide=0;
const slidesContent=leadSlide;
const feedItem=s=>`<article class="item"><div class="thumb"><a href="${url(s)}" aria-label="${s.title}">${picture(s)}</a>${saveBtn(s)}</div><div><div class="topics"><a href="/${s.cat.toLowerCase()}">${s.cat}</a>${s.sec.split('/')[0].trim().toLowerCase()===s.cat.toLowerCase()?'':`<span>${s.sec.split('/')[0].trim()}</span>`}</div><h2><a href="${url(s)}">${s.title}</a></h2><div class="stamp">By Energy Connect Zambia <i></i> ${s.web?dateZM(s.when)+' · ':''} ${s.mins} min read</div><p>${s.deck}</p></div></article>`;

let sorted=latest();
const categories=['Electricity','Infrastructure','Investment'];
function archive(route,num){
 if(route==='home')return paperFront();
 if(route==='briefing')return briefing(num);
 const cat=categories.find(c=>c.toLowerCase()===route);
 const list=cat?sorted.filter(s=>s.cat===cat):route==='saved'?saved.map(story):sorted;
 const size=10,total=Math.ceil(list.length/size),p=Math.max(1,Math.min(total,parseInt(num)||1));
 const heading=route==='saved'?'Saved Stories':cat||'Latest News';
 const title='h1';
 return `<div class="wrap layout"><section class="feed"><div class="crumbs"><a href="/">Home</a> / ${heading}</div><${title} class="feedTitle">${heading}</${title}><div class="issueStamp">${route==='saved'?'Saved in this browser':lastScan()||(server.posts.length?'Web news and magazine features':'March 2027 preview · Issue 01')}</div>
 ${list.slice((p-1)*size,p*size).map(feedItem).join('')||'<div class="empty"><p>Use the bookmark on a story to keep it here.</p><a class="btn" href="/news">Browse stories</a></div>'}
 ${total>1?`<nav class="pagination" aria-label="Story pages">${Array.from({length:total},(_,i)=>`<a href="${route==='saved'?'#saved/'+(i+1):'/'+route+(i?'?page='+(i+1):'')}" ${i+1===p?'aria-current="page"':''}>${i+1}</a>`).join('')}</nav>`:''}</section>${rails()}</div>`;
}
const card=s=>`<article class="card"><a class="photo" href="${url(s)}" aria-label="${s.title}">${picture(s)}</a>${saveBtn(s)}<div class="meta"><a href="/${s.cat.toLowerCase()}" class="cat">${s.cat}</a> ${s.mins} min read</div><h3><a href="${url(s)}">${s.title}</a></h3></article>`;
const related=arr=>`<div class="related"><h2>Read next</h2><div class="cards">${arr.slice(0,3).map(card).join('')}</div></div>`;
function table(cols,rows){
 return `<table><thead><tr>${cols.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
}
function bars(data,unit){
 const max=Math.max(...data.map(row=>row[1]));
 return data.map(([label,val])=>`<div class="chartRow"><div class="split"><span>${label}</span><b>${val.toLocaleString('en-GB')} ${unit}</b></div><div class="track"><i style="width:${val/max*100}%"></i></div></div>`).join('');
}
function graphic(art){
 if(!Array.isArray(art))return '';
 const [type,heading,body,units]=art;
 const content=type==='numbers'?`<div class="numbergrid">${heading.map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`:`<h3>${heading}</h3>`+(type==='bars'?bars(body,units):type==='table'?table(body,units):'<ol>'+body.map(([,term,text])=>`<li><b>${term}</b> · ${text}</li>`).join('')+'</ol>');
 return `<aside class="breakout">${content}<p>${art.at(-1)}</p></aside>`;
}
const cite=key=>{const [org,desc,link]=references[key];return `<a href="${link}" target="_blank" rel="noopener noreferrer">${org} · ${desc}</a>`};
const examples={
 19:['Compare supply bids','Daily cost for a constant 10 MW load. Enter prices in US$ per MWh.',[['Daytime · 8 hours',60],['Balance · 16 hours',110],['Flat rate · 24 hours',90]]],
 28:['Test debt service cover','Use cash and repayments for the same period, both in US$ millions.',[['Available cash',6],['Debt due',4]]],
 43:['Test the freezer cost','Enter monthly costs and savings in kwacha. Assume 25 trading days.',[['Monthly cost',900],['Ice savings',300],['Margin per fish',6]]]
};
function calc(n){
 if(!examples[n])return '';
 const [name,text,inputs]=examples[n];
 return `<div class="calc" data-n="${n}"><h3>${name}</h3><p>${text}</p><div class="formgrid">${inputs.map(([l,v])=>`<label>${l}<input type="number" min="0" max="100000000" step="any" value="${v}" required></label>`).join('')}</div><output></output></div>`;
}
function update(){
 if(!$('.calc'))return;
 const fields=all('.calc input'),[a,b,c]=fields.map(f=>f.valueAsNumber),n=+$('.calc').dataset.n;
 const f=v=>'US$'+v.toLocaleString('en-GB',{maximumFractionDigits:2});
 const diff=Math.round((80*a+160*b-240*c)*100)/100;
 $('.calc output').textContent=fields.some(el=>!el.validity.valid)?'Enter a value from 0 to 100 million in each field.':n===19?`Split supply ${f(80*a+160*b)} · Flat rate ${f(240*c)}. ${diff===0?'The bids tie.':(diff>0?'The flat rate':'Split supply')+' saves '+f(Math.abs(diff))+' a day.'}`:n===28?b===0?'No debt due. The ratio is undefined.':`Debt service cover · ${(a/b).toFixed(2)}×`:c===0?'Enter a positive margin per fish.':`Extra fish needed per day · ${Math.max(0,Math.ceil((a-b)/(25*c)))}`;
}
function article(s){
 const follow={5:7,40:43,7:5,43:40,35:38,38:35}[s.page];
 const others=[story(follow),...stories.filter(o=>o.cat===s.cat&&o.page!==s.page&&o.page!==follow)].filter(Boolean);
 return `<article class="article wrap"><div class="router"><a href="/${s.cat.toLowerCase()}">${s.cat}</a><span>/</span> ${s.sec.split('/').pop()}</div><h1>${s.title}</h1><p class="lead">${s.deck}</p><div class="byline"><div><p>By <a href="/about">Energy Connect Zambia</a>${s.daily?' · Automated brief':''}</p><small>${s.web?dateZM(s.when):'March 2027 preview'} · ${s.mins} min read</small></div><div class="row">${saveBtn(s,true)}<button class="pill" data-act="share">${icon('link')} Copy link</button><button class="pill" data-act="reader" ${s.web?"hidden":""} data-page="${s.page}">${icon('book')} Page ${s.page}</button></div></div>
 ${sharing(s)}
 <figure>${picture(s,'banner')}<figcaption>${s.img.startsWith('photo-')?(s.credit||'Photograph'):'AI illustration'} · ${s.sec.replace(/ +\/ +/g,' / ')}</figcaption></figure>
 <div class="copy">${[...s.L,...s.R].map((p,i)=>(i===s.L.length?graphic(s.art):'')+(p.startsWith('#')?`<h2>${p.slice(1)}</h2>`:`<p>${p}</p>`)).join('')}${calc(s.page)}${s.note?`<p class="note">${s.note}</p>`:''}${[5,40].includes(s.page)?`<a href="${url(story(follow))}">Continue reading · ${story(follow).title}</a>`:''}
 ${s.source?`<aside class="sources"><h3>Source</h3><a target="_blank" rel="noopener noreferrer" href="${s.source}">${s.publisher?s.publisher+' · '+dateZM(s.sourceDate):s.source}</a>${s.also?`<a href="${s.also}" target="_blank" rel="noopener noreferrer">Further reporting · ${escapeHTML(new URL(s.also).hostname)}</a>`:''}${s.daily?'<p>Automated news brief based on the linked reporting.</p>':''}</aside>`:''}${s.links.length?`<aside class="sources"><h3>Sources</h3>${s.links.map(cite).join('')}</aside>`:''}</div>${related(others)}</article>`;
}
const contact=`<div class="row"><a class="btn" href="mailto:${mail}">Email the team</a><a class="btn line" href="${wa}" target="_blank" rel="noopener">WhatsApp</a><a class="btn line" href="tel:+260962683271">Call us</a></div>`;
const info={
 advertise:['Advertise with us','Reach the people who buy, build and finance power projects in Zambia.',`<div class="row"><a class="btn" href="/media-kit.pdf?v=2027-4" target="_blank" rel="noopener" aria-label="View 2027 media kit (PDF, opens in a new tab)">View 2027 media kit (PDF)</a><a class="btn line" href="#ad-samples">See sample adverts</a><a class="btn line" href="mailto:${mail}?subject=Advertising%20enquiry">Request a quote</a></div><img src="assets/solarline.webp" alt="Solar panels and transmission lines"><div class="prices"><div>${table(['Print placement','ZMW / USD (per edition)'],[['Double-page spread','33,000 / 1,490'],['Full page','28,000 / 1,270'],['Inside front cover','29,200 / 1,320'],['Back cover','30,000 / 1,350'],['Inside back cover','29,200 / 1,320'],['Half page','20,100 / 995'],['Third page','10,300 / 460'],['Quarter page','7,000 / 315'],['Strip advert','5,300 / 240']])}</div><div>${table(['Online banner','ZMW / USD (per month)'],[['Leaderboard / Header','5,300 / 240'],['Top banner','5,100 / 235'],['Half-page banner','6,200 / 280'],['Medium rectangle','5,000 / 230'],['Bottom banner','4,500 / 210']])}</div></div><h2>Additional web placements</h2><p>All 12 advertising positions appear on the homepage. The desktop and mobile banners alternate between the space directly below the main menu and the newsletter section, depending on screen size. The skyscraper also appears on news and sector pages, and the in-article banner runs inside stories. Request a quote for the mobile banner, homepage sidebar, in-article banner, Features banner, Project spotlight, Industry sidebar, Power data banner or Explore sidebar. Campaign reports include viewable impressions, clicks and click-through rates.</p><h2>Sponsored coverage</h2><p>A sponsored front cover story costs US$1,200. We label paid features as sponsored content. Please request a quote for a project profile, executive interview or newsletter sponsorship.</p><h2>Plan your placement</h2><p>Send the edition, placement and campaign dates you have in mind. We’ll confirm availability, artwork requirements and the booking deadline in writing.</p>${contact}`],
 contact:['Contact us','For advertising, story ideas, corrections and subscription requests, contact the team in Lusaka, Zambia.',`<p>Email <a href="mailto:${mail}">${mail}</a></p><p>Phone and WhatsApp <a href="tel:+260962683271">+260 962 683 271</a></p>${contact}<h2>Share a project update</h2><p>Include the project name, location, stage of development and a link to a public source. For a correction, include the article title and the detail you’d like us to check.</p><a class="btn" href="#advertise">Advertising options</a>`],
 about:['About Energy Connect Zambia','Connecting Power, Infrastructure and Investment.',`<img src="assets/engineers.webp" alt="Two engineers overlooking a solar farm"><p>Energy Connect Zambia is a quarterly business magazine for people who buy, build, regulate and finance electricity supply across Zambia and Southern Africa.</p><p>We follow a power project from the financing agreement to the substation and ask what changes for the factory, mine or small business buying the electricity.</p><h2>Our first edition</h2><p>The March 2027 preview uses reporting available through 13 December 2026. The reader retains the print page numbers and skips blank advertising pages. The quarterly publication schedule is March, June, September and December.</p><p>Our magazine illustrations are AI-generated. We identify worked examples and link to public source documents in our reporting. Paid features are labelled as sponsored content.</p><div class="row">${readBtn}<a class="btn line" href="#contact">Get in touch</a></div>`],
 privacy:['Privacy','How this edition handles your information.',`<h2>Reading and searching</h2><p>Your bookmarks are stored in this browser. Remove them with the bookmark button or clear your browser’s site data. Search terms and calculator inputs are processed on your device.</p><h2>Readership</h2><p>We count page views, sharing button clicks and advertising enquiries by day, section, screen size, referral channel and country where available. These totals do not identify individual readers. We do not store IP addresses or referring URLs in readership reports. The counter skips browsers that signal Global Privacy Control or Do Not Track.</p><h2>Advertising</h2><p>We count ad views and clicks using short-lived random codes. Our ad reports show totals by campaign, position and date. We do not associate ad activity with your name, subscription or reading history. Advertiser links open external websites.</p><h2>Email and WhatsApp</h2><p>When you subscribe, we store your email address and sign-up date to manage magazine updates. Contact links open your email or messaging app. You choose whether to send a message. To stop receiving the newsletter, email <a href="mailto:${mail}?subject=Unsubscribe">${mail}</a> with “Unsubscribe” in the subject line.</p><p>External sites and hosting providers handle visitor information under their own privacy policies.</p>`]
};
function infoPage([title,deck,body]){
 return `<section class="info wrap"><div class="eyeline">Energy Connect Zambia</div><h1>${title}</h1><p class="lead">${deck}</p>${body}</section>`;
}
const dataSets=[
 ['Solar capacity','Zambia’s grid-connected solar capacity','Installed solar capacity at the end of June.',[308.3,744.3],'MW','erb'],
 ['CEC Renewables','CEC Renewables portfolio','Electricity generated in the first six months of each year.',[80.75,158.78],'GWh','cec']
];
function graph(i){
 const [,title,desc,values,unit,key]=dataSets[i];
 const change=(values[1]/values[0]-1)*100;
 const percent=change.toLocaleString('en-GB',{signDisplay:'exceptZero',maximumFractionDigits:1});
 return `<div class="dataGrid"><div><div class="eyeline">${icon('chart')} Power data <span>2025 vs 2026</span></div><h2>${title}</h2><p>${desc}</p><div class="tags">${dataSets.map(([name],j)=>`<button data-act="chart" data-i="${j}" aria-pressed="${i===j}" class="${i===j?'chosen':''}">${name}</button>`).join('')}</div></div><div class="comparison"><p class="change"><b>${percent}%</b> year on year</p>${bars(values.map((v,j)=>[(i?'Jan–Jun ':'June ')+(2025+j),v]),unit)}<div class="datafoot">Source · ${cite(key)}</div></div></div>`;
}
function dataPage(){
 return `<div class="wrap"><div class="intro"><div class="eyeline">Zambia</div><h1>Power data</h1><p>Compare installed capacity and electricity generated in two mid-year reports.</p></div><section class="dataBlock" aria-live="polite">${graph(powerStripIndex(location.hash))}</section>${related([10,24,12].map(story))}</div>`;
}
const search=$('#search'),reader=$('#reader');
search.innerHTML=`<div class="search-head"><div class="split"><h2>Search stories</h2>${btn('close','Close search')}</div><input type="search" id="query" aria-label="Search articles" placeholder="Try Kafue, solar or transmission" autofocus></div><div class="matches"></div>`;
function results(){
 const terms=$('#query').value.toLowerCase().trim().split(/\s+/);
 const found=sorted.filter(s=>terms.every(t=>[s.cat,s.sec,s.title,s.deck,...s.L,...s.R].join(' ').toLowerCase().includes(t)));
 $('.matches').innerHTML=found.map(s=>`<a href="${url(s)}">${picture(s)}<div><b>${s.title}</b><small>${s.cat} · ${s.mins} min read</small></div></a>`).join('')||'<p>No matching stories. Try another keyword.</p>';
 search.scrollTop=0;
}
function openSearch(initial=''){$('#query').value=initial;results();search.showModal();$('#query').focus()}
$('#query').oninput=results;
document.addEventListener('submit',e=>{if(e.target.matches('.railSearch')){e.preventDefault();openSearch($('#quick').value)}});
const pages=[1,3,...printStories.map(s=>s.page),46];
let index=0;
reader.innerHTML=`<div class="readerbar"><strong>March 2027 · Preview</strong><div class="row">${btn('zoom','Toggle zoom')}<a class="icon" href="march-2027.pdf" download title="Download PDF" aria-label="Download PDF">${icon('download')}</a>${btn('close','Close reader')}</div></div><div class="paper"></div><div class="readerfoot">${btn('prev','Previous page')}<div class="selectwrap"><select aria-label="Choose a magazine page">${pages.map((p,i)=>`<option value="${i}">${p} · ${story(p)?.title||({1:'Cover',3:'Contents',46:'Diary and sources'})[p]}</option>`).join('')}</select>${icon('down')}</div>${btn('next','Next page')}</div>`;
function page(i){
 if(i<0||i>=pages.length)return;
 index=i;
 const paper=$('.paper'),n=pages[i];
 paper.classList.remove('zoom');
 paper.innerHTML=`<img src="assets/pages/${n}.webp" data-act="zoom" alt="Print page ${$('.readerfoot select').options[index].text}">`;
 paper.scrollTo(0,0);
 $('.readerfoot select').value=i;
 $('[data-act=prev]').disabled=i===0;$('[data-act=next]').disabled=i===pages.length-1;
}
$('.readerfoot select').onchange=e=>page(+e.target.value);
function menu(show){
 const b=$('[data-act=menu]');
 b.setAttribute('aria-expanded',show);
 b.setAttribute('aria-label',show?'Close navigation':'Open navigation');
 b.innerHTML=icon(show?'close':'menu');$('.dropmenu').hidden=!show;
}
let timer;
function toast(message){
 const el=$('.toast');el.textContent=message;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2300);
}
function feature(i){
 elapsed=0;slide=(i+slides.length)%slides.length;
 $('.hero').style.setProperty('--progress','0%');
 const hero=$('.hero');
 hero.classList.toggle('changing',motion);
 const photo=hero.querySelector('.leadPicture:not(.departing)');
 const scale=photo&&getComputedStyle(photo.querySelector('img')).transform;
 hero.innerHTML=slidesContent();
 if(motion&&photo&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  photo.style.setProperty('--last-scale',scale);
  photo.removeAttribute('href');photo.inert=true;photo.classList.add('departing');
  hero.insertBefore(photo,hero.querySelector('.leadInfo'));
  photo.addEventListener('animationend',ev=>{if(ev.target===photo)photo.remove()});
 }
}
function render(){
 const legalSection = server.section;
 if (legalSection === 'privacy' || legalSection === 'terms' || legalSection === 'disclaimer') {
  search.close(); reader.close(); menu(false);
  document.body.dataset.section = legalSection;
  mountPlacements(legalSection);
  recordPage(legalSection);
  update();
  window.scrollTo(0, 0);
  return;
 }
 const [r,arg]=server.section?[server.section,String(server.page)]:location.hash.slice(1).split('/');
 const s=r==='story'?stories.find(q=>server.storyPath?url(q)===server.storyPath:q.slug===arg):null;
 if(!server.section&&s){location.replace(url(s));return}
 if(!server.section&&['about','news','electricity','infrastructure','investment'].includes(r)){
  location.replace('/'+r+(Number(arg)>1?'?page='+Number(arg):''));return;
 }
 const route=r==='campaigns'?'campaigns':r==='newsroom'&&server.owner?'newsroom':s?'story':Object.hasOwn(info,r)||['ad-samples','briefing','data','news','saved','home',...categories.map(c=>c.toLowerCase())].includes(r)?r:'home';
 search.close();reader.close();menu(false);slide=0;elapsed=0;
 const main=$('main');
 document.body.dataset.section=route;
 $('#wire').hidden=!['home','news','electricity','infrastructure','investment'].includes(route);
 main.innerHTML=route==='ad-samples'?samplesPage():route==='campaigns'?'<section class="wrap campaignDesk"><h1>Ad manager</h1><div id="campaignPanel" aria-live="polite">Loading campaigns…</div></section>':route==='newsroom'?'<section class="info wrap desk"><div class="eyeline">Energy Connect Zambia</div><h1>Newsroom</h1><div id="desk">Loading stories…</div></section>':s?article(s):route==='data'?dataPage():Object.hasOwn(info,route)?infoPage(info[route]):archive(route,arg);
 if(route==='newsroom')loadDesk(arg);
 if(route==='campaigns')campaignDesk(arg);
 mountPlacements(route);
 $('#badge').hidden=!saved.length;
 all('.desktop a,.tabletLinks a,.tradebar .logo').forEach(a=>{
  const active=(a.hash.slice(1)||a.pathname.slice(1)||'home')===(s?s.cat.toLowerCase():route);
  a.classList.toggle('active',active);
  if(active)a.setAttribute('aria-current',s?'location':'page');else a.removeAttribute('aria-current');
 });
 recordPage(route);
 if(!server.section)document.title=(route==='home'?'':$('main h1').textContent+' | ')+'Energy Connect Zambia Magazine';
 update();
 if($('.calc'))$('.calc').oninput=update;
 window.scrollTo(0,0);
 if(route==='home'&&Object.hasOwn(placements,arg))requestAnimationFrame(()=>{
  document.querySelector('[data-space="'+arg+'"]')?.scrollIntoView({block:'center'});
 });
 
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act],a');
 if(!el||el.dataset.act!=='menu')menu(false);
 if(e.target===search){const r=search.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)search.close()}
 if(!el)return;
 const {act,page:n,i}=el.dataset;
 if(el.classList.contains('skip')){e.preventDefault();$('main').focus();return}
 if(el.matches('a[href^="#"]')){
  search.close();
  if(el.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}
  return;
 }
 switch(act){
 case 'menu':menu($('.dropmenu').hidden);break;
 case 'search':openSearch();break;
 case 'close':el.closest('dialog').close();break;
 case 'reader':page(n?pages.indexOf(+n):0);reader.showModal();break;
 case 'next':page(index+1);break;
 case 'prev':page(index-1);break;
 case 'zoom':$('.paper').classList.toggle('zoom');$('.paper').scrollTo(0,0);break;
 case 'chart':{
  const block=el.closest('.dataBlock');
  if(document.body.dataset.section==='data')history.replaceState(null,'','#data/'+powerStripRoutes[+i]);
  block.innerHTML=graph(+i);block.querySelector('.chosen').focus({preventScroll:true});break;
 }
 case 'shelf':switchShelf(el);break;
 case 'nextSlide':case 'backSlide':case 'slide':
  feature(act==='slide'?+i:slide+(act==='nextSlide'?1:-1));
  $(act==='slide'?'.dots .current':'[data-act='+act+']').focus({preventScroll:true});break;
 case 'save':{
  const on=!saved.includes(+n);
  saved=on?[+n,...saved]:saved.filter(id=>id!==+n);
  let persisted=true;
  try{localStorage.setItem('ecz.reading',JSON.stringify(saved))}catch{persisted=false}
  $('#badge').hidden=!saved.length;
  if(location.hash.startsWith('#saved'))render();
  else all('[data-act=save][data-page="'+n+'"]').forEach(b=>b.outerHTML=saveBtn(story(+n),b.classList.contains('pill')));
  toast(on?persisted?'Story saved':'Saved for this visit':'Story removed');break;
 }
 case 'share':try{await navigator.clipboard.writeText(new URL(location.pathname,location.origin).href);toast('Story link copied')}catch{window.prompt('Copy the story link',location.origin+location.pathname)}break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('.dropmenu').hidden){menu(false);$('[data-act=menu]').focus()}
 if(e.target.closest('.hero')&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();feature(slide+(e.key==='ArrowLeft'?-1:1));$('.hero .dots .current').focus({preventScroll:true});
 }
 if(reader.open&&e.target.tagName!=='SELECT'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();page(index+(e.key==='ArrowLeft'?-1:1))}
});
let touch;
document.addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true});
document.addEventListener('touchend',e=>{
 if(!touch)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>Math.max(55,Math.abs(dy)*1.5)){
  const dir=dx<0?1:-1;
  if(e.target.closest('.hero'))feature(slide+dir);
  if(e.target.closest('.paper:not(.zoom)'))page(index+dir);
 }
 touch=null;
},{passive:true});
$('#managerLogin').hidden=server.owner;
if(new URLSearchParams(location.search).get('manage')==='campaigns')history.replaceState(null,'','/#campaigns');
addEventListener('hashchange',render);
render();

initialiseLive();
makePaper();
