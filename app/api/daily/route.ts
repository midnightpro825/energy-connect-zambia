import { db, reply } from '../../news';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

function day(t: number) {
  return new Date(t + 7200000).toISOString().slice(0, 10);
}

const url = z.string().trim().url().max(1000).refine((v) => {
  const u = new URL(v);
  return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password;
});
const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v);
const post = z.object({
  title: z.string().trim().min(15).max(130),
  deck: z.string().trim().min(35).max(250),
  body: z.string().trim().min(220).max(3000),
  cat: z.enum(['Electricity', 'Infrastructure', 'Investment']),
  img: z.enum(['engineers', 'solar', 'solarline', 'battery', 'fish', 'meeting', 'mine', 'grid', 'dam', 'roof']),
  source: url,
  sourceDate: iso,
  publisher: z.string().trim().min(2).max(100),
  also: url.optional(),
  event: z.string().regex(/^[a-z0-9-]{8,110}$/),
}).strict();

const run = z.object({ day: iso, stories: z.array(post).max(5) }).strict();
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function canonical(link: string) {
  const u = new URL(link);
  u.hash = '';
  for (const k of Array.from(u.searchParams.keys())) if (/^(utm_|fbclid|gclid)/i.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  return u.toString().replace(/\/$/, '');
}

export async function GET() {
  const runs = (await db().prepare('SELECT * FROM daily_runs ORDER BY checked DESC LIMIT 7').all()).results;
  const recent = (
    await db()
      .prepare("SELECT id,published,json_extract(story,'$.title') AS title,json_extract(story,'$.source') AS source,json_extract(story,'$.event') AS event FROM news WHERE published IS NOT NULL ORDER BY published DESC LIMIT 60")
      .all()
  ).results;
  return reply({ day: day(Date.now()), runs, recent });
}

export async function POST(req: Request) {
  if (req.headers.get('X-Energy-Connect') !== 'daily' || req.headers.has('sec-fetch-site') || !req.headers.get('content-type')?.startsWith('application/json'))
    return reply({ error: 'Service requests only' }, 403);

  const payload = await req.json().catch(() => null);
  const now = Date.now();
  const today = day(now);

  if (z.object({ prepare: z.literal(true) }).safeParse(payload).success) {
    await db()
      .prepare('INSERT INTO daily_gate(slot,challenge,expires) VALUES(1,?,?) ON CONFLICT(slot) DO UPDATE SET challenge=excluded.challenge,expires=excluded.expires WHERE daily_gate.expires<?')
      .bind(crypto.randomUUID(), now + 300000, now + 30000)
      .run();
    return reply({ ready: true, day: today });
  }

  const proof = req.headers.get('X-Daily-Check');
  if (!proof || !(await db().prepare('DELETE FROM daily_gate WHERE slot=1 AND challenge=? AND expires>? RETURNING slot').bind(proof, now).first()))
    return reply({ error: 'Request a fresh one-time check.' }, 403);

  const parsed = run.safeParse(payload);
  if (!parsed.success) return reply({ error: parsed.error.issues.map((x) => [x.path, x.message]) }, 400);
  if (parsed.data.day !== today) return reply({ error: 'Use the current Zambia date', today }, 409);

  const existing = await db()
    .prepare("SELECT json_extract(story,'$.event') AS event,json_extract(story,'$.source') AS source,json_extract(story,'$.title') AS title FROM news")
    .all<{ event?: string; source: string; title: string }>();

  const events = new Set(existing.results.map((row) => row.event));
  const titles = new Set(existing.results.map((row) => clean(row.title)));
  const links = new Set(existing.results.filter((row) => row.source).map((row) => canonical(row.source)));

  const inserts: any[] = [];
  const skipped: string[] = [];
  const previous = await db().prepare('SELECT added FROM daily_runs WHERE day=?').bind(today).first<{ added: number }>();

  for (const entry of parsed.data.stories) {
    if (entry.sourceDate > today || entry.sourceDate < day(now - 3 * 86400000))
      return reply({ error: 'Source is outside the four-date review window.', event: entry.event }, 422);
    if (/\b(petroleum|gasoline|crude oil|natural gas|diesel prices|petrol prices)\b/i.test(entry.title + ' ' + entry.deck))
      return reply({ error: 'Outside editorial scope', event: entry.event }, 422);

    const key = canonical(entry.source);
    const title = clean(entry.title);
    if (events.has(entry.event) || links.has(key) || titles.has(title)) {
      skipped.push(entry.event);
      continue;
    }

    titles.add(title);
    links.add(key);
    events.add(entry.event);
    const article = { ...entry, featured: inserts.length === 0, credit: '', daily: true };
    inserts.push(
      db().prepare('INSERT INTO news(story,published,modified) VALUES (?,?,?) RETURNING id').bind(JSON.stringify(article), now - inserts.length, now)
    );
  }

  if (inserts.length + (previous?.added || 0) > 5) return reply({ error: 'Maximum five new stories per day.' }, 409);

  const record = db()
    .prepare('INSERT INTO daily_runs(day,checked,added) VALUES (?,?,?) ON CONFLICT(day) DO UPDATE SET checked=excluded.checked,added=daily_runs.added+excluded.added')
    .bind(today, now, inserts.length);

  const batch = await db().batch([...inserts, record]);
  return reply({
    day: today,
    checked: now,
    added: inserts.length,
    ids: batch.slice(0, -1).map((x) => (x.results[0] as { id: number }).id),
    skipped,
  });
}