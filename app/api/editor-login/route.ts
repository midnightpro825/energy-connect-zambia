import { NextRequest } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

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

export async function POST(req: NextRequest) {
  const body: any = await req.json().catch(() => null);
  const email = (body?.email ?? '').trim().toLowerCase();
  if (!email || !editorEmails().includes(email)) {
    return Response.json({ error: 'Not an editor email.' }, { status: 403 });
  }
  const token = editorToken(email);
  const value = `${email}|${token}`;
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `ecz_editor=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000; Secure`,
    },
  });
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `ecz_editor=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure`,
    },
  });
}
