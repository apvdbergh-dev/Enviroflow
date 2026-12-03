// Korte link /review/ naar de Google-reviewpagina van EnviroFlow (tijdelijke doorverwijzing, 302).
// Niet indexeren: de korte link is alleen voor klanten, geen eigen pagina.
const REVIEW_URL = 'https://g.page/r/CSMtmfUBRXoHEBM/review';

export function onRequest() {
  return new Response(null, { status: 302, headers: { Location: REVIEW_URL, 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' } });
}
