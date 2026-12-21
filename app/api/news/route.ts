import {db,edition,isEditor,operation,ownRequest,reply} from '../../news';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 const edit=new URL(req.url).searchParams.has('edit');
 if(edit&&!(await isEditor()))return reply({error:'Editor access required.'},403);
 return reply(await edition(edit));
}
export async function POST(req:Request){
 if(!ownRequest(req)||!await isEditor())return reply({error:'Editor access required.'},403);
 const input=operation.safeParse(await req.json().catch(()=>null));
 if(!input.success)return reply({error:'Check the headline, category and source link.'},400);
 const {action,id,modified,story}=input.data;
 if(action!=='withdraw'&&!story || action==='publish'&&(!story?.body||!story.deck)||action==='withdraw'&&!id)
  return reply({error:'Add a summary and article text before publishing.'},400);
 const now=Date.now();
 const body=JSON.stringify(story||{});
 const query=!id?
  db().prepare('INSERT INTO news (story,published,modified) VALUES (?,?,?) RETURNING id').bind(body,action==='publish'?now:null,now):
  action==='withdraw'?
  db().prepare('UPDATE news SET story=COALESCE(draft,story),draft=NULL,published=NULL,modified=? WHERE id=? AND modified=? RETURNING id').bind(now,id,modified??0):
  action==='draft'?
  db().prepare('UPDATE news SET draft=?,modified=? WHERE id=? AND modified=? RETURNING id').bind(body,now,id,modified??0):
  db().prepare('UPDATE news SET story=?,draft=NULL,published=?,modified=? WHERE id=? AND modified=? RETURNING id').bind(body,now,now,id,modified??0);
 const result=await query.first();
 if(!result)return reply({error:'This story changed elsewhere. Copy your text and reopen the story before saving.'},409);
 return reply({id:result.id,...await edition(true)});
}
