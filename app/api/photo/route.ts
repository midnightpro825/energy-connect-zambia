import { isEditor, ownRequest, reply, db } from '../../news';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'photos');

async function ensureDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function POST(req: Request) {
  if (!ownRequest(req) || !(await isEditor())) return reply({ error: 'Editor access required.' }, 403);
  if (req.headers.get('content-type') !== 'image/webp' || Number(req.headers.get('content-length')) > 4000000)
    return reply({ error: 'Choose a smaller image.' }, 400);

  const content = await req.arrayBuffer();
  const decode = new TextDecoder();
  if (
    content.byteLength > 4000000 ||
    decode.decode(content.slice(0, 4)) !== 'RIFF' ||
    decode.decode(content.slice(8, 12)) !== 'WEBP'
  )
    return reply({ error: 'Choose a valid image.' }, 400);

  const id = 'photo-' + crypto.randomUUID();
  await ensureDir();
  await fs.writeFile(path.join(UPLOAD_DIR, `${id}.webp`), Buffer.from(content));
  return reply({ id });
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^photo-[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });

  if (!(await isEditor())) {
    const visible = await db()
      .prepare("SELECT id FROM news WHERE published IS NOT NULL AND json_extract(story,'$.img')=? LIMIT 1")
      .bind(id)
      .first();
    if (!visible) {
      const now = Date.now();
      const active = await db()
        .prepare(
          "SELECT id FROM campaigns WHERE state='running' AND starts<=? AND ends>? AND json_extract(creative,'$.img')=? LIMIT 1"
        )
        .bind(now, now, id)
        .first();
      if (!active) return new Response(null, { status: 404 });
    }
  }

  try {
    const photo = await fs.readFile(path.join(UPLOAD_DIR, `${id}.webp`));
    return new Response(photo, {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'private,max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}