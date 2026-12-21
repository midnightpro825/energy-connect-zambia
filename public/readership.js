'use strict';
function sharing(s){
 const canonical=new URL(url(s),location.origin).href;
 const providers=[['WhatsApp','https://wa.me/?text='],['Facebook','https://www.facebook.com/sharer/sharer.php?u='],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url=']];
 return `<nav class="shareStory" aria-label="Share article"><span>Share</span>${providers.map(([name,prefix])=>`<a href="${prefix+encodeURIComponent(canonical+'?utm_source='+name.toLowerCase()+'&utm_medium=social')}" rel="noopener noreferrer" target="_blank">${name}</a>`).join('')}</nav>`;
}
function incoming(){
 const tag=new URL(location.href).searchParams.get('utm_source')?.toLowerCase();
 const names={whatsapp:'WhatsApp',facebook:'Facebook',linkedin:'LinkedIn'};
 if(tag&&Object.hasOwn(names,tag))return names[tag];
 if(!document.referrer)return 'Direct / unknown';
 const host=new URL(document.referrer).hostname;
 if(host===location.hostname)return 'Internal';
 if(/(^|\.)google\.[a-z.]+$/.test(host))return 'Google';
 if(/(^|\.)bing\.com$/.test(host))return 'Bing';
 if(/(^|\.)(facebook\.com|fb\.com)$/.test(host))return 'Facebook';
 if(/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host))return 'LinkedIn';
 if(/(^|\.)whatsapp\.com$/.test(host))return 'WhatsApp';
 if(/(^|\.)(chatgpt\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com)$/.test(host))return 'AI search';
 return 'Other referral';
}
let currentSection='',lastPage='',readChannel='';
function tally(action){
 if(!currentSection||server.owner||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const device=innerWidth<731?'Small':innerWidth<1001?'Medium':'Large';
 fetch('/api/readership',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',headers:{'X-Energy-Connect':'magazine','Content-Type':'application/json'},body:JSON.stringify({action,section:currentSection,device,channel:readChannel})}).catch(()=>{});
}
function recordPage(route){
 const path=location.pathname+location.search+location.hash;
 if(lastPage===path)return;
 readChannel=lastPage?'Internal':incoming();lastPage=path;
 currentSection=['newsroom','campaigns'].includes(route)?'':['home','news','electricity','infrastructure','investment','story','briefing','data','advertise'].includes(route)?route[0].toUpperCase()+route.slice(1):'Other';
 if(document.visibilityState==='visible')tally('View');
 else {
  const log=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',log);if(path===lastPage)tally('View')}};
  document.addEventListener('visibilitychange',log);
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a)return;
 if(a.closest('.shareStory'))tally('Share click');
 else if((currentSection==='Advertise'||a.closest('#sampleDetails'))&&/^(mailto:|tel:|https:\/\/wa\.me\/)/.test(a.href))tally('Advert contact click');
});
async function readReport(month){
 const report=$('#readReport');
 if(!report)return;
 report.innerHTML='<p>Loading readership…</p>';
 try{
  const data=await api('readership?month='+month);
  const views=data.rows.filter(row=>row.action==='View');
  const sum=rows=>rows.reduce((n,row)=>n+row.total,0);
  const breakdown=(key,title)=>{
   const values=new Map();
   for(const r of views)values.set(r[key],(values.get(r[key])||0)+r.total);
   return `<div><strong>${title}</strong>${[...values].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>`<span>${escapeHTML(k)} · ${integerCount(v)}</span>`).join('')}</div>`;
  };
  report.innerHTML=`<div class="managerBar"><label>Report month <input id="readMonth" type="month" value="${data.month}"></label><button class="btn line" id="exportReads">Export readership CSV</button></div>
  <p><b>${integerCount(sum(views))} page views</b> · ${sum(data.rows.filter(r=>r.action==='Share click'))} share clicks · ${sum(data.rows.filter(r=>r.action==='Advert contact click'))} advertising contact clicks</p>
  ${views.length?`<div class="adGuide">${breakdown('channel','Referral channel')}${breakdown('section','Page type')}${breakdown('device','Screen size')}${breakdown('country','Top countries')}</div>`:'<p>No reader views recorded for this month.</p>'}
  <p>Totals use Lusaka time. Repeat views count. Staff visits are excluded. Clicks indicate interest and do not confirm a completed share or sale. Referral and country information may be unavailable.</p>`;
  $('#readMonth').onchange=e=>{if(e.target.value)readReport(e.target.value)};
  $('#exportReads').onclick=()=>csvDownload([['Date','Action','Section','Channel','Screen size','Country','Total'],...data.rows.map(r=>[r.day,r.action,r.section,r.channel,r.device,r.country,r.total])],'readership');
 }catch{report.innerHTML='<p role="alert">Unable to load readership. Close and reopen this report to retry.</p>'}
}
