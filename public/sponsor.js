'use strict';

// Only the unbooked masthead shows these examples. Real campaigns always take priority.
function createSponsor(el,slot){
 const artwork={top:'pv-array.svg',inline:'dam.webp',mobile:'meter.svg'};
 const sequence=slot==='mobile'?['mobile','top','inline']:['top','inline','mobile'];
 const duration=5600;
 let active=0,elapsed=0,held=false;
 function frame(key,i){
  const [name,headline,cta,category]=sampleNames[key];
  return `<a class="sponsorFrame sf-${key}${i===0?' showing':''}" href="#ad-samples" data-example="${slot}" data-brand="${key}" aria-label="Sample advert · ${name} · ${headline} ${cta}" aria-haspopup="dialog" ${i?'inert':''}>
   <span class="sponsorArt" aria-hidden="true"><img src="assets/${artwork[key]}" alt="" decoding="async"></span>
   <span class="sponsorBrand"><svg viewBox="0 0 44 44" aria-hidden="true">${sampleMarks[key]}</svg><b>${name}</b></span>
   <span class="sponsorPitch"><strong>${headline}</strong><span>${category}</span></span>
   <span class="sponsorCta">${cta}</span>
  </a>`;
 }
 el.innerHTML=`<section class="sponsorShow" aria-label="Sample advertising" aria-roledescription="carousel">
  <div class="sponsorFrames" aria-live="off">${sequence.map(frame).join('')}</div>
  <span class="sponsorLabel">Sample advert</span>
  <div class="sponsorNav">${sequence.map((key,i)=>`<button type="button" aria-label="Show ${sampleNames[key][0]} sample advert" aria-pressed="${i===0}"></button>`).join('')}<button type="button" class="sponsorPause" aria-label="Pause sample adverts"></button></div>
 </section>`;
 const show=el.querySelector('.sponsorShow');
 const frames=Array.from(show.querySelectorAll('.sponsorFrame'));
 const dots=Array.from(show.querySelectorAll('[aria-pressed]'));
 const pause=show.querySelector('.sponsorPause');
 function select(next){
  elapsed=0;
  active=next%frames.length;
  frames.forEach((a,i)=>{
   a.classList.toggle('showing',i===active);
   a.inert=i!==active;
   dots[i].setAttribute('aria-pressed',String(i===active));
  });
 }
 function sync(){
  show.classList.toggle('held',held);
  pause.setAttribute('aria-label',held?'Resume sample adverts':'Pause sample adverts');
  pause.innerHTML=held?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>';
 }
 pause.onclick=()=>{held=!held;sync()};
 dots.forEach((dot,i)=>{dot.onclick=()=>select(i)});
 sync();
 return {advance(tick,delta,covered,header){
  if(!motion||held||covered||show.matches(':has(:focus-visible)')||
     (matchMedia('(hover:hover)').matches&&show.matches(':hover')))return;
  const bounds=show.getBoundingClientRect();
  if(bounds.bottom<Math.max(0,header.bottom)||bounds.top>innerHeight||!bounds.width)return;
  elapsed+=delta;
  if(elapsed>=duration)select(active+1);
 }};
}
