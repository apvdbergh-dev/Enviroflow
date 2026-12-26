// Bestanden bekijken zonder de app te verlaten: foto's, pdf's (ook op de telefoon) en de rest om te delen of te bewaren.
import { html, useState, useEffect, useRef, openSheet, Sheet, Btn, Empty, giveFile } from './ui.js';
import { phone } from './util.js';

export const viewFile = (f) => openSheet((close) => html`<${Viewer} ...${f} onClose=${close} />`);

let lib; const pdfjs = () => (lib ||= import('/pdfjs/pdf.min.js').then((m) => { m.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.js'; return m; }).catch((e) => { lib = null; throw e; }));
/** Alle bladzijden onder elkaar, scherp op elk scherm. */
function Pdf({ blob }) {
  const box = useRef(); const [st, setSt] = useState('Openen…');
  useEffect(() => { let stop = false, doc; (async () => { try {
    const m = await pdfjs(); doc = await m.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise; const w = box.current.clientWidth, dpr = Math.min(2.5, devicePixelRatio || 1);
    for (let i = 1; i <= Math.min(doc.numPages, 40) && !stop; i++) { const p = await doc.getPage(i); const v = p.getViewport({ scale: w / p.getViewport({ scale: 1 }).width * dpr }); const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Bladzijde ${i} van ${doc.numPages}`); box.current?.append(c); await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; if (i === 1) setSt(''); }
  } catch (e) { if (!stop) { console.warn('pdf', e); setSt('Deze pdf kan hier niet worden getoond. Je kunt hem wel delen of bewaren.'); } } })(); return () => { stop = true; doc?.destroy(); }; }, [blob]);
  return html`<div class="pdf" ref=${box}></div>${st && html`<p class="muted">${st}</p>`}`;
}
function Viewer({ url, name = 'bestand', onDelete, onClose }) {
  const [b, setB] = useState(null), [src, setSrc] = useState(''), [err, setErr] = useState('');
  useEffect(() => { let u; fetch(url).then(async (r) => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Dit bestand is niet meer beschikbaar.'); return r.blob(); }).then((x) => { u = URL.createObjectURL(x); setSrc(u); setB(x); }).catch((e) => setErr(navigator.onLine ? e.message : 'Dit bestand staat nog niet op dit apparaat. Ga online om het te openen.')); return () => u && URL.revokeObjectURL(u); }, [url]);
  const type = b?.type || '', img = /^image\//.test(type), pdf = /pdf/.test(type);
  return html`<${Sheet} title=${name} wide onClose=${onClose} footer=${html`${onDelete && html`<${Btn} icon="trash" kind="ghost" label="Verwijderen" onClick=${() => { onClose(); onDelete(); }} />`}<span class="grow"></span>${b && html`<${Btn} kind="main" icon=${phone() ? 'share' : 'download'} onClick=${() => giveFile(b, name, type)}>${phone() ? 'Delen of bewaren' : 'Downloaden'}<//>`}`}>
    ${err ? html`<${Empty} icon="doc" title="Openen lukt niet">${err}<//>` : !b ? html`<p class="muted">Openen…</p>` : img ? html`<img class="foto" src=${src} alt=${name} />` : pdf ? html`<${Pdf} blob=${b} />` : html`<${Empty} icon="doc" title=${name}>Dit soort bestand open je met een andere app. Kies hieronder ${phone() ? 'Delen of bewaren' : 'Downloaden'}.<//>`}<//>`;
}
