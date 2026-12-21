export const dynamic = 'force-dynamic';

export function GET() {
  const html = `<!doctype html>
<html lang="en-ZM">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Editor sign-in | Energy Connect Zambia</title>
<link rel="stylesheet" href="/style.css">
<style>
  .login-wrap { max-width: 420px; margin: 10vh auto; padding: 2rem; }
  .login-wrap h1 { font-size: 1.5rem; margin-bottom: 1rem; }
  .login-wrap input { width: 100%; padding: .75rem; margin: .5rem 0; border: 1px solid #ccc; border-radius: 6px; font-size: 1rem; }
  .login-wrap button { width: 100%; padding: .75rem; background: #01133d; color: #fff; border: 0; border-radius: 6px; font-size: 1rem; cursor: pointer; }
  .login-wrap p { margin-top: 1rem; font-size: .9rem; color: #666; }
</style>
</head>
<body>
<div class="login-wrap">
  <h1>Editor sign-in</h1>
  <form id="loginForm">
    <input id="email" type="email" placeholder="Your editor email" required autocomplete="email" />
    <button type="submit">Sign in</button>
  </form>
  <p id="msg"></p>
</div>
<script>
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const msg = document.getElementById('msg');
  msg.textContent = '';
  try {
    const res = await fetch('/api/editor-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      msg.textContent = 'Signed in. Redirecting…';
      location.href = '/?manage=campaigns';
    } else {
      msg.textContent = data.error || 'Sign-in failed.';
    }
  } catch (err) {
    msg.textContent = 'Network error.';
  }
});
</script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
