import guide from '../daily/daily.md?raw';
export const dynamic='force-dynamic';
export function GET(){
 return new Response(guide,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
