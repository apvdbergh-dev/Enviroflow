/* "Past een bluswatertank op uw terrein?": adres zoeken bij PDOK, luchtfoto tonen, tanks op schaal slepen en draaien.
   Een tank is een middelpunt op aarde, een draaihoek en een maat; pas bij het tekenen worden dat pixels. Zo blijft hij
   op zijn plek en op schaal. Rekenwerk: terrein-reken.js. */
(() => {
  'use strict';
  const { EF, EFTerrein: K } = window, { L } = EF, zoek = document.querySelector('[data-zoek]'), box = document.querySelector('[data-terrein]');
  if (!box || !K) return;
  const q = (s) => box.querySelector(s), zet = (k, v) => { q(`[data-uit="${k}"]`).textContent = v; }, bij = (el, ev, f, o) => el.addEventListener(ev, f, o);
  const klem = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;
  const N = new Intl.NumberFormat(EF.locale), N2 = new Intl.NumberFormat(EF.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), lxb = (l, b) => `${N2.format(l)} × ${N2.format(b)} m`;
  const ZOEK = 'https://api.pdok.nl/bzk/locatieserver/search/v3_1/', FOTO = 'https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/';
  const MATEN = JSON.parse(q('[data-maten]').textContent), START = +q('[name="terrein-maat"]:checked').value, MINZOOM = 16, MAXZOOM = 22; // de foto gaat tot zoom 21; daarna wordt hij opgerekt
  let adres = '', zicht = null, tanks = [], nu = 0, vrij = 1;

  /* ---------- adres zoeken ---------- */
  const [veld, lijst, leeg, stuk] = ['input', 'ul', '[data-leeg]', '[data-stuk]'].map((s) => zoek.querySelector(s));
  let wacht, lopend, opnieuw, keuzes = [], op = -1;
  /** Vraagt iets op bij PDOK. Een nieuwe vraag breekt de vorige af, zodat een oud antwoord nooit een nieuwer overschrijft. */
  async function haal(pad, klaar) {
    if (lopend) lopend.abort();
    leeg.hidden = stuk.hidden = true; opnieuw = () => haal(pad, klaar);
    const eigen = lopend = new AbortController(), klok = setTimeout(() => eigen.abort(), 12000);
    try {
      const r = await fetch(ZOEK + pad, { signal: eigen.signal }); if (!r.ok) throw r;
      const { response } = await r.json(); if (eigen === lopend) klaar(response.docs);
    } catch (e) { if (eigen === lopend) { sluit(); stuk.hidden = false; } }
    clearTimeout(klok);
  }
  function sluit() { lijst.hidden = true; op = -1; veld.setAttribute('aria-expanded', 'false'); veld.removeAttribute('aria-activedescendant'); }
  function wijs(i) { op = i; [...lijst.children].forEach((li, j) => li.setAttribute('aria-selected', j === i)); veld.setAttribute('aria-activedescendant', `t-keuze-${i}`); }
  const suggesties = () => haal(`suggest?q=${encodeURIComponent(veld.value.trim())}&fq=type:adres&rows=6`, (docs) => {
    sluit(); keuzes = docs; leeg.hidden = docs.length > 0; if (!docs.length) return;
    lijst.innerHTML = docs.map((d, i) => `<li role="option" aria-selected="false" id="t-keuze-${i}">${EF.esc(d.weergavenaam)}</li>`).join('');
    lijst.hidden = false; veld.setAttribute('aria-expanded', 'true');
  });
  function kies(i, toets) {
    clearTimeout(wacht); veld.value = keuzes[i].weergavenaam; sluit();
    haal(`lookup?id=${encodeURIComponent(keuzes[i].id)}&fl=id,weergavenaam,centroide_ll`, ([d]) => {
      const [, lng, lat] = /POINT\((\S+) (\S+)\)/.exec(d.centroide_ll); // eerst lengtegraad, dan breedtegraad
      begin(d.weergavenaam, +lng, +lat, toets);
    });
  }
  bij(veld, 'input', () => {
    clearTimeout(wacht); leeg.hidden = stuk.hidden = true;
    if (veld.value.trim().length > 2) wacht = setTimeout(suggesties, 250); else { if (lopend) lopend.abort(); lopend = null; sluit(); }
  });
  bij(veld, 'keydown', (e) => {
    const open = !lijst.hidden, omlaag = e.key === 'ArrowDown';
    if (e.key === 'Escape') sluit();
    else if (e.key === 'Enter') { e.preventDefault(); if (open) { if (op < 0) wijs(0); else kies(op, true); } }
    else if (open && (omlaag || e.key === 'ArrowUp')) { e.preventDefault(); wijs(omlaag ? (op + 1) % keuzes.length : (op < 1 ? keuzes.length : op) - 1); }
  });
  bij(veld, 'focus', () => { if (innerWidth < 960) setTimeout(() => zoek.scrollIntoView({ block: 'start' }), 300); }); // telefoon: ruimte voor de lijst boven het toetsenbord
  bij(lijst, 'mousedown', (e) => e.preventDefault()); // het veld houdt de focus tot er gekozen is
  bij(lijst, 'click', (e) => { const li = e.target.closest('li'); if (li) kies([...lijst.children].indexOf(li)); });
  bij(stuk.querySelector('button'), 'click', () => opnieuw());
  bij(document, 'pointerdown', (e) => { if (!zoek.contains(e.target)) sluit(); });

  /* ---------- luchtfoto ---------- */
  const tegels = new Map(); let bezig = 0, proef;
  /** Een fototegel uit de kleine voorraad. Met `halen` 1 wordt hij zo nodig opgehaald, hooguit 10 tegelijk; 2 gaat voor. */
  function tegel(z, x, y, halen) {
    const k = `${z}/${x}/${y}`; let t = tegels.get(k);
    if (t) { tegels.delete(k); tegels.set(k, t); } // laatst gebruikt gaat achteraan
    if (!halen || (bezig > 9 && halen < 2) || (t && t.stand !== 'opnieuw')) return t;
    if (!t) tegels.set(k, t = { keer: 0 });
    const img = new Image(); let klok = setTimeout(() => klaar(false), 25000);
    const klaar = (goed) => {
      if (!klok) return;
      clearTimeout(klok); klok = 0; bezig--;
      if (goed) { t.img = img; t.stand = 'ok'; t.wit = isWit(img); }
      else if (t.keer < 2) { t.stand = 'wacht'; setTimeout(() => { t.stand = 'opnieuw'; teken(); }, 900); }
      else t.stand = 'fout';
      teken();
    };
    t.stand = 'laadt'; t.keer++; bezig++; img.crossOrigin = 'anonymous'; // anders mag de tekening niet worden opgeslagen
    img.src = `${FOTO}${k}.jpeg`; img.decode().then(() => klaar(true), () => klaar(img.width > 0));
    for (const [s, oud] of tegels) if (tegels.size > 180 && oud.stand !== 'laadt') tegels.delete(s);
    return t;
  }
  /** Buiten Nederland geeft PDOK witte tegels; daar hoort uitleg bij. */
  function isWit(img) {
    if (!proef) proef = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d', { willReadFrequently: true });
    proef.drawImage(img, 0, 0, 16, 16); return proef.getImageData(0, 0, 16, 16).data.every((v) => v === 255);
  }
  /** Tekent de foto, met een grover niveau tot de scherpe tegel er is. Geeft terug wat er nog ontbreekt. */
  function foto(c, v, b, h, r) {
    const z = Math.min(21, Math.round(v.zoom) + (r < 1.5 ? 0 : 1)), maat = 256 * 2 ** (v.zoom - z), m = K.naarPx(v, z), mx = m.x / 256, my = m.y / 256, plan = [], uit = { komt: 0, leeg: 0, wit: 0 };
    const x0 = mx - b / 2 / maat, y0 = my - h / 2 / maat, opPixel = (n) => Math.round(n * maat * r) / r, telt = (a) => { if (!a || a.stand !== 'fout') uit.komt++; };
    for (let y = Math.floor(y0); y < y0 + h / maat; y++) for (let x = Math.floor(x0); x < x0 + b / maat; x++) plan.push([x, y, Math.hypot(x + .5 - mx, y + .5 - my)]);
    for (const [x, y] of plan.sort((a, d) => a[2] - d[2])) { // vanuit het midden naar buiten
      const l = opPixel(x - x0), t = opPixel(y - y0), w = opPixel(x + 1 - x0) - l, g = opPixel(y + 1 - y0) - t; let a = tegel(z, x, y), vol = 0;
      if (a && a.img) { c.drawImage(a.img, l, t, w, g); uit.wit += a.wit; continue; }
      for (let n = 1; n < 6 && !vol; n++) if ((a = tegel(z - n, x >> n, y >> n)) && a.img) { const s = 256 >> n; c.drawImage(a.img, x % (1 << n) * s, y % (1 << n) * s, s, s, l, t, w, g); vol = 4; }
      for (let i = 0; i < 4; i++) if ((a = tegel(z + 1, 2 * x + (i & 1), 2 * y + (i >> 1))) && a.img) { c.drawImage(a.img, l + (i & 1) * w / 2, t + (i >> 1) * g / 2, w / 2, g / 2); vol++; }
      if (vol < 4) { uit.leeg++; telt(tegel(z - 3, x >> 3, y >> 3, 2)); }
      telt(tegel(z, x, y, 1));
    }
    return uit;
  }

  /* ---------- tekenen ---------- */
  const INKT = '#141A17', BAND = '#F0561D', zwart = (a) => `rgba(16,24,22,${a})`, wit = (a) => `rgba(255,255,255,${a})`;
  /** Lijn langs [x, y, x, y, …], in één of meer lagen van [kleur, dikte]. */
  function lijn(c, p, ...lagen) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); for ([c.strokeStyle, c.lineWidth] of lagen) c.stroke(); }
  function vlek(c, kleur, x, y, w, h) { c.fillStyle = kleur; c.fillRect(x, y, w, h); }
  function stip(c, x, y, r, kleur) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = kleur; c.fill(); }
  function vak(c, l, w, r) { l /= 2; w /= 2; c.beginPath(); c.moveTo(0, -w); for (const p of [[l, -w, l, w], [l, w, -l, w], [-l, w, -l, -w], [-l, -w, l, -w]]) c.arcTo(...p, r); c.closePath(); }
  function verloop(c, x, y, l, w, stops) { const g = c.createLinearGradient(-x, -y, x, y); for (const s of stops) g.addColorStop(...s); vlek(c, g, -l / 2, -w / 2, l, w); }
  function letters(c, tekst, x, y, dik, px, kleur) { c.font = `${dik} ${px}px Archivo, Arial, sans-serif`; c.textBaseline = 'middle'; c.fillStyle = kleur; c.fillText(tekst, x, y); return c.measureText(tekst).width; }

  /** Alle tanks met plek en maat in schermpixels. De schaal volgt de breedtegraad van de tank zelf. */
  function plekken(v, b, h, scherm) {
    const m = K.naarPx(v, v.zoom), alle = tanks.map((t, i) => {
      const p = K.naarPx(t, v.zoom), s = 1 / K.meterPerPx(t.lat, v.zoom), k = MATEN[t.maat];
      return { hoek: t.hoek, m: k, x: p.x - m.x + b / 2, y: p.y - m.y + h / 2, s, l: k.l * s, w: k.b * s, v: vrij * s, aan: scherm && i === nu };
    });
    for (const d of alle) { // maatlijnen liggen net buiten de stippellijn, onder en links; ligt daar een andere tank, dan aan de overkant
      const ver = d.v > 38 ? 17 : d.v + 15, x = d.l / 2 + ver, y = d.w / 2 + ver, buren = alle.filter((a) => a !== d);
      const bezet = (x, y) => { const p = K.draai(x, y, d.hoek); return buren.some((a) => { const r = K.draai(d.x + p.x - a.x, d.y + p.y - a.y, -a.hoek); return Math.abs(r.x) < a.l / 2 + 11 && Math.abs(r.y) < a.w / 2 + 11; }); };
      d.lijnY = !bezet(0, y) ? y : !bezet(0, -y) ? -y : buren.some((a) => a.m === d.m) ? 0 : y; // aan twee kanten een buur: de maat staat al bij een even grote tank
      d.lijnX = bezet(-x, 0) && !bezet(x, 0) ? x : -x; d.greep = K.draai(d.l / 2 + (d.lijnX > 0 ? 66 : 38), 0, d.hoek);
    }
    return alle;
  }
  /** De tank van bovenaf: een kussen van grijs doek met naden, plooien en koppelingen aan één kant. */
  function kussen(c, { s, l, w, m, hoek, aan }, r) {
    const z = K.draai(0, 1, -hoek), ver = (Math.abs(z.x) * l + Math.abs(z.y) * w) / 2, naad = Math.max(.7, .05 * s), n = Math.round(m.l / 2.2), rand = aan ? 2.5 : 1;
    // zachte schaduw naar het noorden, net als op de luchtfoto
    c.save(); c.shadowColor = zwart(.6); c.shadowBlur = klem(.9 * s, 4, 20) * r; c.shadowOffsetY = -klem(.4 * s, 1.5, 10) * r; vak(c, l, w, .45 * s); c.fillStyle = '#b4bcbd'; c.fill(); c.restore();
    c.save(); vak(c, l, w, .45 * s); c.clip();
    for (const [x, y] of [[l, 0], [0, w]]) { // bolling: de randen lopen schuin af
      const k = Math.min(1.7 * s / (x + y), .24); verloop(c, x / 2, y / 2, l, w, [[0, .5], [.4 * k, .27], [k, .09], [2 * k, 0]].flatMap(([p, a]) => [[p, zwart(a)], [1 - p, zwart(a)]]));
    }
    verloop(c, z.x * ver, z.y * ver, l, w, [[0, zwart(.24)], [.4, wit(0)], [.8, wit(.36)], [1, wit(.1)]]); // licht uit het zuiden
    for (let i = 1; i < n; i++) { const x = l * (i / n - .5); vlek(c, zwart(.18), x, -w, naad, 2 * w); vlek(c, wit(.26), x + naad, -w, naad, 2 * w); }
    vak(c, l - .6 * s, w - .6 * s, .3 * s); c.strokeStyle = zwart(.28); c.lineWidth = naad; c.stroke();
    for (let i = 0; s > 7 && i < m.l * 4; i++) { // plooien: drie per hoek, dan kleine langs de lange kanten
      const y = i & 1 ? 1 : -1, x = i & 2 ? 1 : -1, a = [.45, .8, 1.13][i >> 2], g = i * .618 % 1, u = (i * .382 % 1 - .5) * (l - 3 * s);
      if (a) lijn(c, [x * (l / 2 - .25 * s), y * (w / 2 - .25 * s), x * (l / 2 - (.3 + 1.5 * Math.cos(a)) * s), y * (w / 2 - (.3 + 1.5 * Math.sin(a)) * s)], [zwart(.2), .07 * s]);
      else lijn(c, [u, y * w / 2, u + (g - .5) * .5 * s, y * (w / 2 - (.4 + .8 * g) * s)], [i & 2 ? wit(.2) : zwart(.13), .06 * s]);
    }
    c.restore();
    for (const y of [-.22 * w, .22 * w]) { const k = Math.max(4.5, .75 * s), d = Math.max(3, .34 * s); vlek(c, '#e3e7e6', l / 2 - k, y - d / 2, k, d); vlek(c, '#262c29', l / 2 - k * .34, y - d * .62, k * .34, d * 1.24); } // afname
    if (l > 100) { stip(c, l / 2 - 1.45 * s, 0, .27 * s, '#262c29'); stip(c, l / 2 - 1.45 * s, 0, .14 * s, '#e3e7e6'); } // vullen
    vak(c, l - rand, w - rand, .45 * s); c.lineWidth = rand; c.strokeStyle = aan ? BAND : zwart(.75); c.stroke(); // rand binnen de maat: de tank lijkt nooit groter dan hij is
    if (l > 44) { c.rotate((K.rechtop(hoek) - hoek) * RAD); letters(c, `${m.m3} m³`, 0, 1, 800, klem(Math.min(l * .19, w * .4), 11, 46), INKT); }
  }
  /** Maatlijn met het getal in een wit vakje, nooit op de kop. */
  function maatlijn(c, x, y, hoek, dwars, lang, meters) {
    const p = lang / 2, tekst = `${N2.format(meters)} m`; hoek += dwars; c.save(); c.translate(x, y); c.rotate(dwars * RAD);
    for (const laag of [[zwart(.6), 4], ['#fff', 1.75]]) for (const s of [[-p, 0, p, 0], [-p, -5, -p, 5], [p, -5, p, 5]]) lijn(c, s, laag);
    c.rotate((K.rechtop(hoek) - hoek) * RAD); const w = letters(c, tekst, 0, .5, 700, 12.5, INKT) + 10; vlek(c, '#fff', -w / 2, -9.5, w, 19); letters(c, tekst, 0, .5, 700, 12.5, INKT); c.restore();
  }
  /** Tekent alles op een vlak van b × h, voor het scherm en voor de afbeelding bij de aanvraag. */
  function schets(c, v, b, h, r, voet, scherm) {
    c.setTransform(r, 0, 0, r, 0, 0); c.textAlign = 'center'; vlek(c, '#E1E6E3', 0, 0, b, h);
    const uit = foto(c, v, b, h, r), balk = K.schaalbalk(K.meterPerPx(v.lat, v.zoom), 110), y = h - voet - 14, alle = plekken(v, b, h, scherm).sort((a, d) => a.aan - d.aan);
    const elk = (f) => { for (const d of alle) { c.save(); c.translate(d.x, d.y); c.rotate(d.hoek * RAD); f(d); c.restore(); } };
    if (vrij) elk((d) => { const x = d.l / 2 + d.v, y = d.w / 2 + d.v; c.setLineDash([8, 6]); lijn(c, [-x, -y, x, -y, x, y, -x, y, -x, -y], [zwart(.6), 4], ['#F2B705', 2]); }); // vrije ruimte
    elk((d) => { if (d.aan) lijn(c, [d.l / 2, 0, d.l / 2 + 30, 0], [BAND, 2.5]); kussen(c, d, r); });
    elk((d) => { if (d.lijnY) maatlijn(c, 0, d.lijnY, d.hoek, 0, d.l, d.m.l); maatlijn(c, d.lijnX, 0, d.hoek, 90, d.w, d.m.b); });
    for (const d of alle) if (d.aan) { // draaigreep, alleen bij de gekozen tank op het scherm
      c.save(); c.translate(d.x + d.greep.x, d.y + d.greep.y); stip(c, 0, 0, 17, '#fff'); stip(c, 0, 0, 14.7, BAND);
      c.beginPath(); c.arc(0, 0, 7, -.6, 4.2); c.strokeStyle = c.fillStyle = INKT; c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.moveTo(1.6, -8.6); c.lineTo(10.4, -7.4); c.lineTo(6, .2); c.fill(); c.restore();
    }
    vlek(c, wit(.92), 10, y - 24, balk.px + 18, 30); lijn(c, [19, y - 6, 19, y, 19 + balk.px, y, 19 + balk.px, y - 6], [INKT, 2]); letters(c, `${balk.m} m`, 19 + balk.px / 2, y - 12, 700, 12, INKT);
    return uit;
  }

  /* ---------- kaart op het scherm ---------- */
  const vlak = q('[data-vlak]'), doek = q('canvas'), pen = doek.getContext('2d', { alpha: false }), bron = q('[data-bron]'), hier = q('[data-hier]'), fotostuk = q('[data-fotostuk]'), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let B = 0, H = 0, ratio = 1, straks = 0, leegSinds = 0, tipGehad = false, klok, doel = 0, loop = 0;
  function teken() { if (!straks) straks = requestAnimationFrame(beeld); }
  function beeld() {
    straks = 0; if (!zicht || !B) return;
    const uit = schets(pen, zicht, B, H, ratio, bron.offsetHeight, true), t = plekken(zicht, B, H)[nu]; hier.hidden = t.x > 0 && t.x < B && t.y > 0 && t.y < H;
    // nooit een lege kaart zonder uitleg
    leegSinds = uit.leeg ? leegSinds || Date.now() : 0; const mis = uit.leeg > 0 && (!uit.komt || Date.now() - leegSinds > 12000), buiten = !uit.leeg && uit.wit > 0;
    fotostuk.hidden = !mis; q('[data-laad]').hidden = mis || !uit.leeg; q('[data-wit]').hidden = !buiten; q('[data-tip]').hidden = tipGehad || uit.leeg > 0 || buiten;
    clearTimeout(klok); if (uit.leeg && !mis) klok = setTimeout(teken, 1000);
  }
  function herlaad() { leegSinds = 0; for (const [k, t] of tegels) if (!t.img && t.stand !== 'laadt') tegels.delete(k); teken(); }
  function meet() { B = vlak.clientWidth; H = vlak.clientHeight; ratio = Math.min(3, devicePixelRatio); if (B) { doek.width = Math.round(B * ratio); doek.height = Math.round(H * ratio); beeld(); } }
  new ResizeObserver(meet).observe(vlak); bij(window, 'online', herlaad); bij(fotostuk.querySelector('button'), 'click', herlaad);
  for (const ev of ['pageshow', 'visibilitychange']) bij(window, ev, meet); // Safari toont de kaart na 'terug' anders leeg

  /** De plek op aarde onder een punt van het scherm, en andersom: zet het beeld zo dat die plek daar ligt. */
  function onder(x, y) { const m = K.naarPx(zicht, zicht.zoom); return K.naarGraden(m.x + x - B / 2, m.y + y - H / 2, zicht.zoom); }
  function houd(plek, x, y, zoom) { const p = K.naarPx(plek, zoom); zicht = { ...K.naarGraden(p.x - x + B / 2, p.y - y + H / 2, zoom), zoom }; teken(); }
  function stop() { cancelAnimationFrame(loop); loop = 0; }
  /** Eén stap in- of uitzoomen, vloeiend als dat mag. */
  function stap(d) {
    const van = zicht.zoom, z = loop ? doel : van, plek = onder(B / 2, H / 2), t0 = performance.now(); stop(); doel = klem(d > 0 ? Math.floor(z + 1.001) : Math.ceil(z - 1.001), MINZOOM, MAXZOOM);
    const verder = (t) => { const k = rustig ? 1 : klem((t - t0) / 220, 0, 1); houd(plek, B / 2, H / 2, k < 1 ? van + (doel - van) * (1 - (1 - k) ** 3) : doel); loop = k < 1 ? requestAnimationFrame(verder) : 0; };
    verder(t0);
  }
  /** Het beeld van de klant, zo nodig uitgezoomd tot alle tanks erop staan. */
  function metTanks(b, h) {
    const zoom = zicht.zoom + Math.log2(b / B), mpp = K.meterPerPx(zicht.lat, zoom), x = [], y = [];
    for (const t of tanks) { const m = K.meters(zicht, t), k = MATEN[t.maat], s = Math.hypot(k.l, k.b) / 2 + vrij; x.push(m.x - s, m.x + s); y.push(m.y - s, m.y + s); }
    const [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
    if (Math.max(-x0, x1) < (b / 2 - 20) * mpp && Math.max(-y0, y1) < (h / 2 - 50) * mpp) return { ...zicht, zoom };
    return { ...K.verschuif(zicht, (x0 + x1) / 2, (y0 + y1) / 2), zoom: Math.min(zoom, zoom - Math.log2(Math.max((x1 - x0) / (b - 90), (y1 - y0) / (h - 130)) / mpp)) };
  }

  /* ---------- slepen, draaien, knijpen ---------- */
  const vingers = new Map(); let actie = null;
  function punt(e) { const r = vlak.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  /** Wat ligt er onder de vinger? Een kleine tank krijgt een raakvlak van minstens 44 pixels. */
  function raak(p) {
    const alle = plekken(zicht, B, H), d = alle[nu]; if (Math.hypot(p.x - d.x - d.greep.x, p.y - d.y - d.greep.y) < 24) return { soort: 'draai', i: nu };
    const op = (d) => { const v = K.draai(p.x - d.x, p.y - d.y, -d.hoek); return Math.abs(v.x) < Math.max(22, d.l / 2) && Math.abs(v.y) < Math.max(22, d.w / 2); };
    const i = op(d) ? nu : alle.findIndex(op); return { soort: i < 0 ? 'kaart' : 'tank', i };
  }
  function paar() { const [a, b] = [...vingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ver: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; }
  function legNeer({ lng, lat }) { Object.assign(tanks[nu], { lng, lat }); teken(); }
  bij(vlak, 'pointerdown', (e) => {
    if (e.button || vingers.size > 1) return;
    const p = punt(e); vlak.setPointerCapture(e.pointerId); vingers.set(e.pointerId, p); stop(); tipGehad = true;
    if (vingers.size > 1) { // knijpen; de tank die net werd aangeraakt, blijft liggen
      if (actie.soort === 'tank' && actie.ver < 14) legNeer(actie.was);
      const d = paar(); actie = { soort: 'knijp', ver: d.ver, zoom: zicht.zoom, plek: onder(d.x, d.y) }; return;
    }
    actie = { ...raak(p), plek: onder(p.x, p.y), van: p, ver: 0 };
    if (actie.i >= 0) { kiesTank(actie.i); const d = plekken(zicht, B, H)[nu]; Object.assign(actie, { dx: p.x - d.x, dy: p.y - d.y, was: { ...tanks[nu] }, hoek: d.hoek - Math.atan2(p.y - d.y, p.x - d.x) / RAD }); }
    vlak.style.cursor = actie.soort === 'tank' ? 'move' : 'grabbing'; teken();
  });
  bij(vlak, 'pointermove', (e) => {
    const p = punt(e);
    if (!vingers.has(e.pointerId)) { vlak.style.cursor = raak(p).soort === 'tank' ? 'move' : 'grab'; return; }
    vingers.set(e.pointerId, p);
    if (actie.soort === 'knijp') { const d = paar(); houd(actie.plek, d.x, d.y, klem(actie.zoom + Math.log2(d.ver / actie.ver), MINZOOM, MAXZOOM)); }
    else if (actie.soort === 'kaart') houd(actie.plek, p.x, p.y, zicht.zoom);
    else if (actie.soort === 'tank') { actie.ver = Math.max(actie.ver, Math.hypot(p.x - actie.van.x, p.y - actie.van.y)); legNeer(onder(klem(p.x, 0, B) - actie.dx, klem(p.y, 0, H) - actie.dy)); }
    else { const d = plekken(zicht, B, H)[nu]; draaiNaar(Math.atan2(p.y - d.y, p.x - d.x) / RAD + actie.hoek); }
  });
  for (const ev of ['pointerup', 'pointercancel']) bij(vlak, ev, (e) => {
    if (!vingers.delete(e.pointerId)) return;
    const [rest] = vingers.values(); actie = rest ? { soort: 'kaart', plek: onder(rest.x, rest.y) } : null; vlak.style.cursor = ''; toon();
  });
  bij(vlak, 'wheel', (e) => {
    e.preventDefault(); stop(); const p = punt(e), d = klem(e.deltaY * (e.deltaMode ? 33 : 1), -120, 120); houd(onder(p.x, p.y), p.x, p.y, klem(zicht.zoom - d * (e.ctrlKey ? .012 : .004), MINZOOM, MAXZOOM));
  }, { passive: false });
  bij(vlak, 'keydown', (e) => {
    const pijl = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.key.toLowerCase(), m = e.shiftKey ? .1 : .5, t = tanks[nu];
    if (e.ctrlKey || e.metaKey || e.altKey || (!pijl && !'qe+=-_'.includes(k))) return;
    e.preventDefault(); tipGehad = true;
    if (pijl) { legNeer(K.verschuif(t, pijl[0] * m, pijl[1] * m)); toon(); if (!hier.hidden) houd(t, B / 2, H / 2, zicht.zoom); }
    else if (k === 'q' || k === 'e') draaiNaar(t.hoek + (k === 'q' ? -1 : 1) * (e.shiftKey ? 1 : 5)); else stap(k === '+' || k === '=' ? 1 : -1);
  });
  for (const b of box.querySelectorAll('[data-zoom]')) bij(b, 'click', () => stap(+b.dataset.zoom));
  bij(hier, 'click', () => { legNeer(zicht); toon(); });

  /* ---------- bediening en resultaat ---------- */
  const tabs = q('[data-tabs]'), maten = q('.terrein__maten'), hoekSchuif = q('#t-hoek'), vrijSchuif = q('#t-vrij'), erbij = q('[data-erbij]'), weg = q('[data-weg]'); let zeg;
  const som = () => `${N.format(tanks.reduce((a, t) => a + MATEN[t.maat].m3, 0))} m³`;
  /** De schuif gaat tot 180 graden. Wijst de tank de andere kant op, dan telt de tweede helft van de cirkel mee. */
  function draaiNaar(h) { const t = tanks[nu]; t.hoek = ((Math.round(h) % 360) + 360) % 360; t.half = t.hoek < 180 ? 0 : 180; toon(); }
  function kiesTank(i) { nu = i; toon(); const p = q('[name="terrein-maat"]:checked').parentNode; maten.scrollLeft = p.offsetLeft - maten.offsetLeft - 60; }
  function toon() {
    const t = tanks[nu], m = MATEN[t.maat], r = K.vlak(m.l, m.b, vrij), veel = tanks.length > 1, h = t.hoek - t.half;
    q(`[name="terrein-tank"][value="${nu}"]`).checked = q(`[name="terrein-maat"][value="${t.maat}"]`).checked = true; hoekSchuif.value = h; vrijSchuif.value = vrij;
    tabs.hidden = !veel; tabs.querySelectorAll('label').forEach((l, i) => { l.hidden = i >= tanks.length; }); weg.disabled = !veel; erbij.disabled = tanks.length > 2;
    const ruim = `${N.format(vrij)}\u00a0m`; hoekSchuif.setAttribute('aria-valuetext', `${h}°`); vrijSchuif.setAttribute('aria-valuetext', ruim);
    zet('hoek', `${h}°`); zet('vrij', ruim); zet('maat', `${m.m3} m³`); zet('lxb', lxb(m.l, m.b)); zet('vlak', lxb(r.l, r.b)); zet('totaal', som());
    zet('maat-label', veel ? L('Maat van tank ', 'Size of tank ') + (nu + 1) : L('Gekozen maat', 'Chosen size')); zet('vlak-label', L(`Vlakke ruimte nodig, met ${ruim} rondom`, `Level space needed, with ${ruim} around`));
    clearTimeout(zeg); zeg = setTimeout(() => { q('[data-live]').textContent = `Tank ${nu + 1}, ${h}°. ${q('dl').innerText.replace(/\n+/g, ', ')}`; }, 700);
    teken();
  }
  bij(box, 'input', ({ target: el }) => {
    const v = +el.value, t = tanks[nu]; if (el.name === 'terrein-tank') return kiesTank(v);
    if (el.name === 'terrein-maat') t.maat = v; else if (el === vrijSchuif) vrij = v; else t.hoek = t.half + v;
    toon();
  });
  bij(erbij, 'click', () => {
    const t = tanks[nu], m = MATEN[t.maat]; let plek;
    [1, -1, 2, -2].some((k) => { const d = K.draai(0, k * (m.b + 2 * vrij), t.hoek); plek = K.verschuif(t, d.x, d.y); return tanks.every((a) => { const x = K.meters(a, plek); return Math.hypot(x.x, x.y) > m.b * .8; }); }); // ernaast, waar niets ligt
    tanks.push({ ...t, ...plek }); zicht = metTanks(B, H); kiesTank(tanks.length - 1); if (erbij.disabled) weg.focus({ preventScroll: true }); if (vlak.getBoundingClientRect().top < 0) box.scrollIntoView();
  });
  bij(weg, 'click', () => { tanks.splice(nu, 1); kiesTank(Math.max(0, nu - 1)); if (weg.disabled) erbij.focus(); });
  bij(q('[data-opnieuw]'), 'click', () => { stop(); box.hidden = true; zicht = null; tanks = []; vrij = 1; adres = veld.value = ''; zoek.scrollIntoView({ block: 'center' }); veld.focus({ preventScroll: true }); });

  /** Nieuw adres: luchtfoto op zoom 19 met de tank in het midden. Eerder gekozen tanks verhuizen mee. */
  function begin(naam, lng, lat, toets) {
    if (!tanks.length) { tanks = [{ lng, lat, hoek: 0, half: 0, maat: START }]; nu = 0; }
    const x = lng - tanks[nu].lng, y = lat - tanks[nu].lat; for (const t of tanks) { t.lng += x; t.lat += y; }
    veld.blur(); toonKaart(naam, { lng, lat, zoom: 19 }); if (toets) vlak.focus({ preventScroll: true });
  }
  function toonKaart(naam, v) {
    adres = naam; zicht = v; leegSinds = 0; box.hidden = false; beeldstuk.hidden = true; zet('adres', naam); kiesTank(nu); meet(); box.scrollIntoView();
    document.fonts.load('800 16px Archivo').then(teken); setTimeout(() => { tipGehad = true; teken(); }, 12000);
  }

  /* ---------- afbeelding en offerte ---------- */
  const beeldstuk = q('[data-beeldstuk]');
  /** De tekening als JPEG van 1200 px breed, met bron en logo, of '' als de luchtfoto niet compleet is. */
  async function tekening() {
    const b = 800, h = Math.round(klem(b * H / B, 600, 800)), r = 1.5, blad = Object.assign(document.createElement('canvas'), { width: b * r, height: (h + 76) * r }), c = blad.getContext('2d'), v = metTanks(b, h), eind = Date.now() + 9000, logo = new Image(), m = MATEN[tanks[0].maat];
    try {
      logo.src = '/assets/img/enviroflow-logo-wit.webp'; await logo.decode(); let uit, u, k = .86;
      while ((uit = schets(c, v, b, h, r, 22)).komt && Date.now() < eind) await new Promise((klaar) => setTimeout(klaar, 120)); // wacht op scherpe tegels
      if (uit.leeg) return '';
      c.textAlign = 'left'; vlek(c, wit(.92), 0, h - 22, b, 22); letters(c, bron.textContent, 10, h - 10.5, 500, 12, INKT);
      vlek(c, '#0A3B2C', 0, h, b, 76); vlek(c, BAND, 0, h, b, 4); c.drawImage(logo, 24, h + 30, 200, 200 * logo.naturalHeight / logo.naturalWidth);
      letters(c, tanks.length > 1 ? `${tanks.map((t) => `${MATEN[t.maat].m3} m³`).join(' + ')} = ${som()}` : `${m.m3} m³, ${lxb(m.l, m.b)}`, 256, h + 31, 700, 16, '#fff');
      letters(c, `${adres}. ${L('Indicatie, op schaal getekend.', 'Indication, drawn to scale.')}`, 256, h + 53, 500, 13, '#B3C6BE');
      do { u = blad.toDataURL('image/jpeg', k); k -= .08; } while (k > .3 && u.length * .75 > 950000); // kleiner dan 1 MB
      return u;
    } catch (e) { return ''; }
  }
  async function maak(knop, klaar) {
    if (knop.disabled) return;
    const was = knop.innerHTML; knop.disabled = true; knop.textContent = L('Tekening maken…', 'Creating drawing…'); beeldstuk.hidden = true;
    const u = await tekening(); knop.disabled = false; knop.innerHTML = was; klaar(u);
  }
  bij(q('[data-opslaan]'), 'click', (e) => maak(e.currentTarget, (u) => {
    beeldstuk.hidden = !!u; if (!u) return;
    const a = document.createElement('a'), bytes = Uint8Array.from(atob(u.split(',')[1]), (x) => x.charCodeAt(0)); a.href = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
    a.download = L('bluswatertank-op-terrein.jpg', 'fire-water-tank-on-site.jpg'); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }));
  /** Naar het offerteformulier. Het adres gaat alleen via de opslag van dit tabblad mee, nooit in de URL. */
  function offerte(e) {
    if (!adres) return;
    e.preventDefault(); maak(e.currentTarget, (beeld) => {
      const regels = [L('Adres: ', 'Address: ') + adres, ...tanks.map((t, i) => { const m = MATEN[t.maat]; return `Tank ${i + 1}: ${m.m3} m³, ${lxb(m.l, m.b)}`; }), L('Totale voorraad: ', 'Total supply: ') + som(), L('Vrije ruimte rondom: ', 'Free space around: ') + `${N.format(vrij)} m`];
      const bewaar = (image) => sessionStorage.setItem('ef-terrein', JSON.stringify({ text: `- ${regels.join('\n- ')}`, quantity: tanks.length, image, adres, zicht, tanks, nu, vrij }));
      try { bewaar(beeld); } catch (x) { try { bewaar(''); } catch (y) { /* geen opslag: leeg formulier */ } }
      location.href = `${EF.url('/offerte-aanvragen/')}?bron=terrein&product=exflo-waterbase-f`;
    });
  }
  bij(q('[data-offerte]'), 'click', offerte); bij(document.querySelector('.mobile-bar__btn--primary'), 'click', offerte); // ook de vaste knop op de telefoon neemt de tekening mee
  // geen paginaovergang: na zwaar tekenwerk breekt de browser die af met een foutmelding
  bij(window, 'pageswap', ({ viewTransition: t }) => { if (t) { t.ready.catch(() => {}); t.skipTransition(); } });
  // terug vanuit het formulier, of de pagina vernieuwd: ga verder waar de klant was
  if (/back|reload/.test((performance.getEntriesByType('navigation')[0] || {}).type)) {
    try { const o = JSON.parse(sessionStorage.getItem('ef-terrein')); if (o) { ({ tanks, nu, vrij } = o); veld.value = o.adres; tipGehad = true; toonKaart(o.adres, o.zicht); } } catch (e) { /* begin dan opnieuw */ }
  }
})();
