import {db,ownRequest,reply} from '../../news';
import {z} from 'zod';
export async function POST(req:Request){
 if(!ownRequest(req))return reply({error:'Open the subscription form on the magazine site.'},403);
 const input=z.object({email:z.string().trim().max(254).email()}).safeParse(await req.json().catch(()=>null));
 if(!input.success)return reply({error:'Enter a valid email address.'},400);
 await db().prepare('INSERT OR IGNORE INTO subscriptions (email,created) VALUES (?,?)').bind(input.data.email.toLowerCase(),Date.now()).run();
 return reply({ok:true});
}
