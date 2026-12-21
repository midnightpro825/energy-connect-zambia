import fs from 'fs';
import path from 'path';
const guide = fs.readFileSync(path.join(process.cwd(), 'docs', 'daily.md'), 'utf-8');
export const dynamic='force-dynamic';
export function GET(){
 return new Response(guide,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
