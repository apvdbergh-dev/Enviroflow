// Luisteren: praat er iemand, en is die klaar? Los van de microfoon, zodat het na te rekenen is (test/chat.mjs).

/** Vergelijkt het geluid van nu met het stilste moment van de laatste acht tellen (tussen twee woorden is het altijd even stil). Zo telt zacht praten ook, en een zoemende laptop niet.
    Wie nog maar een paar woorden heeft gezegd ("Ik wil…"), krijgt langer de tijd om na te denken. Geeft een functie (volume, tijd) die waar is zodra het klaar is; roep hem zo'n twintig keer per seconde aan. */
export function luisteraar({ kort = 6000, lang = 3500, niets = 12000, max = 90000 } = {}) {
  const eerder = []; let vorig = 0, toen = 0, begin = 0, laatst = 0, gepraat = 0;
  return (volume, t) => {
    begin ||= t; toen ||= t; const nu = (volume + vorig) / 2; vorig = volume; eerder.push([t, volume]); while (eerder[0][0] < t - 8000) eerder.shift();
    if (nu > Math.min(...eerder.map((x) => x[1])) * 1.8 + .004) { gepraat += Math.min(200, t - toen); laatst = t; } toen = t;
    return t - begin > max || (laatst ? t - laatst > (gepraat < 1500 ? kort : lang) : t - begin > niets);
  };
}

const BEGIN = new Set('ik wil wilde zou graag dat je jij mij me we ze hij wat wie hoe waar wanneer welke welk waarom kun kan kunt heb hebt heeft is was moet mag de het een en of nou eh uh euh hm even ook nog over van met voor aan in op bij vraag vertel zeg'.split(' '));
/** Kwam er alleen een begin door, zoals "Ik wil" of "Wat heeft Jan"? Dan is de vraag nog niet af. namen: de mensen in het bedrijf. */
export const afgebroken = (tekst, namen = []) => { const w = String(tekst).toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean), n = namen.map((x) => x.toLowerCase()); return !/\?\s*$/.test(tekst) && w.length < 5 && w.every((x) => BEGIN.has(x) || n.includes(x)); };
