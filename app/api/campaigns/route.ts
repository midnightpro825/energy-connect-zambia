import { z } from 'zod';
import { db, isEditor, ownRequest, reply } from '../../news';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'photos');

const text = (limit: number) => z.string().trim().min(1).max(limit);
const schema = z.object({
  id: z.number().int().positive().optional(),
  modified: z.number().int().positive().optional(),
  placement: z.enum(['top', 'leader', 'sidebar', 'tower', 'inline', 'bottom', 'mobile', 'features', 'projects', 'industry', 'power', 'explore']),
  name: text(100),
  state: z.enum(['draft', 'running', 'paused', 'archived']),
  start: z.string().date(),
  end: z.string().date(),
  creative: z.object({
    brand: text(48),
    headline: text(85),
    cta: text(24),
    full: z.boolean(),
    link: z.string().trim().max(1800).url().refine((s) => {
      try {
        const u = new URL(s);
        return u.protocol === 'https:' && !u.username && !u.password && !!u.hostname;
      } catch {
        return false;
      }
    }),
    img: z.string().regex(/^(engineers|solar|solarline|battery|fish|meeting|mine|grid|dam|roof|photo-[0-9a-f-]{36})$/),
  }),
});

export async function GET() {
  if (!(await isEditor())) return reply({ error: 'Editor access required.' }, 403);
  const [list, metrics] = await db().batch<Record<string, unknown>>([
    db().prepare('SELECT id,placement,name,creative,state,starts,ends,modified FROM campaigns ORDER BY modified DESC'),
    db().prepare('SELECT campaign,placement,day,SUM(viewed) AS views,SUM(clicked) AS clicks FROM ad_events GROUP BY campaign,placement,day ORDER BY day DESC'),
  ]);
  return reply({
    campaigns: list.results.map((row) => ({ ...row, creative: JSON.parse(String(row.creative)) })),
    metrics: metrics.results,
    now: Date.now(),
  });
}

export async function POST(req: Request) {
  if (!ownRequest(req) || !(await isEditor())) return reply({ error: 'Editor access required.' }, 403);
  const value = schema.safeParse(await req.json().catch(() => null));
  if (!value.success) return reply({ error: 'Check all fields, including the HTTPS destination and dates.' }, 400);

  const { id, name, placement, creative, state, start, end, modified } = value.data;
  const starts = Date.parse(start + 'T00:00:00+02:00');
  const ends = Date.parse(end + 'T00:00:00+02:00') + 86400000;
  const now = Date.now();

  if (!Number.isFinite(starts + ends) || ends <= starts || (state === 'running' && ends <= now))
    return reply({ error: 'Choose a valid schedule. Active campaigns must end today or later.' }, 400);

  if (creative.full && !creative.img.startsWith('photo-'))
    return reply({ error: 'Upload your finished banner first.' }, 400);

  if (creative.img.startsWith('photo-')) {
    try {
      await fs.access(path.join(UPLOAD_DIR, `${creative.img}.webp`));
    } catch {
      return reply({ error: 'Upload your image again.' }, 400);
    }
  }

  const fields = [name, placement, JSON.stringify(creative), state, starts, ends, now, crypto.randomUUID()];
  const row = id
    ? await db()
        .prepare('UPDATE campaigns SET name=?,placement=?,creative=?,state=?,starts=?,ends=?,modified=?,signing_key=? WHERE id=? AND modified=? RETURNING id')
        .bind(...fields, id, modified || 0)
        .first()
    : await db()
        .prepare('INSERT INTO campaigns(name,placement,creative,state,starts,ends,modified,signing_key) VALUES(?,?,?,?,?,?,?,?) RETURNING id')
        .bind(...fields)
        .first();

  return row
    ? reply({ id: row.id })
    : reply({ error: 'This campaign changed in another tab. Reopen it before saving.' }, 409);
}