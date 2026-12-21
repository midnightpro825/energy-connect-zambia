import {z} from 'zod';
import {db,isEditor,ownRequest,reply} from '../../news';
export const dynamic='force-dynamic';
const counts=z.object({
 section:z.enum(['Home','News','Electricity','Infrastructure','Investment','Story','Briefing','Data','Advertise','Other']),
 channel:z.enum(['Google','Bing','Facebook','LinkedIn','WhatsApp','AI search','Other referral','Internal','Direct / unknown']),
 device:z.enum(['Small','Medium','Large']),
 action:z.enum(['View','Share click','Advert contact click'])
}).strict();
const day=()=>new Date(Date.now()+7200000).toISOString().slice(0,10);
export async function GET(req:Request){
 if(!await isEditor())return reply({error:'Editor access required.'},403);
 const month=new URL(req.url).searchParams.get('month')||day().slice(0,7);
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return reply({},400);
 const data=await db().prepare('SELECT day,action,section,channel,device,country,total FROM readership WHERE day>=? AND day<=? ORDER BY day DESC').bind(month+'-01',month+'-31').all();
 return reply({month,rows:data.results});
}
export async function POST(req:Request){
 if(!ownRequest(req))return reply({},403);
 if(req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1'||await isEditor())return reply({});
 const input=counts.safeParse(await req.json().catch(()=>null));
 if(!input.success)return reply({},400);
 const {section,channel,device,action}=input.data;
 const code=(req as Request & {cf?:{country?:string}}).cf?.country;
 const country=code&&/^[A-Z]{2}$/.test(code)?code:'Unknown';
 const values=[day(),action,section,channel,device,country];
 await db().prepare('INSERT INTO readership (bucket,day,action,section,channel,device,country,total) VALUES(?,?,?,?,?,?,?,1) ON CONFLICT(bucket) DO UPDATE SET total=readership.total+1').bind(values.join('|'),...values).run();
 return reply({ok:true});
}
