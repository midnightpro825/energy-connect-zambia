import {chatGPTSignInPath} from './chatgpt-auth';
import fs from 'fs';
import path from 'path';
const shell = fs.readFileSync(path.join(process.cwd(), 'app', 'magazine.html'), 'utf-8');
import print from './print.json';
import {edition} from './news';
import {base,fullStory,listing,metadata,sections,stories,feed,picture} from './discovery';
import { privacyContent, termsContent, disclaimerContent } from './legal';

const missing=()=>new Response('<!doctype html><html lang="en"><title>Story unavailable | Energy Connect Zambia</title><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/style.css"><main class="wrap info"><h1>Story unavailable</h1><p>This page could not be found. The article may have been withdrawn.</p><a class="btn" href="/news">Read latest news</a></main></html>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
export async function publish(request:Request){
 const url=new URL(request.url),path=url.pathname.replace(/\/$/,'')||'/';
 const state=await edition(),all=stories(state.posts);
 if(['/sitemap.xml','/news-sitemap.xml','/feed.xml'].includes(path)){
  return new Response(feed(path,all),{headers:{'Content-Type':(path==='/feed.xml'?'application/rss+xml':'application/xml')+'; charset=utf-8','Cache-Control':'public,max-age=120'}});
 }
 const article=path.startsWith('/news/');
 const id=path.match(/^\/news\/([0-9]+)(?:-|$)/)?.[1];
 const story=article?all.find(s=>s.path===path||(id&&s.date&&s.path.startsWith('/news/'+id+'-'))):undefined;
 if(!story&&!Object.hasOwn(sections,path))return missing();
 if(story&&story.path!==path)return new Response(null,{status:301,headers:{Location:story.path}});
 const [headline,desc]=story?[story.title,story.deck]:sections[path];
 const section=path.slice(1);
 const group=['','news'].includes(section)?all:all.filter(s=>s.cat.toLowerCase()===section);
 const page=section&&section!=='about'&&!story?Number(url.searchParams.get('page')||1):1;
 if(!Number.isSafeInteger(page)||page<1||(page>1&&page>Math.ceil(group.length/10)))return missing();
 const canonical=page>1?path+'?page='+page:path;
 const title=headline+(page>1?' · Page '+page:'');
 const next=!section?'/news':page*10<group.length?path+'?page='+(page+1):'';
 const start=(page-1)*10;
 const lead=story?.img||(!section?state.posts.find((p:{featured?:boolean})=>p.featured)?.img||'engineers':group[start]?.img||'solarline');
 const pieces:Record<string,string>={
  __MANAGER_LOGIN__:'/editor-login',
  __META__:metadata(canonical,title,desc,story,lead)+'\n<link rel="preload" href="'+picture(lead)+'" as="image">',
  __CONTENT__:story?fullStory(story):listing(title,desc,group.slice(start,start+10),next),
  __SITE_STATE__:JSON.stringify({...state,...print,section:story?'story':section,page,storyPath:story?.path}).replaceAll('<','\\u003c')
 };
 // Legal pages (privacy, terms, disclaimer)
const legalMap: Record<string, string> = { '/privacy': privacyContent, '/terms': termsContent, '/disclaimer': disclaimerContent };
if (legalMap[path]) {
  const [t, d] = sections[path];
  const legalHtml = '<section class="wrap info"><h1>' + t + '</h1><p class="lead">' + d + '</p><div class="copy legal">' + legalMap[path] + '</div></section>';
  pieces['__META__'] = metadata(path, t, d);
  pieces['__CONTENT__'] = legalHtml;
}
const html=shell.replace(/__(?:MANAGER_LOGIN|META|CONTENT|SITE_STATE)__/g,k=>pieces[k]);
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
}
export function robots(){
 return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nAllow: /api/photo\nDisallow: /signin-with-chatgpt\nDisallow: /callback\nSitemap: '+base+'/sitemap.xml\nSitemap: '+base+'/news-sitemap.xml\n',{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public,max-age=300'}});
}
