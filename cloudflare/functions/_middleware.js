// Cloudflare Pages Function: puts one shared password in front of every file on the site.
// The password is the STUDENT_PASSWORD secret set in the Cloudflare dashboard (never in this repo).
// With no password set the site stays closed, so a mistake can't leave it open.
export async function onRequest({ request, env, next }) {
  const pw = env.STUDENT_PASSWORD;
  if (!pw) return new Response('This site is closed: no password has been set.', { status: 503 });
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Basic ')) {
    let given = '';
    try { const s = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0))); given = s.slice(s.indexOf(':') + 1); } catch (e) {}
    if (await same(given, pw)) {
      const res = await next();
      const out = new Response(res.body, res);
      out.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return out;
    }
  }
  return new Response('Password needed', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Dorey Desk", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}

// compares fixed-length hashes, so the time taken doesn't reveal how much of a guess was right
async function same(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const A = new Uint8Array(x), B = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < A.length; i++) d |= A[i] ^ B[i];
  return d === 0;
}
