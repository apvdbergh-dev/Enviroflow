// Rekent per product uit welke 3D-scène erbij hoort. Alle maten, inhouden en aantallen komen uit products.json;
// er wordt niets verzonnen. Geen maat bekend? Dan een voorbeeldmaat met de tekst "voorbeeld" erbij.
import { T, numberLocale } from './i18n.mjs';

const num = (s) => Number(String(s).replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
const dims = (s) => { const m = String(s || '').match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)(?:\s*[×x]\s*(\d+(?:[.,]\d+)?))?/); return m ? [num(m[1]), num(m[2]), m[3] ? num(m[3]) : null] : null; };
/** Inhoud in m³ uit "50 m³", "500 l", "15.000 liter". */
const volume = (s) => { const m = String(s || '').match(/([\d.,]+)\s*(m³|l\b|liter|litres?)/i); if (!m) return null; const v = num(m[1]); return /m³/i.test(m[2]) ? v : v / 1000; };
const nf = (n) => new Intl.NumberFormat(numberLocale() === 'en-IE' ? 'en-IE' : 'nl-NL').format(n);
const isDim = (s) => /[×x]/.test(s);
const step = (from, to, h, p) => ({ from, to, h, p });

const TANK_COLOR = { 'exflo-waterbase-f': 0xb4bbb9, 'exflo-waterbase-d-plus': 0x1684d6, 'waterbase-r-retentietank': 0xa6aaa5, 'waterbase-r-30000': 0xa6aaa5, 'waterbase-w-afvalwatertank': 0x8f989d, 'fuelbase-brandstoftank': 0xb0a288, 'farmer-u-uan-tank': 0xbfc2cb, 'farmer-s-mestzak': 0xb48f5c };

