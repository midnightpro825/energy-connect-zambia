import {env} from 'cloudflare:workers';
import {isEditor,ownRequest,reply} from '../../news';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 if(!ownRequest(req)||!await isEditor())return reply({error:'Editor access required.'},403);
 if(req.headers.get('content-type')!=='image/webp'||Number(req.headers.get('content-length'))>4000000)return reply({error:'Choose a smaller image.'},400);
 const content=await req.arrayBuffer(),decode=new TextDecoder();
 if(content.byteLength>4000000||decode.decode(content.slice(0,4))!=='RIFF'||decode.decode(content.slice(8,12))!=='WEBP')return reply({error:'Choose a valid image.'},400);
 const id='photo-'+crypto.randomUUID();
 await env.BUCKET!.put(id,content);
 return reply({id});
}
export async function GET(req:Request){
 const id=new URL(req.url).searchParams.get('id')||'';
 if(!/^photo-[0-9a-f-]{36}$/.test(id))return new Response(null,{status:404});
 if(!await isEditor()){
  const visible=await env.DB!.prepare("SELECT id FROM news WHERE published IS NOT NULL AND json_extract(story,'$.img')=? LIMIT 1").bind(id).first();
  if(!visible){
   const now=Date.now();
   const active=await env.DB!.prepare("SELECT id FROM campaigns WHERE state='running' AND starts<=? AND ends>? AND json_extract(creative,'$.img')=? LIMIT 1").bind(now,now,id).first();
   if(!active)return new Response(null,{status:404});
  }
 }
 const photo=await env.BUCKET!.get(id);
 return photo?new Response(photo.body,{headers:{'Content-Type':'image/webp','Cache-Control':'private,max-age=300','X-Content-Type-Options':'nosniff'}}):new Response(null,{status:404});
}
