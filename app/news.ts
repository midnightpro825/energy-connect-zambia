import { pathFor } from './discovery';
import { getPool } from '../db';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { z } from 'zod';

type QueryResult<T = any> = { results: T[] };
type D1Shim = {
  prepare: (sql: string) => {
    bind: (...params: any[]) => {
      first: <T = any>() => Promise<T | null>;
      all: <T = any>() => Promise<QueryResult<T>>;
      run: () => Promise<{ success: boolean }>;
    };
    first: <T = any>() => Promise<T | null>;
    all: <T = any>() => Promise<QueryResult<T>>;
    run: () => Promise<{ success: boolean }>;
  };
  batch: <T = any>(statements: any[]) => Promise<QueryResult<T>[]>;
};

function translateSql(sql: string): string {
  let s = sql;
  // INSERT OR IGNORE -> ON CONFLICT DO NOTHING
  const hadInsertOrIgnore = /INSERT\s+OR\s+IGNORE/i.test(s);
  s = s.replace(/INSERT\s+OR\s+IGNORE\s+INTO/gi, 'INSERT INTO');
  if (hadInsertOrIgnore && !/ON\s+CONFLICT/i.test(s)) {
    s += ' ON CONFLICT DO NOTHING';
  }
  // json_extract(col, '$.key') -> (col::jsonb ->> 'key')
  s = s.replace(/json_extract\(\s*([a-zA-Z_][\w]*)\s*,\s*'\$\.([\w]+)'\s*\)/g, "($1::jsonb ->> '$2')");
  // MAX(a, b) -> GREATEST(a, b)
  s = s.replace(/\bMAX\(\s*([^,()]+)\s*,\s*([^()]+)\)/g, 'GREATEST($1, $2)');
  return s;
}

function bindToPg(sql: string): { text: string; placeholders: number } {
  let i = 0;
  const text = sql.replace(/\?/g, () => `$${++i}`);
  return { text, placeholders: i };
}

function makeStatement(sql: string, params: any[] = []): {
  first: <T = any>() => Promise<T | null>;
  all: <T = any>() => Promise<QueryResult<T>>;
  run: () => Promise<{ success: boolean }>;
} {
  const translated = translateSql(sql);
  const { text } = bindToPg(translated);
  return {
    async first<T = any>(): Promise<T | null> {
      const r = await getPool().query(text, params);
      return (r.rows[0] as T) ?? null;
    },
    async all<T = any>(): Promise<QueryResult<T>> {
      const r = await getPool().query(text, params);
      return { results: r.rows as T[] };
    },
    async run(): Promise<{ success: boolean }> {
      await getPool().query(text, params);
      return { success: true };
    },
  };
}

export const db = (): D1Shim => ({
  prepare(sql: string) {
    return {
      bind: (...params: any[]) => makeStatement(sql, params),
      first: <T = any>() => makeStatement(sql, []).first<T>(),
      all: <T = any>() => makeStatement(sql, []).all<T>(),
      run: () => makeStatement(sql, []).run(),
    };
  },
  async batch<T = any>(statements: any[]): Promise<QueryResult<T>[]> {
    const results: QueryResult<T>[] = [];
    for (const st of statements) {
      const r = await st.all();
      results.push(r);
    }
    return results;
  },
});

export function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store, private' } });
}

export function ownRequest(req: Request) {
  return (
    req.headers.get('X-Energy-Connect') === 'magazine' &&
    (!req.headers.has('sec-fetch-site') || req.headers.get('sec-fetch-site') === 'same-origin')
  );
}

const EDITOR_COOKIE = 'ecz_editor';

function editorEmails(): string[] {
  return (process.env.EDITOR_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function editorToken(email: string): string {
  const secret = process.env.EDITOR_SECRET ?? '';
  return crypto.createHash('sha256').update(`${email}|${secret}`).digest('hex');
}

export async function isEditor(): Promise<boolean> {
  if (process.env.NODE_ENV !== 'production') return true;
  const allowed = editorEmails();
  if (allowed.length === 0) return false;
  const store = await cookies();
  const raw = store.get(EDITOR_COOKIE)?.value;
  if (!raw) return false;
  const [email, token] = raw.split('|');
  if (!email || !token) return false;
  if (!allowed.includes(email.toLowerCase())) return false;
  return token === editorToken(email.toLowerCase());
}

export const item = z.object({
  title: z.string().trim().min(1).max(150),
  deck: z.string().trim().max(360),
  body: z.string().trim().max(45000),
  cat: z.enum(['Investment', 'Electricity', 'Infrastructure']),
  img: z.string().regex(/^(engineers|solar|solarline|battery|fish|meeting|mine|grid|dam|roof|photo-[0-9a-f-]{36})$/),
  source: z.union([z.literal(''), z.string().trim().max(1000).url().regex(/^https:\/\//i)]),
  credit: z.string().trim().max(100),
  featured: z.boolean(),
});

export const operation = z.object({
  action: z.enum(['draft', 'publish', 'withdraw']),
  id: z.number().int().positive().optional(),
  modified: z.number().int().optional(),
  story: item.optional(),
});

type Row = { id: number; story: string; draft: string | null; published: number | null; modified: number };

export async function edition(edit = false) {
  const owner = await isEditor();
  const lastCheck = await db().prepare('SELECT * FROM daily_runs ORDER BY checked DESC LIMIT 1').first();
  const full = edit && owner;
  const { results } = await db()
    .prepare(
      full
        ? 'SELECT * FROM news ORDER BY modified DESC'
        : 'SELECT id,story,published,modified FROM news WHERE published IS NOT NULL ORDER BY published DESC'
    )
    .all<Row>();
  const posts = results
    .filter((row) => row.published)
    .sort((a, b) => b.published! - a.published!)
    .map((row) => {
      const p = JSON.parse(row.story);
      return { ...p, id: row.id, when: Number(row.published), path: pathFor(row.id, p.title) };
    });
  if (!full) return { lastCheck, owner, posts };
  const entries = results.map((row) => ({
    id: row.id,
    modified: Number(row.modified),
    published: row.published == null ? null : Number(row.published),
    changes: !!row.draft,
    story: JSON.parse(row.draft || row.story),
  }));
  const subscribers = (await db().prepare('SELECT email,created FROM subscriptions ORDER BY created DESC').all()).results;
  return { lastCheck, owner, posts, entries, subscribers };
}