'use strict';
// Illustrative creative only. These examples never receive delivery receipts.
const sampleNames={
 features:['Suntaara','Water your crops with sunshine.','Explore pumps','Solar irrigation systems','A solar pump supplier could help farmers choose a pump based on borehole depth, farm size and daily water requirements.'],
 projects:['Minephase','Power for every shift.','Meet the team','Electrical maintenance for mines','A contractor could showcase its maintenance team and invite mines to request a substation inspection.'],
 industry:['Viaflux','Charge where you park.','See chargers','Workplace EV charging','A supplier could show businesses how to add electric vehicle chargers to staff and customer parking bays.'],
 power:['Aeolyn','Measure the wind before you build.','Explore surveys','Wind resource assessment','A wind measurement firm could offer site surveys and data collection for project developers.'],
 explore:['Relayora','Protect your plant.','View equipment','Switchgear & protection relays','An equipment distributor could offer technical data sheets and invite engineers to request a quote.'],
 top:['Solmaka','Turn your roof into a power plant.','See solar options','Commercial rooftop solar','Rooftop solar for warehouses, shops and offices. A campaign like this could link to an installer’s quotation form.'],
 leader:['Kilovia','Keep production running.','Explore storage','Battery storage for mines and industry','An industrial battery campaign could lead to a plant assessment or a technical brochure for mine operators.'],
 sidebar:['LumoNest','The sun sets. Your lights stay on.','Find your system','Home solar & backup','A household backup campaign could let readers size a battery for their lights, refrigerator and other essentials.'],
 tower:['Spanforge','From substation to site.','View projects','Transmission engineering','A contractor could feature completed transmission lines, substation upgrades and engineering capabilities here.'],
 inline:['Crestara Capital','Financing the next megawatt.','Discuss a project','Energy project finance','A project finance advert could connect developers with a specialist to discuss generation, storage or transmission projects.'],
 bottom:['Korucore','Copper at the heart of the grid.','View cable range','Power cables','A cable manufacturer could link to specifications for industrial, distribution and utility cables, with a quotation request.'],
 mobile:['Voltidi','Track your power use.','Try the app','Smart metering','A mobile campaign could open a metering app that shows daily electricity use and sends consumption alerts.']
};
const sampleMarks={
 features:'<circle fill="currentColor" cx="24" cy="10" r="9"/><path d="M4 17q22 0 22 24Q4 40 4 17ZM29 39q-2-16 12-20 0 16-12 20Z" fill="currentColor"/>',
 projects:'<path d="M1 36 13 8h8L9 36zm12 0L25 8h8L21 36zm12 0L37 8h6L32 36Z" fill="currentColor"/>',
 industry:'<path d="M5 3v18c0 23 33 23 33 0V4M14 3v19q6 13 13 0V4" fill="none" stroke="currentColor" stroke-width="5"/>',
 power:'<path d="M1 15h23c11 0 9-17-1-10M3 23h33c7 0 8-9 2-10M8 31h16c9 0 9 13-1 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
 explore:'<path d="M3 6h38v30H3zM10 14h10M10 22h10M29 14h5v14h-5z" fill="none" stroke="currentColor" stroke-width="4"/>',
 top:'<circle cx="22" cy="22" r="11" fill="currentColor"/><path d="M22 0v8m0 28v8M0 22h8m28 0h8M6 6l6 6m20 20 6 6M6 38l6-6m20-20 6-6" stroke="currentColor" stroke-width="5"/>',
 leader:'<path d="M3 3h10v38H3zm15 16L31 3h12L27 22l16 19H30L15 22z" fill="currentColor"/><path d="M28 21h8l5-6h-8z" fill="white"/>',
 sidebar:'<path d="M3 22 22 5l19 17v17H3z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="22" cy="26" r="7" fill="currentColor"/>',
 tower:'<path d="M0 39 17 4h10l17 35H33L22 16 11 39z" fill="currentColor"/><path d="M16 39 22 26l6 13z" fill="currentColor"/>',
 inline:'<g stroke="currentColor" stroke-width="2.6" fill="none"><path d="M39 34A20 20 0 1 1 39 10M35 30A14 14 0 1 1 35 14M30 26A9 9 0 1 1 30 18"/><path d="M22 22h21"/></g>',
 bottom:'<g stroke="currentColor" stroke-width="4" fill="none"><path d="M22 3 40 13v18L22 41 4 31V13z"/><path d="m22 12 10 6v9l-10 6-10-6v-9z"/></g><circle cx="22" cy="22" r="3" fill="currentColor"/>',
 mobile:'<path fill="currentColor" d="M5 4h12l5 18L32 4h11L21 42H13z"/>'
};
function sampleCreative(key){
 const [brand,title,cta,line]=sampleNames[key];
 const mark=`<svg viewBox="0 0 44 44" aria-hidden="true">${sampleMarks[key]}</svg>`;
 const art={features:'irrigation.svg',projects:'mine.webp',industry:'ev-charge.svg',power:'wind-survey.svg',explore:'relay.svg',top:'pv-array.svg',leader:'battery.webp',sidebar:'roof.webp',tower:'grid.webp',inline:'dam.webp',bottom:'copper-core.svg',mobile:'meter.svg'}[key];
 return `<a class="creative demo demo-${key}" href="#ad-samples" data-example="${key}" aria-haspopup="dialog" aria-label="Sample advert · ${brand} · ${title} ${cta}">
 <img alt="" class="demoPic" src="assets/${art}">
 <span class="demoLogo">${mark}<b>${brand}</b></span>
 <span class="demoCopy"><strong>${title}</strong><span>${line}</span></span>
 <span class="demoAction">${cta}</span></a>`;
}
function samplesPage(){

 function piece(key){
  const [name,desc,size]=placements[key];
  return `<section class="piece piece-${key}"><div class="pieceHead"><h2>${name}</h2><small>${size} px</small></div>
  <div class="spot spot-${key}">${sampleCreative(key)}</div>
  <div class="pieceFoot"><span>${desc}</span><a data-see="${key}" href="#home/${key}">View on homepage</a></div></section>`;
 }
 return `<div class="wrap sampleGallery">
 <div class="sampleHeading"><div><a href="#advertise" class="kicker">Advertise with us</a>
 <h1>Sample adverts</h1><p>12 homepage placements with fictional brands. Select an advert to see how the space works.</p></div>
 <a class="btn" href="/media-kit.pdf?v=2027-4" target="_blank" rel="noopener" aria-label="View 2027 media kit (PDF, opens in a new tab)">View 2027 media kit (PDF)</a></div>
 <div class="showcase">${piece('top')}${piece('mobile')}${piece('leader')}${piece('tower')}${piece('sidebar')}${piece('inline')}${piece('features')}${piece('projects')}${piece('industry')}${piece('explore')}${piece('power')}${piece('bottom')}</div></div>`;
}
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-example],[data-see]');
 if(!link||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
 if(link.dataset.see)return;
 e.preventDefault();
 const key=link.dataset.example,[name,description,dims]=placements[key],d=document.querySelector('#sampleDetails');
 const sample=sampleNames[link.dataset.brand]||sampleNames[key];
 const subject=encodeURIComponent('Energy Connect Zambia – '+name+' enquiry');
 d.innerHTML=`<div class="split"><b class="kicker">Sample advert</b>${btn('close','Close sample')}</div>
 <h2 id="sampleHeading">${name}</h2><p>${description} · Suggested artwork ${dims} px</p>
 <p><strong>${sample[0]}</strong> is a fictional brand. ${sample[4]}</p>
 <div class="row"><a href="mailto:${mail}?subject=${subject}" class="btn">Enquire about this space</a>
 ${location.hash==='#ad-samples'?'<a class="btn line" href="#advertise">Advertising rates</a>':'<a class="btn line" href="#ad-samples">View all 12 samples</a>'}</div>`;
 d.showModal();
});
addEventListener('hashchange',()=>document.getElementById('sampleDetails').close());

