import print from './print.json';

export const brand='Energy Connect Zambia Magazine';
export const base='https://energy-connect-zambia.partedflare1.chatgpt.site';
export const escape=(s:unknown)=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
export const iso=(t:number)=>new Date(t).toISOString();
export const pathFor=(id:number,title:string)=>'/news/'+id+'-'+(title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,88).replace(/^-+|-+$/g,'')||'story');
export const sections:Record<string,[string,string]>={
 '/':[brand,'Read the latest news and analysis on electricity, power infrastructure and investment in Zambia and Southern Africa.'],
 '/news':['Latest news','Follow power generation, transmission projects, regulation and investment news from Zambia.'],
 '/electricity':['Electricity','News and features on Zambia’s electricity supply, renewables, energy storage and industrial power demand.'],
 '/infrastructure':['Power infrastructure','Follow Zambia’s transmission lines, substations and regional grid connections.'],
 '/investment':['Power investment','Read about investors, lending, project costs and financing for power projects in Zambia.'],
 '/about':['About us','Energy Connect Zambia covers the people who build, buy and finance electricity in Zambia and Southern Africa.'],
 '/privacy':['Privacy Policy','How Hillview Investment Ltd collects, uses and protects your personal information.'],
 '/terms':['Terms and Conditions','Terms governing use of Energy Connect Zambia Magazine, website, digital edition and advertising services.'],
 '/disclaimer':['Disclaimer','Important information about the content published by Energy Connect Zambia Magazine.']
};
export type Post={id:number;when:number;title:string;deck:string;body:string;cat:string;img:string;daily?:boolean;source?:string;also?:string;publisher?:string;credit?:string;featured?:boolean};
type Story={path:string;title:string;deck:string;cat:string;img:string;body:string[];date?:number;daily?:boolean;credit?:string;links:string[][]};
export function stories(posts:Post[]):Story[]{
 const refs:Record<string,string[]>=print.references;
 const priority=[10,26,14,19];
 const order=(page:number)=>priority.includes(page)?priority.indexOf(page):priority.length+page;
 const features=[...print.printStories].sort((a,b)=>order(a.page)-order(b.page)).map(p=>({path:'/news/'+p.slug,title:p.title,deck:p.deck,cat:p.cat,img:p.img,body:[...p.L,...p.R,...(p.note?[p.note]:[])],links:p.links.map(k=>[refs[k][0]+' · '+refs[k][1],refs[k][2]])}));
 return [...posts.map(p=>({path:pathFor(p.id,p.title),title:p.title,deck:p.deck,cat:p.cat,img:p.img,body:p.body.split(/\n+/).filter(Boolean),date:p.when,daily:p.daily,credit:p.credit,
 links:[[p.publisher||p.source||'',p.source||''],['Further reporting',p.also||'']].filter(pair=>/^https:\/\//i.test(pair[1]))})),...features];
}
export const picture=(img:string)=>img.startsWith('photo-')?'/api/photo?id='+img:'/assets/'+img+'.webp';
const card=(img:string)=>base+(img.startsWith('photo-')?picture(img):'/cards/'+img+'.jpg');
const publisher={'@type':'NewsMediaOrganization','@id':base+'/#publisher',name:brand,url:base+'/',logo:{'@type':'ImageObject',url:base+'/assets/energy-connect-zambia.webp'},email:'labrakainvestments@gmail.com',telephone:'+260962683271'};
const meta=(k:string,v:string)=>'<meta '+(k.startsWith('og:')||k.startsWith('article:')?'property':'name')+'="'+k+'" content="'+escape(v)+'">';
export function metadata(path:string,title:string,description:string,s?:Story,lead='solarline'){
 const url=base+path;
 const img=s?.img||lead,image=card(img);
 const label=title===brand?brand:title+' | Energy Connect Zambia';
 const schema=s?{'@type':s.date?'NewsArticle':'Article',headline:title,articleSection:s.cat,author:{'@type':'Organization',name:brand,url:base+'/about'},mainEntityOfPage:url,image:[image,base+picture(img)],citation:s.links.map(l=>l[1]),...(s.date?{datePublished:iso(s.date)}:{})}:{'@type':path==='/'?'WebSite':path==='/about'?'AboutPage':'CollectionPage',name:label};
 return [
 '<title>'+escape(label)+'</title>',meta('description',description),
 '<link rel="canonical" href="'+escape(url)+'">','<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="Energy Connect Zambia news">',
 meta('robots','index,follow,max-image-preview:large'),meta('og:site_name',brand),meta('og:type',s?'article':'website'),meta('og:url',url),meta('og:title',title),meta('og:description',description),meta('og:image',image),meta('og:image:alt',s?.credit||title),
 ...(!img.startsWith('photo-')?[meta('og:image:width','1200'),meta('og:image:height','630'),meta('og:image:type','image/jpeg')]:[]),
 meta('twitter:card','summary_large_image'),meta('twitter:title',title),meta('twitter:description',description),meta('twitter:image',image),
 ...(s?[meta('article:section',s.cat),meta('author',brand)]:[]),...(s?.date?[meta('article:published_time',iso(s.date))]:[]),
 '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[publisher,{...schema,url,description,inLanguage:'en-ZM',publisher:{'@id':publisher['@id']}}]}).replaceAll('<','\\u003c')+'</script>'
 ].join('\n');
}
const time=(s:Story)=>s.date?'<time datetime="'+iso(s.date)+'">'+new Date(s.date).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka',dateStyle:'long'})+'</time>':'March 2027 magazine preview';
export function fullStory(s:Story){
 const source=s.links.map(([text,url])=>'<a href="'+escape(url)+'">'+escape(text)+'</a>').join(' ');
 return `<article class="article wrap"><div class="router"><a href="/${s.cat.toLowerCase()}">${escape(s.cat)}</a></div><h1>${escape(s.title)}</h1><p class="lead">${escape(s.deck)}</p>
 <div class="byline"><p>By <a href="/about">Energy Connect Zambia</a>${s.daily?' · Automated brief':''} · ${time(s)}</p></div>
 <figure><img class="banner" fetchpriority="high" src="${picture(s.img)}" alt="${escape(s.title)}"><figcaption>${s.img.startsWith('photo-')?escape(s.credit||'Photograph'):'AI illustration'}</figcaption></figure>
 <div class="copy">${s.body.map(p=>p.startsWith('#')?'<h2>'+escape(p.slice(1))+'</h2>':'<p>'+escape(p)+'</p>').join('')}
 ${source?'<aside class="sources"><h2>Sources</h2>'+source+'</aside>':''}<a href="/news">Latest news</a></div></article>`;
}
export function listing(title:string,desc:string,list:Story[],next:string){
 return `<section class="wrap info"><h1>${escape(title)}</h1><p class="lead">${escape(desc)}</p>${list.map(s=>`<article><h2><a href="${s.path}">${escape(s.title)}</a></h2><small>${time(s)}</small><p>${escape(s.deck)}</p></article>`).join('')}${next?'<a href="'+next+'">More stories</a>':''}</section>`;
}
export function feed(path:string,list:Story[],now=Date.now()){
 const live=list.filter(s=>s.date&&s.date<=now);
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n';
 if(path==='/feed.xml')return xml+`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${brand}</title><link>${base}/</link><description>${sections['/'][1]}</description><atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml"/><language>en-ZM</language>${live.slice(0,50).map(s=>`<item><title>${escape(s.title)}</title><link>${base+s.path}</link><guid>${base+s.path}</guid><pubDate>${new Date(s.date!).toUTCString()}</pubDate><category>${escape(s.cat)}</category><description>${escape(s.deck)}</description></item>`).join('')}</channel></rss>`;
 const news=path==='/news-sitemap.xml';
 const rows=news?live.filter(s=>s.date!>now-172800000).slice(0,1000).map(s=>`<url><loc>${base+s.path}</loc><news:news><news:publication><news:name>${brand}</news:name><news:language>en</news:language></news:publication><news:publication_date>${iso(s.date!)}</news:publication_date><news:title>${escape(s.title)}</news:title></news:news></url>`):[
 ...Object.keys(sections).map(k=>'<url><loc>'+base+k+'</loc></url>'),
 ...list.map(s=>'<url><loc>'+base+s.path+'</loc>'+(s.date?'<lastmod>'+iso(s.date)+'</lastmod>':'')+'</url>')];
 return xml+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">'+rows.join('\n')+'</urlset>';
}