/** Lekbak: wat staat erin, uit de productgegevens. */
export function bermSpec(p) {
  const d = dims(p.specs?.afmetingen); if (!d) return null; const a = p.attributes || {}; const app = (a.application || [])[0] || '';
  const load = a.ibcCount ? 'ibc' : a.drumCount ? 'drum' : /aggregaat/.test(p.slug) ? 'gen' : /stellingkast/.test(p.slug) ? 'rack' : /tankwagen/.test(p.slug) ? 'tank' : /vrachtwagen/.test(p.slug) ? 'truck' : app ? 'gen' : 'gen';
  return { l: d[0], w: d[1], h: d[2] || .35, cap: a.capacityL, mat: p.line === 'Starter' ? 'pvc' : 'eva', load, n: a.ibcCount || a.drumCount || 1, label: [p.specs.capaciteit, p.specs.afmetingen.replace(/\s*\(.*$/, '')] };
}

/** Toepassingen per product. Bij lekbakken en wasmatten verschilt dat per uitvoering; elders geldt de lijst van de productgroep. */
export function applicationsFor(p, c) {
  const temp = T('Tijdelijke werkplekken en onderhoudslocaties', 'Temporary workplaces and maintenance sites');
  if (p.category === 'flexibele-opvangbakken') {
    if (p.slug === 'opvangbak-efb-mini') return [T('Opvang onder jerrycans, flessen en andere kleine verpakkingen', 'Containment under jerrycans, bottles and other small packaging'), T('Op een stelling, plank of werkbank', 'On a rack, shelf or workbench'), T('Druppels bij schenken en aftappen', 'Drips when pouring and tapping')];
    const n = p.attributes?.ibcCount || p.attributes?.drumCount || 1;
    const own = { ibc: [n === 1 ? T('Opvang onder één IBC van 1.000 liter', 'Containment under one 1,000 litre IBC') : T(`Opvang onder maximaal ${n} IBC's van 1.000 liter`, `Containment under up to ${n} IBCs of 1,000 litres`), T('Aftappen en overpompen op locatie', 'Tapping and pumping over on site')],
      drum: [n === 1 ? T('Opvang onder één vat van 200 liter', 'Containment under one 200 litre drum') : T(`Opvang onder maximaal ${n} vaten van 200 liter`, `Containment under up to ${n} drums of 200 litres`), T('Aftappen en overschenken', 'Tapping and decanting')],
      rack: [T('Opvang onder een stelling met vaten, jerrycans of kleine verpakkingen', 'Containment under a rack with drums, jerrycans or small packaging'), T('Opslag in magazijn en werkplaats', 'Storage in warehouses and workshops')],
      gen: [T('Opvang onder machines, aggregaten en pompen', 'Containment under machinery, generators and pumps'), T('Lekkage tijdens draaien en onderhoud', 'Leaks while running and servicing')],
      tank: [T('Opvang onder voertuigen en materieel', 'Containment under vehicles and equipment'), T('Lekkage bij laden, lossen en parkeren', 'Leaks when loading, unloading and parking')] };
    own.truck = own.tank; const list = own[bermSpec(p)?.load]; return list ? [...list, temp] : c.applications;
  }
  if (p.category === 'wasmatten-voertuigen') return [p.slug === 'wasmat-motor' ? T('Wassen van motoren en andere tweewielers', 'Washing motorcycles and other two-wheelers') : p.slug === 'wasmat-op-maat' ? T('Wassen van vrachtwagens, bussen en landbouwvoertuigen', 'Washing lorries, buses and agricultural vehicles') : T("Wassen van auto's en bestelbussen op locatie", 'Washing cars and vans on site'), T('Tijdelijke wasplaats op projectlocaties', 'Temporary washing area on project sites')];
  return c.applications;
}

export function sceneFor(p) {
  const size = String(p.specs?.afmetingen || '').replace(/\s*\([^)]*\)\s*$/, ''); const a = p.attributes || {};
  if (p.slug === 'opvangbak-efb-mini') return { kind: 'berm', spec: { l: 1.2, w: .5, h: .1, mat: 'eva', load: 'cans', n: 4, cap: 45 }, steps: [
    step(0, .24, T('Laag en licht', 'Low and light'), T('De EFB Mini past op een stelling of plank. De maat in dit beeld is een voorbeeld; uw maat stemmen wij met u af.', 'The EFB Mini fits on a rack or shelf. The size shown here is an example; we agree your size with you.')),
    step(.28, .5, T('Jerrycans en flessen erin', 'Jerrycans and bottles go in'), T('Bedoeld voor kleine verpakkingen.', 'Made for small packaging.')),
    step(.54, 1, T('Druppels blijven in de bak', 'Drips stay in the tray'), T('Geef in uw aanvraag door welke verpakkingen u wilt opvangen en hoeveel ruimte er is.', 'Tell us in your request which packaging you want to contain and how much space there is.'))] };
  if (p.category === 'flexibele-opvangbakken') {
    const spec = bermSpec(p); if (!spec) return null; const n = spec.n; const big = spec.load === 'tank' || spec.load === 'truck';
    const what = { ibc: n === 1 ? T('Eén IBC erin', 'One IBC goes in') : T(`${n} IBC's erin`, `${n} IBCs go in`), drum: n === 1 ? T('Eén vat erin', 'One drum goes in') : T(`${n} vaten erin`, `${n} drums go in`), gen: T('Het aggregaat erin', 'The generator goes in'), rack: T('De stelling erin', 'The rack goes in'), tank: T('De tankwagen erin', 'The tanker goes in'), truck: T('De vrachtwagen erin', 'The truck goes in') }[spec.load];
    const scale = { ibc: T('Op ware schaal getekend, met een IBC van 1.000 liter en een persoon van 1,80 meter ernaast.', 'Drawn to scale, with a 1,000 litre IBC and a person of 1.80 metres next to it.'), drum: T('Op ware schaal getekend, met vaten van 200 liter en een persoon van 1,80 meter ernaast.', 'Drawn to scale, with 200 litre drums and a person of 1.80 metres next to it.') }[spec.load] || T('De bak is op ware schaal getekend, met een persoon van 1,80 meter ernaast.', 'The tray is drawn to scale, with a person of 1.80 metres next to it.');
    return { kind: 'berm', spec, steps: [
      step(0, .24, T('Uitvouwen en steunen erin', 'Unfold and slide in the supports'), T(`Klaar op ${size}. Zonder gereedschap.`, `Ready at ${size}. No tools needed.`)),
      step(.28, .5, what, scale),
      step(.54, .88, T('Lekt er iets? Het blijft in de bak', 'A leak? It stays in the tray'), T(`Tot ${p.specs.capaciteit} in een lege bak. Wat de lading zelf inneemt, gaat eraf.`, `Up to ${p.specs.capaciteit} in an empty tray. The volume taken up by the load is deducted.`)),
      step(.92, 1, p.specs.capaciteit, big ? T('Inrijdbaar, en opgevouwen past hij op een magazijnstelling.', 'Drive-in, and folded up it fits on a warehouse rack.') : T('Opgevouwen klein op te bergen tot u hem weer nodig heeft.', 'Folds up small until you need it again.'))] };
  }
  if (p.category === 'wasmatten-voertuigen') {
    const moto = p.slug === 'wasmat-motor', custom = p.slug === 'wasmat-op-maat'; const d = dims(size) || [7, 3.5]; const lanes = /oprijstroken/.test(p.slug);
    return { kind: 'mat', spec: { l: d[0], w: d[1], h: .1, load: moto ? 'moto' : d[0] >= 7.5 ? 'van' : 'car', lanes, lane1: moto }, steps: [
      step(0, .22, T('Randen opblazen', 'Inflate the edges'), custom ? T('U geeft de maat op. De maat in dit beeld is een voorbeeld.', 'You specify the size. The size shown here is an example.') : T(`Vloer van ${d.slice(0, 2).map((x) => nf(x)).join(' × ')} meter, randen van 10 centimeter hoog.`, `Floor of ${d.slice(0, 2).map((x) => nf(x)).join(' × ')} metres, edges 10 centimetres high.`)),
      step(.26, .46, moto ? T('Motor erop', 'Ride the motorcycle on') : T('Rijd het voertuig erop', 'Drive the vehicle on'), lanes ? T('De twee oprijstroken beschermen de mat.', 'The two drive-on strips protect the mat.') : moto ? T('De oprijstrook maakt op- en afrijden makkelijk.', 'The drive-on strip makes riding on and off easy.') : T('Voor auto\'s, bestelbussen en andere kleine voertuigen.', 'For cars, vans and other small vehicles.')),
      step(.5, .9, T('Wassen. Het water blijft op de mat', 'Wash. The water stays on the mat'), T('Ook reinigingsmiddel, olie en vuil lopen niet in de bodem of het riool.', 'Detergent, oil and dirt do not run into the soil or sewer either.')),
      step(.93, 1, T('Opzuigen, opvouwen, klaar', 'Vacuum up, fold up, done'), T('Het waswater zuigt u op en voert u af.', 'You vacuum up the wash water and dispose of it.'))] };
  }
  if (p.category === 'decontaminatiematten-voertuigen') { const d = dims(size); return { kind: 'mat', spec: { l: d[0], w: d[1], h: .2, eva: true, load: 'truck' }, steps: [
    step(0, .22, T('Randen van 20 centimeter', 'Edges of 20 centimetres'), T(`Een mat van ${size}, zonder gereedschap opgebouwd.`, `A mat of ${size}, set up without tools.`)),
    step(.26, .46, T('Voertuig erop', 'Drive the vehicle on'), T('Voor militaire, hulpverlenings- en civiele voertuigen.', 'For military, emergency and civilian vehicles.')),
    step(.5, 1, T('Verontreinigd water blijft op de mat', 'Contaminated water stays on the mat'), T(`Er kan ${p.specs.capaciteit} in.`, `It holds ${p.specs.capaciteit}.`))] }; }
  if (p.category === 'decontaminatiebaden-personen') { const d = dims(p.sizes.rows[0][0]); return { kind: 'mat', spec: { l: d[0], w: d[1], h: .2, eva: true, load: 'person' }, steps: [
    step(0, .22, T('Klaar voor inzet', 'Ready for use'), T('Randen van 20 centimeter, zonder gereedschap opgebouwd.', 'Edges of 20 centimetres, set up without tools.')),
    step(.26, .46, T('Eén persoon tegelijk, of een hele rij', 'One person at a time, or a whole line'), T(`Drie maten: ${p.sizes.rows.map((r) => r[1]).join(', ')}.`, `Three sizes: ${p.sizes.rows.map((r) => r[1]).join(', ')}.`)),
    step(.5, 1, T('De vloeistof blijft in het bad', 'The liquid stays in the bath'), T('Zo beperkt u het risico op secundaire besmetting.', 'This limits the risk of secondary contamination.'))] }; }
  if (TANK_COLOR[p.slug] !== undefined) {
    const src = p.sizes?.rows?.length ? p.sizes.rows : [[size, p.specs.capaciteit]];
    const rows = src.map((r) => { const dc = r.find(isDim), vc = r.find((x) => !isDim(x) && volume(x)); const d = dims(dc), v = volume(vc); return d && v ? { r: [d[0], d[1], v], vol: vc, dim: dc } : null; }).filter(Boolean);
    const pick = rows.length > 6 ? [0, 1, 2, 3, 4, 5].map((i) => rows[Math.round(i / 5 * (rows.length - 1))]) : rows; const first = pick[0], last = pick[pick.length - 1];
    const tray = p.slug === 'fuelbase-brandstoftank' || p.slug === 'farmer-u-uan-tank';
    const spec = { rows: pick.map((x) => x.r), color: TANK_COLOR[p.slug], tray };
    const steps = [step(0, .14, T('Uitrollen op een vlakke ondergrond', 'Roll out on level ground'), T('Leeg neemt de tank weinig ruimte in.', 'Empty, the tank takes up little space.')), step(.17, .4, T('Vullen', 'Fill'), tray ? T('De tank staat hier in een extra opvang, zoals de fabrikant adviseert.', 'The tank stands in an extra containment here, as the manufacturer advises.') : T('De tank komt omhoog terwijl hij volloopt. Een frame is niet nodig.', 'The tank rises as it fills. No frame is needed.'))];
    if (pick.length > 1) steps.push(step(.44, .93, T(`Van ${first.vol} tot ${last.vol}`, `From ${first.vol} to ${last.vol}`), T('U ziet de maten op ware schaal groeien, met een persoon van 1,80 meter ernaast.', 'You see the sizes grow to scale, with a person of 1.80 metres next to them.'))); else steps.push(step(.5, 1, first.vol, T(`Op ware schaal: ${first.dim}, met een persoon van 1,80 meter ernaast.`, `To scale: ${first.dim}, with a person of 1.80 metres next to it.`)));
    return { kind: 'tank', spec, steps, readout: pick.map((x) => [x.vol, x.dim]) };
  }
  if (p.slug === 'exflo-hydronion') { const rows = p.sizes.rows.map((r) => ({ d: dims(r[1]), vol: r[0], dim: r[1] })); return { kind: 'onion', spec: { rows: rows.map((x) => x.d) }, readout: rows.map((x) => [x.vol, x.dim]), steps: [
    step(0, .2, T('Neerleggen en vullen', 'Lay down and fill'), T('Geen frame nodig.', 'No frame needed.')),
    step(.22, .46, T('Het water zet de tank overeind', 'The water makes the tank stand up'), T('De rand stijgt mee terwijl de tank volloopt.', 'The rim rises as the tank fills.')),
    step(.5, .94, T(`Van ${rows[0].vol} tot ${rows.at(-1).vol}`, `From ${rows[0].vol} to ${rows.at(-1).vol}`), T('De open bovenkant maakt snel vullen en leegpompen mogelijk.', 'The open top allows fast filling and emptying.'))] }; }
  if (p.category === 'mobiele-waterkeringen') { const cm = Number((a.dimensions || '').match(/(\d+)/)?.[1] || 46); const hf = Number(String(p.sizes.rows[0][1]).match(/(\d+)/)[1]); return { kind: 'barrier', spec: { d: cm / 100, hf: hf / 100, len: 10 }, steps: [
    step(0, .2, T('Uitrollen', 'Roll out'), T(`Lengtes van ${p.sizes.rows.map((r) => r[0]).join(', ')}.`, `Lengths of ${p.sizes.rows.map((r) => r[0]).join(', ')}.`)),
    step(.22, .46, T('Vullen met water', 'Fill with water'), T(`Gevuld is de kering ${hf} centimeter hoog.`, `Filled, the barrier is ${hf} centimetres high.`)),
    step(.5, 1, T('Het water stijgt. Het pand blijft droog', 'The water rises. The building stays dry'), T('Modules zijn aan elkaar te koppelen tot de lengte die u nodig heeft.', 'Modules can be connected to the length you need.'))] }; }
  if (p.category === 'geluidsabsorberende-matten') return { kind: 'sound', spec: {}, steps: [
    step(0, .1, T('Lawaai rond de bouwplaats', 'Noise around the construction site'), T('Een aggregaat draait, iemand staat ernaast.', 'A generator is running and someone is standing nearby.')),
    step(.12, .56, T('Hang de matten op', 'Hang up the mats'), T('Aan bouwhekken of steigers, naast en boven elkaar te koppelen.', 'On site fencing or scaffolding, connected side by side and on top of each other.')),
    step(.62, 1, T('Tot 25 dB minder geluid', 'Up to 25 dB less noise'), T('Geluidsreductie Dw in één laag, volgens de fabrikant.', 'Sound reduction Dw in a single layer, according to the manufacturer.'))] };
  if (p.category === 'dekzeilen-en-hoezen') return { kind: 'tarp', spec: {}, steps: [
    step(0, .28, T('U geeft de maten door', 'You give us the dimensions'), T('Van een machine, installatie of opslag.', 'Of a machine, installation or storage.')),
    step(.32, 1, T('Wij laten het zeil op maat maken', 'We have the cover made to measure'), T('Het valt precies over wat u wilt beschermen.', 'It fits exactly over what you want to protect.'))] };
  if (p.category === 'mobiele-watertanks') return { kind: 'trailer', spec: { color: 0x878d91 }, steps: [
    step(0, .16, T('Een gewone aanhanger', 'An ordinary trailer'), T('De lege tank rolt u uit op de laadvloer.', 'You roll out the empty tank on the loading floor.')),
    step(.2, .58, T('Vullen', 'Fill'), T('Zelfdragend: een frame is niet nodig.', 'Self-supporting: no frame needed.')),
    step(.64, 1, T('Rijden maar', 'Off you go'), T('Inhoud van 500 tot 10.000 liter.', 'Capacity from 500 to 10,000 litres.'))] };
  return null;
}
/** Product dat de scène bovenaan een categorie levert. */
export const CATEGORY_SCENE = { 'flexibele-opvangbakken': 'opvangbak-2-ibc', 'wasmatten-voertuigen': 'wasmat-6x3-oprijstroken', 'decontaminatiematten-voertuigen': 'decontaminatiemat-voertuigen', 'decontaminatiebaden-personen': 'decontaminatiebad-personen', brandwatertanks: 'exflo-waterbase-f', drinkwatertanks: 'exflo-waterbase-d-plus', 'industriele-water-en-buffertanks': 'waterbase-r-retentietank', afvalwatertanks: 'waterbase-w-afvalwatertank', brandstoftanks: 'fuelbase-brandstoftank', 'uan-tanks': 'farmer-u-uan-tank', 'mest-en-slurrytanks': 'farmer-s-mestzak', 'mobiele-watertanks': 'exflo-flextanker', 'open-zelfdragende-tanks': 'exflo-hydronion', 'mobiele-waterkeringen': 'exflooder-46', 'geluidsabsorberende-matten': 'exflo-exnoiser', 'dekzeilen-en-hoezen': 'dekzeil-op-maat', maatwerk: 'opvangbak-aggregaat' };
/** Startbeeld (0..1) voor stilstaande beelden per soort scène. */
export const POSE = { berm: .8, mat: .72, tank: .4, onion: .5, barrier: .8, sound: .5, tarp: .34, trailer: .58 };
export const volumeOf = volume; export const dimsOf = dims;
