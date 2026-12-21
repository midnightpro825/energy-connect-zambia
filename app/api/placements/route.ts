import {db,isEditor,ownRequest,reply} from '../../news';
import {z} from 'zod';
export const dynamic='force-dynamic';
const active="state='running' AND starts<=? AND ends>?";
const enc=new TextEncoder();
async function signature(key:string, value:string){
 const secret=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const data=await crypto.subtle.sign('HMAC',secret,enc.encode(value));
 return Array.from(new Uint8Array(data),x=>x.toString(16).padStart(2,'0')).join('');
}
// One short-lived receipt per serving. Only active public artwork and destination fields leave the server.
export async function GET(){
 const now=Date.now();
 const {results}=await db().prepare('SELECT id,placement,creative,ends,modified,signing_key FROM campaigns WHERE '+active+' ORDER BY id').bind(now,now).all<{id:number;placement:string;creative:string;ends:number;modified:number;signing_key:string}>();
 const staff=results.length>0&&!import.meta.env.DEV&&await isEditor();
 const items=await Promise.all(results.map(async r=>{
  const nonce=crypto.randomUUID(),until=Math.min(now+180000,r.ends);
  const proof=await signature(r.signing_key,[r.id,nonce,until].join('|'));
  return {id:r.id,placement:r.placement,...JSON.parse(r.creative),version:r.modified,ends:r.ends,receipt:staff?null:{id:r.id,nonce,until,proof}};
 }));
 return reply({now,items});
}
const event=z.object({id:z.number().positive().int(),nonce:z.string().uuid(),until:z.number().int(),proof:z.string().length(64),kind:z.enum(['view','click'])});
export async function POST(req:Request){
 if(!ownRequest(req))return reply({},403);
 const input=event.safeParse(await req.json().catch(()=>null));
 if(!input.success)return reply({},400);
 const {id,nonce,until,proof,kind}=input.data,now=Date.now();
 if(until<now||until>now+180001)return reply({},410);
 const c=await db().prepare('SELECT placement,signing_key,modified FROM campaigns WHERE id=? AND '+active).bind(id,now,now).first<{placement:string;signing_key:string;modified:number}>();
 if(!c||proof!==await signature(c.signing_key,[id,nonce,until].join('|')))return reply({},403);
 const day=new Date(now+7200000).toISOString().slice(0,10);
 // Replays of either event are idempotent. A quick click need not count as a view.
 await db().prepare(`INSERT INTO ad_events(token,campaign,placement,day,viewed,clicked)
 VALUES(?,?,?,?,?,?) ON CONFLICT(token) DO UPDATE SET viewed=MAX(viewed,excluded.viewed),clicked=MAX(clicked,excluded.clicked)`)
 .bind(nonce,id,c.placement,day,kind==='view'?1:0,kind==='click'?1:0).run();
 return reply({ok:true});
}
