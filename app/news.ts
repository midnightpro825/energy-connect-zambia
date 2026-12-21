import {pathFor} from './discovery';
import {getChatGPTUser} from './chatgpt-auth';
import {env} from 'cloudflare:workers';
import {z} from 'zod';

export const db=()=>env.DB!;
export function reply(body:unknown,status=200){
 return Response.json(body,{status,headers:{'Cache-Control':'no-store, private'}});
}
export function ownRequest(req:Request){
 return req.headers.get('X-Energy-Connect')==='magazine' && (!req.headers.has('sec-fetch-site')||req.headers.get('sec-fetch-site')==='same-origin');
}
export async function isEditor(){
 if(import.meta.env.DEV)return true;
 const user=await getChatGPTUser();
 if(!user)return false;
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(user.email.trim().toLowerCase()));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')==='REPLACE_WITH_APPROVED_EDITOR_EMAIL_SHA256';
}
export const item=z.object({
 title:z.string().trim().min(1).max(150),
 deck:z.string().trim().max(360),
 body:z.string().trim().max(45000),
 cat:z.enum(['Investment','Electricity','Infrastructure']),
 img:z.string().regex(/^(engineers|solar|solarline|battery|fish|meeting|mine|grid|dam|roof|photo-[0-9a-f-]{36})$/),
 source:z.union([z.literal(''),z.string().trim().max(1000).url().regex(/^https:\/\//i)]),
 credit:z.string().trim().max(100),
 featured:z.boolean()
});
export const operation=z.object({action:z.enum(['draft','publish','withdraw']),id:z.number().int().positive().optional(),modified:z.number().int().optional(),story:item.optional()});
type Row={id:number;story:string;draft:string|null;published:number|null;modified:number};
export async function edition(edit=false){
 const owner=await isEditor();
 const lastCheck=await db().prepare("SELECT * FROM daily_runs ORDER BY checked DESC LIMIT 1").first();
 const full=edit&&owner;
 const {results}=await db().prepare(full?'SELECT * FROM news ORDER BY modified DESC':'SELECT id,story,published,modified FROM news WHERE published IS NOT NULL ORDER BY published DESC').all<Row>();
 const posts=results.filter(row=>row.published).sort((a,b)=>b.published!-a.published!).map(row=>{const p=JSON.parse(row.story);return {...p,id:row.id,when:row.published,path:pathFor(row.id,p.title)}});
 if(!full)return {lastCheck,owner,posts};
 const entries=results.map(row=>({id:row.id,modified:row.modified,published:row.published,changes:!!row.draft,story:JSON.parse(row.draft||row.story)}));
 const subscribers=(await db().prepare('SELECT email,created FROM subscriptions ORDER BY created DESC').all()).results;
 return {lastCheck,owner,posts,entries,subscribers};
}
