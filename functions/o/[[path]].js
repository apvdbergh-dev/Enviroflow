// Online offertes voor klanten: www.enviroflow.nl/o/<geheime code>. De pagina komt uit de eigen app (map app/);
// deze functie geeft hem alleen door, zodat de klant ons eigen adres ziet.
const APP = 'https://enviroflow-app.pages.dev';

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (!/^\/o\/(_\/(fonts|img|js)\/[\w.-]+|[\w-]{20,64})$/.test(url.pathname) || !['GET', 'HEAD', 'POST'].includes(request.method)) return new Response('Niet gevonden', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
  const headers = { 'Content-Type': request.headers.get('content-type') || 'text/plain' };
  const res = await fetch((env.APP_URL || APP) + url.pathname, { method: request.method, headers, body: request.method === 'POST' ? await request.arrayBuffer() : undefined });
  const out = new Headers(); for (const k of ['content-type', 'cache-control', 'content-security-policy', 'x-robots-tag', 'referrer-policy', 'x-frame-options', 'x-content-type-options']) if (res.headers.get(k)) out.set(k, res.headers.get(k));
  return new Response(res.body, { status: res.status, headers: out });
}
