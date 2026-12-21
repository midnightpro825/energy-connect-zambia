'use strict';
function digitalEdition(){
 return `<aside class="issueBox">
  <div class="issueCopy"><span>Digital edition</span><h2>March 2027 <small>Preview</small></h2>
   <div class="issueLinks"><button data-act="reader">${icon('book')} Read issue</button><a href="march-2027.pdf" download aria-label="Download magazine PDF" title="Download PDF">${icon('download')} PDF</a></div>
  </div>
  <div class="coverShelf"><button data-act="reader" aria-label="Open March 2027 magazine preview"><img src="assets/pages/1.webp" alt="Energy Connect Zambia · The last 4.5 kilometres"></button></div>
 </aside>`;
}
// Keep editorial picks, the lead carousel and the first set of headlines distinct.
function frontSelection(){
 const pool=sorted.filter(s=>!slides.includes(s.page));
 const latest=pool.slice(0,3);
 const picks=[21,28,40,12,14,35,31,24,33].map(story).filter(s=>pool.includes(s)&&!latest.includes(s)).slice(0,3);
 const focus=pool.filter(s=>!latest.includes(s)&&!picks.includes(s)).slice(0,4);
 const more=pool.filter(s=>!latest.includes(s)&&!picks.includes(s)&&!focus.includes(s));
 return {latest,picks,focus,more};
}
let currentShelf='latest';
function shelfContent(list){
 return list.map(s=>`<article class="dispatch" data-topic="${s.cat}">
  <a href="${url(s)}" class="dispatchImage" tabindex="-1" aria-hidden="true">${picture(s)}</a>
  <div><a class="dispatchCat" href="/${s.cat.toLowerCase()}">${s.cat}</a>
  <h3><a href="${url(s)}">${s.title}</a></h3>
  <div class="dispatchMeta">${s.web?dateZM(s.when):'Magazine'}<i></i>${s.mins} min read</div></div>
 </article>`).join('');
}
function switchShelf(el){
 currentShelf=el.dataset.list;
 all('[data-act=shelf]').forEach(b=>b.setAttribute('aria-pressed',b===el));
 $('#dispatches').classList.add('switching');
 $('#dispatches').innerHTML=shelfContent(frontSelection()[currentShelf]);
}
function paperFront(){
 const selection=frontSelection();
 const {focus,picks,more}=selection;
 return `<div class="wrap tradeBody">
 <div class="tradeTop frontRow">
  <section class="hero" aria-label="Featured stories" aria-roledescription="carousel" aria-live="off">${slidesContent()}</section>
  <section class="latestPanel" aria-label="News and magazine">
   <div class="shelfTabs"><button data-act="shelf" data-list="latest" aria-pressed="${currentShelf==='latest'}" aria-controls="dispatches"><svg class="newsMark" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 19V9h4v10zm8 0V3h4v16zm8 0V6h4v13z" fill="currentColor"/></svg>Latest stories</button><button data-act="shelf" data-list="picks" aria-pressed="${currentShelf==='picks'}" aria-controls="dispatches">Editor’s picks</button></div>
   <div id="dispatches" aria-live="polite">${shelfContent(selection[currentShelf])}</div>
   <a class="allNews" href="/news">View all news</a>
  </section>
 </div>
 ${powerStrip()}
 <div class="tradeTop second">
 <section class="newsStream"><div class="band"><h2>In focus</h2><a href="/news">All stories</a></div>${focus.slice(0,2).map(feedItem).join('')}${spot('inline')}${focus.slice(2).map(feedItem).join('')}</section>
 <aside class="tradeAside">${digitalEdition()}${spot("tower")}${spot("sidebar")}</aside>
 </div>
 ${spot("leader")}
 <section class="briefStrip">${newsletter}
 <div class="briefRail"><a href="#briefing" class="briefLink"><small>${icon('calendar')} Daily Briefing</small><b>Catch up on Zambia’s power news</b><span>${lastScan()||'The latest from the newsroom'}</span></a></div>
 </section>
 ${spot("features")}
 <section class="highlights"><div class="band"><h2>Features</h2><button data-act="reader">Browse magazine</button></div><div class="highGrid">${picks.map(s=>paperBlock(s)).join('')}</div></section>
 ${spot("projects")}
 <section class="beatSection"><div class="band"><h2>Industry news</h2><div class="tabs">${categories.map((c,i)=>`<button data-act="beat" data-cat="${c}" aria-pressed="${i===0}">${c}</button>`).join('')}</div></div><div class="industryGrid"><div id="beatFeed">${beatView(categories[0])}</div>${spot("industry")}</div></section>
 <section class="dataBlock" aria-live="polite" aria-label="Power data">${graph(0)}</section>
 ${spot("power")}
 <div class="band"><h2>More to explore</h2><a href="/news">All stories</a></div><div class="exploreGrid"><div class="shortlist">${more.slice(0,6).map(paperMini).join('')}</div>${spot("explore")}</div>
 </div>`;
}
function leadSlide(){
 const s=story(slides[slide]);
 const desc=({5:'What a short power line to Kafue Town reveals about selling electricity to the grid.',14:'Why a transmission line from Pensulo to Mpika matters for power trade between Zambia and Tanzania.',26:'Anzana has chosen a bank to arrange debt for a northern Zambian hydropower project. What comes next?',35:'A solar panel can save a shopkeeper money two ways. Its value depends on what runs downstairs when the sun is out.'})[s.page]||s.deck;
 return `<a href="${url(s)}" class="leadPicture" aria-label="Read ${s.title}"><img src="${imageLink(s.img)}" style="--pos:${s.x}%" alt="" fetchpriority="high" data-art="${s.img}"></a>
 <div class="leadInfo"><div class="leadLine"><a class="topicMark" href="/${s.cat.toLowerCase()}">${s.cat}</a><span>${s.web?dateZM(s.when):'Magazine'}<i></i>${icon('time')} ${s.mins} min read</span></div>
 <h1 class="${s.title.length>61?'longLead':''}"><a href="${url(s)}">${s.title}</a></h1><p>${desc}</p></div>
 <div class="pageControls">
 <span class="slideNumber" aria-hidden="true">${String(slide+1).padStart(2,"0")}<span> / ${String(slides.length).padStart(2,"0")}</span></span><div class="dots">${slides.map((n,i)=>`<button data-act="slide" data-i="${i}" class="${slide===i?'current':''}" aria-label="Show ${story(n).title}" aria-pressed="${i===slide}"></button>`).join('')}</div>
 <button class="toggleMotion" aria-label="${motion?'Pause':'Play'} page motion">${transport()}</button>
 <div class="directions">${btn('backSlide','Previous feature','prev')}${btn('nextSlide','Next feature','next')}</div>
 </div>${saveBtn(s)}`;
}
function paperBlock(s,wide=false){
 return `<article class="newsBlock"><a href="${url(s)}" class="pressImg" aria-label="Read ${s.title}">${picture(s)}</a><div><a class="kicker" href="/${s.cat.toLowerCase()}">${s.web?s.cat:s.sec.split('/')[0]}</a><h3><a href="${url(s)}">${s.title}</a></h3>${wide?`<p>${s.deck}</p>`:''}<div class="minutes">${s.mins} min read</div></div></article>`;
}
function paperMini(s){
 return `<a href="${url(s)}" class="paperMini"><div><span class="kicker">${s.cat}</span><h3>${s.title}</h3><span class="minutes">${s.mins} min read</span></div>${picture(s)}</a>`;
}
function beatView(cat){
 const arr=sorted.filter(s=>s.cat===cat);
 return `<div class="beatGrid">${paperBlock(arr[0],true)}<div>${arr.slice(1,4).map(paperMini).join('')}<a class="lineLink" href="/${cat.toLowerCase()}">More in ${cat}</a></div></div>`;
}
function briefing(which){
 const news=sorted.filter(s=>s.web),groups=[...new Set(news.map(s=>dateZM(s.when)))];
 const index=groups.findIndex(d=>news.find(s=>dateZM(s.when)===d).slug===which);
 const day=groups[Math.max(index,0)],posts=news.filter(s=>dateZM(s.when)===day);
 return `<div class="wrap daily"><div class="briefingHead"><span class="kicker">Energy Connect Zambia</span><h1>Daily Briefing</h1>
 <p>${lastScan()||'Developments in electricity, power infrastructure and investment.'}</p></div>
 ${!posts.length?'<p class="empty">The first briefing is being prepared. <a href="/news" class="underline">Explore the magazine</a></p>':`<div class="briefGrid"><div>
 <div class="paperHead"><h2>${day}</h2>${groups.length>1?`<label>Edition <select aria-label="Briefing edition" id="daySelect">${groups.map(d=>`<option value="${news.find(s=>dateZM(s.when)===d).slug}" ${d===day?'selected':''}>${d}</option>`).join('')}</select></label>`:''}</div>
 ${posts.map(s=>`<article class="briefItem"><a href="/${s.cat.toLowerCase()}" class="kicker">${s.cat}</a><h2><a href="${url(s)}">${s.title}</a></h2><p>${s.deck}</p><div class="leadMeta"><a href="${url(s)}" class="lineLink">Read full story</a>${saveBtn(s)}</div></article>`).join('')}</div><aside>${newsletter}${recent([10,19,21],'Analysis')}</aside></div>`}
 </div>`;
}
function makePaper(){
 const subscribe=$('#subscribe');
 subscribe.innerHTML=`<div class="split"><span class="kicker">Energy Connect Zambia</span>${btn('close','Close subscription')}</div><h2>Subscribe to the newsletter</h2><p>Sign up for quarterly editions and updates on Zambia’s power sector.</p>${signup}`;
 let size=Number(localStorageSafe('ecz.type')??1);
 function localStorageSafe(k){try{return localStorage.getItem(k)}catch{return null}}
 function scale(){document.body.style.setProperty('--readsize',[1,1.17,1.34,1.5][size]+'rem');const out=$('.fontLevel');if(out)out.textContent=['Small','Regular','Large','Extra large'][size]}
 function progress(){
  const el=$('.article .copy'),bar=$('.readingProgress');
  if(!el){bar.style.width='0%';return}
  const pos=el.getBoundingClientRect();
  bar.style.width=Math.round(Math.min(1,Math.max(0,(innerHeight*.75-pos.top)/pos.height))*100)+'%';
 }
 function decorate(){
  if($('.article')&&!$('.fontSizer')){
   $('.byline .row').insertAdjacentHTML('beforeend',`<button class="pill fontSizer" data-act="size" aria-expanded="false" aria-label="Reading text size">Aa</button>`);
   $('.byline').insertAdjacentHTML('afterend','<div class="fontPanel" hidden><button data-act="smaller" aria-label="Decrease text size">A−</button><span class="fontLevel" aria-live="polite"></span><button data-act="larger" aria-label="Increase text size">A+</button></div>');
  }
  scale();progress();
 }
 document.addEventListener('change',e=>{if(e.target.id==='daySelect')location.hash='#briefing/'+e.target.value});
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(e.target.closest('#subscribe a'))subscribe.close();
  if(!el)return;
  switch(el.dataset.act){
   case 'subscribe':subscribe.showModal();subscribe.querySelector('input')?.focus();break;
   case 'size':$('.fontPanel').hidden=!$('.fontPanel').hidden;el.setAttribute('aria-expanded',!$('.fontPanel').hidden);break;
   case 'smaller':case 'larger':size=Math.min(3,Math.max(0,size+(el.dataset.act==='smaller'?-1:1)));scale();progress();try{localStorage.setItem('ecz.type',size)}catch{}break;
   case 'beat':all('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#beatFeed').innerHTML=beatView(el.dataset.cat);break;
  }
 });
 window.addEventListener('scroll',progress,{passive:true});
 window.addEventListener('resize',progress);
 window.addEventListener('hashchange',()=>{subscribe.close();decorate()});
 decorate();
}
