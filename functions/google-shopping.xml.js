// Cloudflare Pages Function voor /google-shopping.xml.
// Google eist bij availability "backorder" een verwachte datum (availability_date) die niet in het verleden ligt.
// De build zet die datums vanaf de builddag (commentaar "gebouwd: JJJJ-MM-DD" in de feed); deze functie schuift ze
// bij elke ophaling op met het aantal dagen sinds de build. De rest van de feed blijft precies zoals gebouwd.
const DAY = 86400000;

export async function onRequest({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  if (!res.ok) return res;
  const xml = await res.text();
  const built = /<!-- gebouwd: (\d{4}-\d{2}-\d{2}) -->/.exec(xml)?.[1];
  const shift = built ? Math.max(0, Math.floor((Date.now() - Date.parse(built + 'T00:00:00Z')) / DAY)) : 0;
  const out = shift
    ? xml.replace(/<g:availability_date>(\d{4}-\d{2}-\d{2})T12:00Z<\/g:availability_date>/g,
        (m, d) => `<g:availability_date>${new Date(Date.parse(d + 'T12:00:00Z') + shift * DAY).toISOString().slice(0, 10)}T12:00Z</g:availability_date>`)
    : xml;
  return new Response(out, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
