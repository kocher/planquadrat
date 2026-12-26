/* Erzeugt js/faelle/sammlung.js aus tools/geschichten.mjs.
   node tools/generiere.mjs            alle Fälle
   node tools/generiere.mjs ebbe       nur einen Fall neu, der Rest bleibt
   node tools/generiere.mjs --aussagen ebbe   Plan und Lösung behalten, nur die Aussagen neu
   Gleiche Eingaben liefern gleiche Fälle (fester Zufall je Fall). */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { GESCHICHTEN, MOTIVE } from './geschichten.mjs';
const url = (p) => new URL('../' + p, import.meta.url);
const lade = (p) => vm.runInThisContext(readFileSync(url(p), 'utf8'), p);
lade('js/logic.js'); lade('js/art.js');
const { OBJEKTE, STUFEN, EINZEL, PAAR, JEMAND, merkmale } = Logik;
const ZIEL = 'js/faelle/sammlung.js';

/* ---------- Zufall ---------- */
let z = 1;
const saat = (t) => { z = 2166136261; for (const c of t) z = Math.imul(z ^ c.charCodeAt(0), 16777619) >>> 0; };
const zufall = () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ganz = (n) => Math.floor(zufall() * n);
const eins = (a) => a[ganz(a.length)];
const misch = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ganz(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const N4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function zusammen(felder) { // hängen alle Felder [r,c] waagerecht/senkrecht zusammen?
  if (!felder.length) return false;
  const s = new Set(felder.map((f) => f.join())), stapel = [felder[0]]; s.delete(felder[0].join());
  while (stapel.length) { const [r, c] = stapel.pop(); for (const [a, b] of N4) { const k = [r + a, c + b].join(); if (s.delete(k)) stapel.push([r + a, c + b]); } }
  return !s.size;
}

/* ---------- Grundriss ---------- */
const geteilt = (summe, k, mind) => { // Summe zufällig in k Teile zu mindestens mind
  if (summe < k * mind) return null;
  const t = Array(k).fill(mind); for (let i = summe - k * mind; i > 0; i--) t[ganz(k)]++;
  return t;
};
/** Rechtecke für die besonderen Formen. raum = Name, wenn der Raum an diesen Platz gehört. */
function form(ge) {
  const { n } = ge, k = ge.raeume.length, teile = [];
  if (ge.form === 'stockwerke') {
    const h = geteilt(n, ge.decks.length, 2); let r = 0;
    ge.decks.forEach((d, i) => {
      const w = geteilt(n, d.length, 3); let c = 0;
      misch(d).forEach((raum, j) => { teile.push({ r, c, h: h[i], w: w[j], raum }); c += w[j]; });
      r += h[i];
    });
  } else if (ge.form === 'flur') {
    const l = Math.floor((k - 1) / 2), b = 2 + ganz(2), links = 2 + ganz(n - b - 3), quer = zufall() < 0.5;
    const seite = (anzahl, c, w) => { const h = geteilt(n, anzahl, 2); let r = 0; for (const x of h) { teile.push({ r, c, h: x, w }); r += x; } };
    seite(l, 0, links); teile.push({ r: 0, c: links, h: n, w: b, raum: ge.mitte }); seite(k - 1 - l, links + b, n - links - b);
    if (quer) for (const t of teile) [t.r, t.c, t.h, t.w] = [t.c, t.r, t.w, t.h];
  } else { // ring: vier Streifen wie ein Windrad um die Mitte
    const o = 2 + ganz(n - 6), l = 2 + ganz(n - 6), h = 3 + ganz(n - o - 4), w = 3 + ganz(n - l - 4), u = o + h, re = l + w;
    teile.push({ r: o, c: l, h, w, raum: ge.mitte }, { r: 0, c: 0, h: o, w: re }, { r: 0, c: re, h: u, w: n - re }, { r: u, c: l, h: n - u, w: n - l }, { r: o, c: 0, h: n - o, w: l });
    while (teile.length < k) {
      teile.sort((a, b) => (a.raum ? 1 : b.raum ? -1 : Math.max(b.h, b.w) - Math.max(a.h, a.w)));
      const t = teile.shift(), lang = Math.max(t.h, t.w); if (lang < 4) return null;
      const s = 2 + ganz(lang - 3);
      teile.push(...(t.h > t.w ? [{ ...t, h: s }, { ...t, r: t.r + s, h: t.h - s }] : [{ ...t, w: s }, { ...t, c: t.c + s, w: t.w - s }]));
    }
  }
  return teile;
}
function grundriss(n, k, ge) {
  let teile = [{ r: 0, c: 0, h: n, w: n }];
  if (ge.form && !(teile = form(ge))) return null;
  while (teile.length < k) {
    teile.sort((a, b) => b.h * b.w - a.h * a.w || zufall() - 0.5);
    const i = teile.findIndex((t) => t.h >= 4 || t.w >= 4);
    if (i < 0) return null;
    const t = teile.splice(i, 1)[0];
    const quer = t.h >= 4 && (t.w < 4 || (t.h === t.w ? zufall() < 0.5 : t.h > t.w));
    const L = quer ? t.h : t.w, s = 2 + ganz(L - 3);
    teile.push(quer ? { ...t, h: s } : { ...t, w: s }, quer ? { ...t, r: t.r + s, h: t.h - s } : { ...t, c: t.c + s, w: t.w - s });
  }
  const g = Array.from({ length: n }, () => Array(n));
  teile.forEach((t, i) => { for (let r = t.r; r < t.r + t.h; r++) for (let c = t.c; c < t.c + t.w; c++) g[r][c] = i; });
  g.fest = teile.map((t) => t.raum); // Räume, deren Platz feststeht
  // Einzelne Felder an Nachbarräume geben, damit Winkel entstehen
  for (let v = 0, wechsel = 0; v < 60 && wechsel < (ge.form ? 0 : n - 3); v++) {
    const r = ganz(n), c = ganz(n), alt = g[r][c];
    const nb = N4.map(([a, b]) => g[r + a]?.[c + b]).filter((x) => x !== undefined && x !== alt);
    if (!nb.length) continue;
    const neu = eins(nb);
    g[r][c] = neu;
    const rest = zellen(g, alt);
    if (rest.length < 4 || !zusammen(rest) || nase(g, alt) || nase(g, neu)) g[r][c] = alt; else wechsel++;
  }
  return g;
}
const zellen = (g, id) => g.flatMap((z2, r) => z2.map((x, c) => [r, c, x])).filter((x) => x[2] === id).map(([r, c]) => [r, c]);
const nase = (g, id) => zellen(g, id).filter(([r, c]) => N4.filter(([a, b]) => g[r + a]?.[c + b] === id).length === 1).length > 1;

/* ---------- Möbel ---------- */
function moebliere(g, id, dinge, objekte, belegt) {
  const raum = zellen(g, id), drin = new Set(raum.map((f) => f.join()));
  const ziel = Math.round(raum.length * (0.55 + zufall() * 0.15)), maxZu = Math.floor(raum.length * 0.45);
  let voll = 0, zu = 0;
  const stelle = (typ) => {
    let [w, h] = typ === 'teppich' && zufall() < 0.5 ? [2, 1] : Kunst.MASS[typ] || [1, 1];
    if (w !== h && zufall() < 0.5) [w, h] = [h, w];
    const orte = [];
    for (const [wi, he] of w === h ? [[w, h]] : [[w, h], [h, w]]) {
      if (typ === 'klavier' && wi < he) continue;
      for (const [r, c] of raum) {
        const f = []; for (let a = 0; a < he; a++) for (let b = 0; b < wi; b++) f.push([r + a, c + b]);
        if (f.some((x) => !drin.has(x.join()) || belegt.has(x.join()))) continue;
        if (!OBJEKTE[typ].begehbar) {
          if (zu + f.length > maxZu) continue;
          const sperr = new Set([...belegt].filter(([, v]) => v).map(([k]) => k).concat(f.map((x) => x.join())));
          if (!zusammen(raum.filter((x) => !sperr.has(x.join())))) continue;
        }
        const wand = f.reduce((s, [y, x]) => s + N4.filter(([a, b]) => !drin.has([y + a, x + b].join())).length, 0) / f.length;
        orte.push({ f, wi, he, wert: (OBJEKTE[typ].begehbar ? 0 : wand) + zufall() * 1.5 });
      }
    }
    if (!orte.length) return;
    const o = orte.sort((a, b) => b.wert - a.wert)[0];
    for (const x of o.f) belegt.set(x.join(), !OBJEKTE[typ].begehbar);
    voll += o.f.length; if (!OBJEKTE[typ].begehbar) zu += o.f.length;
    const e = { typ, r: o.f[0][0], c: o.f[0][1] }; if (o.wi > 1) e.w = o.wi; if (o.he > 1) e.h = o.he;
    objekte.push(e);
  };
  for (const typ of dinge) if (voll < ziel) stelle(typ);
  for (const typ of misch(dinge)) if (voll < ziel) stelle(typ);
}
function richteStuehle(objekte, g) {
  const wo = new Map(); for (const o of objekte) for (let a = 0; a < (o.h || 1); a++) for (let b = 0; b < (o.w || 1); b++) wo.set([o.r + a, o.c + b].join(), o.typ);
  // Ungedreht liegt die Lehne oben, der Stuhl schaut nach unten
  for (const o of objekte) if (o.typ === 'stuhl') {
    const seiten = [[1, 0, 0], [0, -1, 90], [-1, 0, 180], [0, 1, 270]];
    const s = seiten.find(([a, b]) => ['tisch', 'klavier', 'mischpult', 'werkbank', 'roulette', 'kasse', 'herd'].includes(wo.get([o.r + a, o.c + b].join())) && g[o.r + a][o.c + b] === g[o.r][o.c]);
    o.dreh = s ? s[2] : eins([0, 90, 180, 270]);
  }
}

/* ---------- Türen und Schilder ---------- */
function tueren(g, belegt, k) {
  const n = g.length, kanten = [];
  const offen = (r, c) => !belegt.get([r, c].join());
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (c < n - 1 && g[r][c] !== g[r][c + 1] && offen(r, c) && offen(r, c + 1)) kanten.push([r, c, 'o', g[r][c], g[r][c + 1]]);
    if (r < n - 1 && g[r][c] !== g[r + 1][c] && offen(r, c) && offen(r + 1, c)) kanten.push([r, c, 's', g[r][c], g[r + 1][c]]);
  }
  const chef = Array.from({ length: k }, (_, i) => i), f = (x) => (chef[x] === x ? x : (chef[x] = f(chef[x])));
  const aus = [], paare = new Set();
  for (const [r, c, s, a, b] of misch(kanten)) if (f(a) !== f(b)) { chef[f(a)] = f(b); aus.push([r, c, s]); paare.add([a, b].sort().join()); }
  if (new Set(chef.map((_, i) => f(i))).size > 1) return null;
  for (const [r, c, s, a, b] of misch(kanten)) if (aus.length < k + 1 && !paare.has([a, b].sort().join())) { aus.push([r, c, s]); paare.add([a, b].sort().join()); }
  return aus;
}
function schilder(g, namen, tuer) { // jedes Schild sitzt auf der oberen Wand seines Raums
  const n = g.length, fertig = [];
  const reihen = namen.map((name, id) => ({ id, b: Kunst.schildBreite(name, n) / 100 })).sort((a, b) => b.b - a.b);
  const aus = Array(namen.length);
  const h = 0.2 * Math.max(1, n / 6.5);
  for (const { id, b } of reihen) {
    let best = null;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const start = g[r][c] === id && g[r - 1]?.[c] !== id && !(g[r][c - 1] === id && g[r - 1]?.[c - 1] !== id);
      if (!start) continue;
      let e = c; while (g[r][e + 1] === id && g[r - 1]?.[e + 1] !== id) e++;
      const breite = e + 1 - c, ueber = Math.max(0, b - breite) / 2;
      if (ueber > 0.38) continue;
      for (const t of [0.5, 0.2, 0.8]) {
        let x = ueber ? c + breite / 2 : c + b / 2 + (breite - b) * t;
        x = Math.min(Math.max(x, b / 2 - 0.1), n - b / 2 + 0.1);
        if (fertig.some((q) => Math.abs(q.y - r) < h && Math.abs(q.x - x) < (q.b + b) / 2 + 0.08)) continue;
        const verdeckt = tuer.filter(([tr, tc, s]) => s === 's' && tr === r - 1 && Math.abs(tc + 0.5 - x) < b / 2 + 0.15).length;
        const wert = ueber * 3 + verdeckt * 1.2 + Math.abs(t - 0.5) - breite * 0.05;
        if (!best || wert < best.wert) best = { x, y: r, b, wert };
      }
    }
    if (!best) return null;
    fertig.push(best); aus[id] = [Math.round(best.x * 100) / 100, best.y];
  }
  return aus;
}

/* ---------- Standorte ---------- */
function verteile(g, belegt, ids) {
  const n = g.length;
  for (let v = 0; v < 300; v++) {
    const sp = misch([...Array(n).keys()]);
    const pl = sp.map((c, r) => [r, c]);
    if (pl.some((f) => belegt.get(f.join()))) continue;
    const je = {}; for (const f of pl) (je[g[f[0]][f[1]]] ??= []).push(f);
    const paare = Object.values(je).filter((x) => x.length === 2), mehr = Object.values(je);
    if (!paare.length || mehr.some((x) => x.length > 4)) continue;
    if (n > 5 && mehr.filter((x) => x.length >= 2).length < 2) continue; // falsche Fährte: noch ein Raum mit Gesellschaft
    const tat = misch(eins(paare)), rest = misch(pl.filter((f) => !tat.includes(f)));
    return Object.fromEntries(ids.map((id, i) => [id, i < 2 ? tat[i] : rest[i - 2]]));
  }
  return null;
}

/* ---------- Aussagen ---------- */
const DATIV = { regal: 'einem Regal', tisch: 'einem Tisch', herd: 'einem Herd', pflanze: 'einer Pflanze', werkbank: 'einer Werkbank', klavier: 'einem Klavier', billard: 'einem Billardtisch', aquarium: 'einem Aquarium', statue: 'einer Statue', brunnen: 'einem Brunnen', kiste: 'einer Kiste', fass: 'einem Fass', kamin: 'einem Kamin', vitrine: 'einer Vitrine', baum: 'einem Baum', waschbecken: 'einem Waschbecken', waschmaschine: 'einer Waschmaschine', lampe: 'einer Lampe', kasse: 'einer Kasse', auto: 'einem Auto', boot: 'einem Boot', mischpult: 'einem Mischpult', roulette: 'einem Roulettetisch', grill: 'einem Grill', tresor: 'einem Tresor', kaefig: 'einem Käfig', globus: 'einem Globus', anker: 'einem Anker',
  stuhl: 'einem Stuhl', teppich: 'einem Teppich', bett: 'einem Bett', sofa: 'einem Sofa', bank: 'einer Bank', liegestuhl: 'einem Liegestuhl', pfuetze: 'einer Pfütze', badewanne: 'einer Badewanne', heu: 'einem Heuballen', kissen: 'einem Sitzkissen', podest: 'einem Podest', thron: 'einem Thron', schlitten: 'einem Schlitten', sarg: 'einem Requisitensarg' };
const NOM = (x) => DATIV[x].replace(/^einem /, 'ein ').replace(/^einer /, 'eine ');
const AUF = { stuhl: ['saß', 'auf einem Stuhl'], teppich: ['stand', 'auf einem Teppich'], bett: ['lag', 'auf einem Bett'], sofa: ['saß', 'auf einem Sofa'], bank: ['saß', 'auf einer Bank'], liegestuhl: ['lag', 'auf einem Liegestuhl'], pfuetze: ['stand', 'in einer Pfütze'], badewanne: ['lag', 'in einer Badewanne'], heu: ['saß', 'auf einem Heuballen'], kissen: ['saß', 'auf einem Sitzkissen'], podest: ['stand', 'auf einem Podest'], thron: ['saß', 'auf einem Thron'], schlitten: ['saß', 'auf einem Schlitten'], sarg: ['lag', 'in einem Requisitensarg'] };
const MAENNLICH = 'tisch herd billard brunnen kamin baum roulette stuhl teppich liegestuhl heu grill tresor kaefig globus anker thron schlitten sarg'.split(' ');
const AKK = (x) => (MAENNLICH.includes(x) ? NOM(x).replace('ein ', 'einen ') : NOM(x)); // „es gab einen Herd“
const ZAHL = { 1: 'eine', 2: 'zwei', 3: 'drei', 4: 'vier' };
const weit = (k, wort) => `genau ${ZAHL[k]} ${wort}${k > 1 ? 'n' : ''}`;
const PAARTEXT = {
  raumMit: (x) => [`${x} war im selben Raum wie ich.`, `Ich war mit ${x} in einem Raum.`], nichtRaumMit: (x) => [`${x} war nicht in meinem Raum.`],
  noerdlich: (x) => [`Ich war weiter nördlich als ${x}.`], suedlich: (x) => [`Ich war weiter südlich als ${x}.`], westlich: (x) => [`Ich war weiter westlich als ${x}.`], oestlich: (x) => [`Ich war weiter östlich als ${x}.`],
  reiheUeber: (x, k) => [`Ich war ${weit(k, 'Reihe')} nördlich von ${x}.`], reiheUnter: (x, k) => [`Ich war ${weit(k, 'Reihe')} südlich von ${x}.`],
  spalteLinks: (x, k) => [`Ich war ${weit(k, 'Spalte')} westlich von ${x}.`], spalteRechts: (x, k) => [`Ich war ${weit(k, 'Spalte')} östlich von ${x}.`],
  schraeg: (x) => [`Ich war schräg neben ${x}.`],
};
const gross = (t) => t[0].toUpperCase() + t.slice(1);
const ZUR = (ort) => ort.replace(/^(in|auf|an) der /, 'zur ').replace(/^(im|am|auf dem) /, 'zum ');
const KANTE = { N: 'in der obersten Reihe', S: 'in der untersten Reihe', W: 'in der Spalte ganz links', O: 'in der Spalte ganz rechts' };
const ZONE = { rot: ['Mein Feld hatte eine rote Raute.', 'Ich war auf Rot.'], schwarz: ['Mein Feld hatte eine schwarze Raute.', 'Ich war auf Schwarz.'], dampf: ['Ich war im Dampf.'], licht: ['Ich war im Scheinwerferlicht.'] };
/* Reihenfolge der Sätze und je Art ein oder mehrere Wortlaute */
const TEXT = {
  allein: () => ['Ich war allein im Raum.'], zuMehrt: (k) => [`Wir waren zu ${{ 2: 'zweit', 3: 'dritt', 4: 'viert' }[k]} im Raum.`],
  raum: (x, f) => [`Ich war ${f.raeume[x].in}.`],
  raumOder: (x, f) => { const [a, b] = [...x].map((k) => f.raeume[k].in); return [`Ich war ${a} oder ${b}.`, `${gross(a)} oder ${b}, eins von beiden.`]; },
  nichtRaum: (x, f) => [`${gross(f.raeume[x].in)} war ich nicht.`],
  tuerZu: (x, f) => [`Aus meinem Raum führt eine Tür direkt ${ZUR(f.raeume[x].in)}.`],
  einzigAuf: (x) => [`Nur ich ${AUF[x].join(' ')}, sonst niemand im ganzen Plan.`], auf: (x) => [`Ich ${AUF[x].join(' ')}.`], leer: () => ['Ich stand auf freiem Boden.', 'Ich stand auf freiem Boden, ohne Möbel und Teppich.'],
  raumHat: (x) => [`In meinem Raum gab es ${AKK(x)}.`, `Ich war in einem Raum mit ${DATIV[x]}.`], raumOhne: (x) => [`In meinem Raum gab es k${AKK(x)}.`],
  einzigNeben: (x) => [`Nur ich war direkt neben ${DATIV[x]}, sonst niemand im ganzen Plan.`],
  neben: (x) => [`Ich war direkt neben ${DATIV[x]}.`, `Direkt neben mir war ${NOM(x)}.`], nebenOder: (x) => [`Direkt neben mir war ${x.split('|').map(NOM).join(' oder ')}.`],
  nichtNeben: (x) => [`Direkt neben mir war k${NOM(x)}.`],
  ecke: () => ['Ich war in einer Ecke des Raums.'], tuer: () => ['Ich war direkt an einer Tür.'], kante: (x) => [`Ich war ${KANTE[x]}.`], rand: () => ['Ich war am äußeren Rand des Plans.'],
  reiheMit: (x) => [`In meiner Reihe gab es ${AKK(x)}.`], spalteMit: (x) => [`In meiner Spalte gab es ${AKK(x)}.`],
  zone: (x) => ZONE[x], nichtZone: (x) => [{ dampf: 'Im Dampf war ich nicht.', licht: 'Im Scheinwerferlicht war ich nicht.' }[x]],
  jemandAuf: (x) => [`In meinem Raum ${AUF[x][0]} noch jemand ${AUF[x][1]}.`], jemandNeben: (x) => [`In meinem Raum war noch jemand direkt neben ${DATIV[x]}.`],
  mitMerkmal: (x, f, p) => [`In meinem Raum war ${x === (p.art === 'w' ? 'frau' : 'mann') ? 'noch ' : ''}${{ frau: 'eine Frau', mann: 'ein Mann', brille: 'jemand mit Brille', bart: 'jemand mit Bart', hut: 'jemand mit Kopfbedeckung' }[x]}.`.replace('noch eine', 'noch eine andere').replace('noch ein M', 'noch ein anderer M').replace('war jemand', 'war noch jemand')],
};
const RANG = Object.keys(TEXT);
function satz(fall, p) {
  const rang = (r) => { const i = RANG.indexOf(r[0]); return i < 0 ? 99 : i; };
  const rs = [...p.regeln].sort((a, b) => rang(a) - rang(b)), arten = rs.map((r) => r[0]), hol = (art) => rs.find((r) => r[0] === art)?.[1];
  const ort = arten.includes('raum') && fall.raeume[hol('raum')].in;
  if (ort && arten.includes('auf')) return `Ich ${AUF[hol('auf')][0]} ${ort} ${AUF[hol('auf')][1]}.`;
  if (ort && arten.includes('leer')) return `Ich stand ${ort} auf freiem Boden.`;
  if (ort && arten.includes('allein')) return `Ich war allein ${ort}.`;
  if (ort && arten.includes('zuMehrt')) return `Wir waren zu ${{ 2: 'zweit', 3: 'dritt', 4: 'viert' }[hol('zuMehrt')]} ${ort}.`;
  return rs.map(([art, x, k = 1]) => eins(TEXT[art] ? TEXT[art](x, fall, p) : PAARTEXT[art](fall.personen.find((q) => q.id === x).name, k))).join(' ');
}

/** Alles, was die Person wahrheitsgemäß sagen könnte, mit Gewicht. Orte und Gegenstände sind die Regel,
    Vergleiche mit anderen Personen die Ausnahme. */
function wahreRegeln(fall, p, stufe) {
  const pos = fall.loesungIdx, f = fall.felder[pos[p.id]], aus = [], hart = STUFEN.indexOf(stufe);
  const plus = (g2, ...r) => aus.push({ g: g2, r });
  const verteilt = (g2, art, liste) => liste.forEach((x) => plus(g2 / liste.length, art, x)); // Gewicht je Art, nicht je Gegenstand
  const raeume = Object.keys(fall.raeume), typen = [...new Set(fall.objekte.map((o) => o.typ))];
  plus([4, 3, 2, 1.5][hart], 'raum', f.raum);
  verteilt([0.8, 1.5, 2.5, 3][hart], 'raumOder', raeume.filter((x) => x !== f.raum).map((x) => [x, f.raum].sort().join('')));
  verteilt([2, 2.5, 3, 3][hart], 'raumHat', [...f.inRaum].filter((x) => x !== f.objekt));
  verteilt([0.3, 0.6, 1, 1][hart], 'raumOhne', typen.filter((x) => !f.inRaum.has(x) && raeume.filter((r) => fall.raumHat[r]?.has(x)).length > 1));
  if (f.objekt) plus([4, 4, 3.5, 3][hart], 'auf', f.objekt); else plus([1.5, 1.5, 2, 2][hart], 'leer');
  verteilt([5, 5, 4.5, 4][hart], 'neben', [...f.neben]);
  if (f.ecke) plus(2, 'ecke');
  if (f.tuer) plus(2.2, 'tuer');
  if (f.rand) plus(0.5, 'rand');
  verteilt(0.25, 'reiheMit', [...f.inReihe].filter((x) => !f.neben.has(x)));
  verteilt(0.25, 'spalteMit', [...f.inSpalte].filter((x) => !f.neben.has(x)));
  if (fall.personen.every((q) => q === p || fall.felder[pos[q.id]].raum !== f.raum)) plus([1, 1.5, 2, 2][hart], 'allein');
  // Verneinungen, Türen, Kanten, Zonen
  const blockiert = typen.filter((x) => !OBJEKTE[x].begehbar);
  verteilt([0.6, 0.9, 1.2, 1.2][hart], 'nichtRaum', raeume.filter((x) => x !== f.raum));
  verteilt([0.8, 1.2, 1.5, 1.6][hart], 'nichtNeben', typen.filter((x) => f.inRaum.has(x) && !f.nah.has(x) && f.objekt !== x));
  verteilt([0.6, 1.2, 2, 2.2][hart], 'nebenOder', [...f.neben].flatMap((x) => blockiert.filter((y) => !f.nah.has(y)).map((y) => (zufall() < 0.5 ? `${x}|${y}` : `${y}|${x}`))));
  verteilt([1, 1.5, 2, 2][hart], 'tuerZu', [...f.tuerZu]);
  verteilt(1.6, 'kante', [...f.kante]);
  if (f.zone) plus(2.5, 'zone', f.zone); else if (fall.zonen) plus(1.5, 'nichtZone', Object.keys(fall.zonen)[0]);
  // Der einzige Mensch auf oder neben etwas
  const andere = fall.personen.filter((q) => q !== p), feld = (q) => fall.felder[pos[q.id]];
  if (f.objekt && !andere.some((q) => feld(q).objekt === f.objekt) && fall.objekte.filter((o) => o.typ === f.objekt).length > 1) plus(2.5, 'einzigAuf', f.objekt);
  verteilt(2, 'einzigNeben', [...f.neben].filter((x) => !andere.some((q) => feld(q).nah.has(x)) && fall.felder.filter((h) => h.frei && h.nah.has(x)).length > 3));
  // Andere im selben Raum, ohne Namen. Nie das Opfer.
  const dabei = andere.filter((q) => !q.opfer && feld(q).raum === f.raum);
  if (dabei.length) {
    verteilt(2.5, 'jemandAuf', [...new Set(dabei.map((q) => feld(q).objekt).filter(Boolean))]);
    verteilt(1.5, 'jemandNeben', [...new Set(dabei.flatMap((q) => [...feld(q).neben]))]);
    const ohneHut = fall.personen.some((q) => ['schleife', 'kopfhoerer'].includes(q.bild.hut));
    verteilt(3, 'mitMerkmal', [...new Set(dabei.flatMap(merkmale))].filter((x) => !(x === 'hut' && ohneHut)));
    plus([1.5, 2, 2, 2][hart], 'zuMehrt', dabei.length + 1);
  }
  const bezug = [];
  for (const q of fall.personen) if (q !== p && !q.opfer) {
    const h = fall.felder[pos[q.id]];
    if (hart > 0) for (const k of [2, 3]) for (const art of ['reiheUeber', 'reiheUnter', 'spalteLinks', 'spalteRechts']) if (PAAR[art](f, h, k)) bezug.push({ g: 1, r: [art, q.id, k] });
    for (const art in PAAR) if (PAAR[art](f, h)) bezug.push({ g: { raumMit: 2.5, nichtRaumMit: 0.4, schraeg: 1.2 }[art] || 1, r: [art, q.id] });
  }
  const summe = bezug.reduce((s, x) => s + x.g, 0);
  for (const x of bezug) aus.push({ g: x.g / summe * [2, 2.5, 3, 3.5][hart], r: x.r });
  return aus;
}
const ziehe = (pool) => { let s = pool.reduce((a, x) => a + x.g, 0) * zufall(); for (const x of pool) if ((s -= x.g) <= 0) return x.r; return pool[0].r; };
const LAGE = { noerdlich: 'r', suedlich: 'r', reiheUeber: 'r', reiheUnter: 'r', westlich: 'c', oestlich: 'c', spalteLinks: 'c', spalteRechts: 'c' };
const felderZu = (fall, regeln) => fall.felder.filter((f) => f.frei && regeln.every(([art, x]) => EINZEL[art](f, x))).length;
function vertraeglich(fall, a, b) { // keine doppelt gemoppelten Aussagen
  if (a[0] === b[0] || (PAAR[a[0]] && PAAR[b[0]])) return false; // höchstens ein Bezug auf eine andere Person
  const beide = [a[0], b[0]], hat = (...x) => beide.some((y) => x.includes(y));
  const UNTER = ['allein', 'zuMehrt', 'raumMit', 'nichtRaumMit', 'jemandAuf', 'jemandNeben', 'mitMerkmal'];
  if (beide.every((x) => UNTER.includes(x))) return false;
  if (a[1] === b[1] && beide.some((x) => x.startsWith('einzig'))) return false;
  if (hat('einzigAuf') && hat('auf', 'leer')) return false;
  if (hat('raum', 'raumHat', 'raumOhne', 'raumOder') && hat('raumMit', 'nichtRaumMit')) return false;
  if (beide.filter((x) => /^(raum(Oder|Hat|Ohne)?|nichtRaum|tuerZu)$/.test(x)).length > 1) return false;
  if (EINZEL[a[0]] && EINZEL[b[0]]) { const z2 = felderZu(fall, [a, b]); return z2 < felderZu(fall, [a]) && z2 < felderZu(fall, [b]); } // beide Hälften müssen etwas beitragen
  return true;
}
/** So viele Verdächtige dürfen sich höchstens mit einer anderen Person vergleichen. */
const BESONDERS = ['nichtNeben', 'nichtRaum', 'nebenOder', 'tuerZu', 'kante', 'zone', 'nichtZone', 'einzigAuf', 'einzigNeben', 'jemandAuf', 'jemandNeben', 'mitMerkmal', 'zuMehrt', 'allein'];
const maxBezug = (stufe, n) => (stufe === 'Experte' || n > 7 ? 2 : 1);
/** Rechnet, als gäbe es die Besonderheit des Falls nicht. */
const ohneDreh = (fall, tu) => { const b = fall.besonderheit; fall.besonderheit = null; try { return tu(); } finally { fall.besonderheit = b; } };
function aussagen(fall, stufe, gezielt) { // gezielt: Mehrdeutigkeit schon beim Suchen meiden (gründlicher, aber langsamer)
  const wer = fall.personen.filter((p) => !p.opfer), pools = new Map(wer.map((p) => [p, wahreRegeln(fall, p, stufe)]));
  const neu = (p) => {
    const a = ziehe(pools.get(p));
    for (let v = 0; v < 8 && zufall() < 0.85; v++) { const b = ziehe(pools.get(p)); if (vertraeglich(fall, a, b)) return [a, b]; }
    return [a];
  };
  const maxDirekt = { Leicht: 2, Mittel: 1, Schwer: 0, Experte: 0 }[stufe];
  // Zwei Personen sollen sich nicht gegenseitig dasselbe bestätigen
  const achse = (art) => LAGE[art] || art;
  const spiegel = () => wer.some((p) => p.regeln.some(([art, q]) => {
    const andere = fall.personen.find((x) => x.id === q);
    return andere && andere.regeln.some((r) => r[1] === p.id && (achse(r[0]) === achse(art) || r[0] === 'schraeg' || art === 'schraeg'));
  }));
  // Niemand darf sich auf das Opfer beziehen
  const mitOpfer = () => wer.some((p) => p.regeln.some((r) => r[1] === fall.opfer.id));
  const bezuege = () => wer.filter((p) => p.regeln.some((r) => PAAR[r[0]])).length, erlaubt = maxBezug(stufe, fall.n);
  // Abwechslung: keine Art zu oft, mehrere Arten je Fall, keine zwei gleichen Aussagen
  const eintoenig = () => {
    const z2 = {}, m = wer.length;
    for (const p of wer) for (const r of p.regeln) z2[r[0]] = (z2[r[0]] || 0) + 1;
    const besonders = Object.keys(z2).filter((x) => BESONDERS.includes(x)).length;
    return Object.entries(z2).some(([art, k]) => k > (['raum', 'auf', 'neben'].includes(art) && m > 5 ? 2 : m > 4 && ['raum', 'neben'].includes(art) ? 2 : 1))
      || Object.keys(z2).length < Math.min(7, m + 1) || besonders < (m > 5 ? 3 : 2) || (z2.reiheMit || 0) + (z2.spalteMit || 0) > 1 || new Set(wer.map((p) => JSON.stringify(p.regeln))).size < m;
  };
  for (const p of wer) p.regeln = neu(p);
  let e = Logik.loese(fall), best = null;
  e.zuViel = Math.max(0, bezuege() - erlaubt);
  const mitte = { Leicht: 3, Mittel: 5.2, Schwer: 7.7, Experte: 10.5 }[stufe];
  for (let v = 0; v < 900; v++) {
    const p = eins(wer), alt = p.regeln;
    p.regeln = zufall() < 0.25 && alt.length > 1 ? [eins(alt)] : neu(p);
    const n = Logik.loese(fall);
    const abstand = (x) => (x.rest ? 1000 + x.rest : Math.abs(x.punkte / fall.n - mitte) + Math.max(0, x.direkt - maxDirekt) * 5) + x.zuViel * 3 + (x.mehrdeutig ? 2 : 0) + (x.unnuetz ? 1.5 : 0);
    n.zuViel = Math.max(0, bezuege() - erlaubt);
    n.mehrdeutig = gezielt && !n.rest && n.punkte / fall.n > mitte - 2.5 && Logik.alleLoesungen(fall, 2, true).length > 1;
    n.unnuetz = !n.rest && ohneDreh(fall, () => !Logik.loese(fall).rest);
    if (abstand(n) <= abstand(e) || zufall() < 0.01) e = n; else { p.regeln = alt; continue; }
    if (e.rest || e.direkt > maxDirekt || Logik.einstufen(fall).stufe !== stufe || e.zuViel || e.unnuetz || mitOpfer() || spiegel() || eintoenig()) continue;
    const wert = abstand(e) + wer.reduce((s, q) => s + q.regeln.length, 0) * 0.08 + bezuege() * 0.4;
    // Schon die Aussagen allein dürfen nur eine Aufstellung zulassen, auch ohne die Mörder-Regel
    if ((!best || wert < best.wert) && Logik.alleLoesungen(fall, 2, true).length === 1
      && ohneDreh(fall, () => Logik.alleLoesungen(fall, 2, true).length > 1)) best = { wert, regeln: wer.map((q) => q.regeln) };
    if (best && best.wert < 1.4) break;
  }
  if (!best) return false;
  wer.forEach((p, i) => { p.regeln = best.regeln[i]; });
  return best;
}

/* ---------- Porträts ---------- */
const GRUND = ['#5fa8e0', '#f0a63a', '#5cb89a', '#a9c23f', '#c56bb4', '#e2735a', '#9b86dc', '#e6c84a', '#58c3cf'];
const STOFF = ['#24407f', '#7a1f5c', '#4d6b2f', '#a8452f', '#46526b', '#1f6f63', '#5b3a8c'];
const KLEIDUNG = { 'Kittel': /arzt|Ärzt|Biolog|forscher|Restaurat|Geolog|Kosmetik|Masseur/, 'Latz': /Mechanik|Techniker|Knecht|Bühnenbauer|Küfer|Lackier|Heizer|Hausmeister|Erntehelfer|Bäuerin|Gärtner|Angler|Fischer|Tierpfleger/, 'Anzug': /händler|Portier|Butler|Notar|Diplomat|Intendant|chef|erbe|Autor|Verleger|Gutachter|Zahlmeister|direktor|Spieler|Zauberer|Türsteher|Importeur|Kurator|Enkel|Kapellmeister/ };
const HERKUNFT = [[/^(Amadou|Coumba|Ayo)$/, [4, 5], [0]], [/^(Cihan|Daoud|Cem|Catarina|Dunja|Anwar|Basim|Fotis|Emine|Farid|Ceyda)$/, [2, 3], [0, 1]], [/^(Dev)$/, [3, 4], [0]], [/^(Emi|Daiki)$/, [1], [0]], [/^(Aaliyah|Curtis)$/, [4], [0]]];
const ALT = /rentner|Stammgast|Dauergast|Witwe|Souffleuse|Gräfin|Archivar|Kurgast|Hüttenwirt|Professor|Butler|Bürgermeister|Wanderin|Leihgeber|wärter/;
function portraets(leute) {
  const gruende = misch(GRUND), gesehen = new Set();
  return leute.map(({ name, rolle, art, hut }, i) => {
    const [, hautW, haarW] = HERKUNFT.find(([re]) => re.test(name)) || [0, [0, 0, 1, 1, 2], [0, 1, 2, 3, 4, 4]];
    for (let v = 0; ; v++) {
      const frisuren = art === 'w' ? ['bob', 'pagen', 'lang', 'dutt', 'zoepfe', 'locken', 'seite'] : ['kurz', 'seite', 'stachel', 'glatze', 'kurz', 'locken'];
      if (hautW[0] > 3) frisuren.push('afro', 'afro');
      const b = { haut: eins(hautW), haar: ALT.test(rolle) ? eins([5, 6]) : eins(haarW), frisur: eins(frisuren) };
      if (art === 'm' && zufall() < 0.55) b.bart = eins(['voll', 'schnurr', 'kinn']);
      if (zufall() < 0.3) b.brille = eins(['rund', 'eckig']);
      if (hut) b.hut = hut;
      if (hut && ['dutt', 'stachel', 'afro'].includes(b.frisur)) b.frisur = art === 'w' ? 'lang' : 'kurz';
      b.kleid = KLEIDUNG.Kittel.test(rolle) || hut === 'koch' ? 'kittel' : KLEIDUNG.Latz.test(rolle) ? 'latz' : KLEIDUNG.Anzug.test(rolle) ? 'anzug' : eins(art === 'w' ? ['pulli', 'perlen', 'kragen', 'hemd'] : ['pulli', 'hemd', 'kragen']);
      b.stoff = eins(STOFF);
      b.grund = i === 0 ? '#9aa1b2' : gruende[i - 1];
      const k = b.frisur + b.haar;
      if (gesehen.has(k) && v < 50) continue;
      gesehen.add(k);
      return b;
    }
  });
}

/* ---------- Zonen und Besonderheit ---------- */
function zonen(ge, g, belegt, buchstabe) {
  const n = g.length, aus = {};
  if (!ge.zonen) return null;
  if (ge.zonen === 'schachbrett') { aus.rot = []; aus.schwarz = []; for (let i = 0; i < n * n; i++) aus[(Math.floor(i / n) + i) % 2 ? 'schwarz' : 'rot'].push(i); return aus; }
  const [art, ...raeume] = ge.zonen, set = new Set();
  for (const name of raeume) { // je Raum ein zusammenhängender Fleck aus freien Feldern
    const frei = misch(zellen(g, 'ABCDEFGHI'.indexOf(buchstabe[name])).filter((x) => !belegt.get(x.join()))), soll = Math.max(2, Math.round(frei.length * 0.6)), fleck = [frei[0]];
    while (fleck.length < soll) { const x = frei.find((q) => !fleck.includes(q) && fleck.some((w) => Math.abs(w[0] - q[0]) + Math.abs(w[1] - q[1]) === 1)); if (!x) break; fleck.push(x); }
    for (const [r, c] of fleck) set.add(r * n + c);
  }
  aus[art] = [...set].sort((a, b) => a - b);
  return aus;
}
function besonderheit(ge, buchstabe, alle) {
  const ids = (x) => (x === '*' ? alle : x.map(kennung)), regeln = [];
  const arg = ([art, x]) => [art, art === 'raum' ? buchstabe[x] : art === 'raumOder' ? x.split('|').map((y) => buchstabe[y]).sort().join('') : x];
  for (const [art, a, b, c, d] of ge.dreh.regeln) {
    if (art === 'jeRaum') for (const x of Object.values(buchstabe)) regeln.push(['anzahl', ids(a), ['raum', x], b, c]);
    else if (art === 'anzahl') regeln.push([art, ids(a), arg(b), c, d]);
    else regeln.push([art, ids(a), ...(art === 'getrennt' ? [ids(b)] : b ? [b] : [])]);
  }
  return { titel: ge.dreh.titel, text: ge.dreh.text, regeln };
}

/* ---------- Ein Fall ---------- */
const kennung = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
function erzeuge(ge) {
  saat(ge.id);
  const { n, raeume: R } = ge, k = R.length;
  const leute = ge.leute.map((s) => { const [name, rolle, art, hut] = s.split('|'); return { name, rolle, art, hut, id: kennung(name) }; });
  const bilder = portraets(leute);
  for (let versuch = 1; versuch <= 1000; versuch++) {
    const g = grundriss(n, k, ge);
    if (!g) continue;
    // Räume mit sperrigen Dingen (2 × 2) bekommen die großen Flächen
    const sperrig = (x) => x[3].reduce((s, t) => s + (Kunst.MASS[t] || [1, 1]).reduce((a, b) => a * b), 0) + zufall() * 3;
    const nachFlaeche = [...Array(k).keys()].sort((a, b) => zellen(g, b).length - zellen(g, a).length);
    const zuordnung = Array.from({ length: k }, (_, i) => R.find((x) => x[0] === g.fest[i])), frei = nachFlaeche.filter((i) => !zuordnung[i]);
    const wert = new Map(R.map((x) => [x, sperrig(x)]));
    R.filter((x) => !zuordnung.includes(x)).sort((a, b) => wert.get(b) - wert.get(a)).forEach((x, i) => { zuordnung[frei[i]] = x; });
    const objekte = [], belegt = new Map();
    for (let i = 0; i < k; i++) moebliere(g, i, zuordnung[i][3], objekte, belegt);
    const t = tueren(g, belegt, k); if (!t) continue;
    const s = schilder(g, zuordnung.map((x) => x[0]), t); if (!s) continue;
    richteStuehle(objekte, g);
    const B = 'ABCDEFGHI', buchstabe = Object.fromEntries(zuordnung.map((x, i) => [x[0], B[i]])), zo = zonen(ge, g, belegt, buchstabe);
    const fall = {
      id: ge.id, titel: ge.titel, ort: ge.ort, stufe: ge.stufe, intro: ge.intro,
      besonderheit: besonderheit(ge, buchstabe, leute.slice(1).map((p) => p.id).sort()),
      karte: g.map((z2) => z2.map((x) => B[x]).join('')),
      raeume: Object.fromEntries(zuordnung.map((x, i) => [B[i], { name: x[0], in: x[1], boden: x[2], schild: s[i] }])),
      tueren: t, objekte, ...(zo ? { zonen: zo } : {}),
      personen: leute.map((p, i) => ({ id: p.id, name: p.name, rolle: p.rolle, art: p.art, ...(i ? { motiv: MOTIVE[p.name] } : {}), bild: bilder[i], ...(i === 0 ? { opfer: true } : {}), regeln: [] })),
      loesung: {}, taeter: leute[1].id,
    };
    // Standorte, die zur Besonderheit passen
    const probe = Logik.vorbereiten(structuredClone({ ...fall, loesung: Object.fromEntries(leute.map((p) => [p.id, [0, 0]])) }));
    for (let v = 0; v < 300; v++) {
      const pos = verteile(g, belegt, leute.map((p) => p.id)); if (!pos) break;
      if (Logik.sonderOk(probe, Object.fromEntries(Object.entries(pos).map(([id, [r, c]]) => [id, r * n + c])))) { fall.loesung = pos; break; }
    }
    if (!fall.loesung[leute[0].id]) continue;
    const roh = JSON.stringify(fall);
    Logik.vorbereiten(fall);
    // Verdächtige alphabetisch, Opfer ans Ende
    fall.personen = [...fall.personen.filter((p) => !p.opfer).sort((a, b) => (a.id < b.id ? -1 : 1)), fall.opfer];
    const a = aussagen(fall, ge.stufe, versuch > 20);
    if (!a || Logik.alleLoesungen(fall, 2).length !== 1) continue;
    const aus = JSON.parse(roh);
    aus.personen = fall.personen.map(({ regeln, ...p }) => ({ ...p, aussage: p.opfer ? 'Das Opfer. War mit der Person, die den Mord beging, allein im Raum.' : satz(fall, { ...p, regeln }), regeln }));
    const o = fall.raeume[fall.felder[fall.loesungIdx[fall.opfer.id]].raum].in;
    aus.aufloesung = ge.aufloesung.replace('{Ort}', o[0].toUpperCase() + o.slice(1)).replace('{ort}', o);
    const w = Logik.einstufen(fall);
    console.log(`${ge.stufe.padEnd(8)} ${n}×${n}  ${w.wert.toFixed(1).padStart(4)}  Versuch ${String(versuch).padStart(3)}  ${ge.titel}`);
    return aus;
  }
  throw new Error('Kein Fall gefunden: ' + ge.id);
}

/** Neue Aussagen zu einem vorhandenen Fall. Findet sich nichts Passendes, wird der Fall ganz neu erzeugt. */
function erneuere(alt) {
  saat(alt.id + ':aussagen');
  for (let versuch = 1; versuch <= 60; versuch++) {
    const fall = Logik.vorbereiten(structuredClone(alt));
    for (const p of fall.personen) p.regeln = [];
    if (!aussagen(fall, alt.stufe, true) || Logik.alleLoesungen(fall, 2).length !== 1) continue;
    console.log(`${alt.stufe.padEnd(8)} Plan behalten, Versuch ${versuch}  ${alt.titel}`);
    return { ...alt, personen: alt.personen.map((p, i) => (p.opfer ? p : { ...p, aussage: satz(fall, fall.personen[i]), regeln: fall.personen[i].regeln })) };
  }
  return erzeuge(GESCHICHTEN.find((ge) => ge.id === alt.id));
}

/* Jeder Fall hat seinen eigenen festen Zufall, deshalb rechnen mehrere Fälle gleichzeitig. */
if (!isMainThread) {
  parentPort.on('message', ({ id, alt }) => parentPort.postMessage(alt ? erneuere(alt) : erzeuge(GESCHICHTEN.find((ge) => ge.id === id))));
} else {
  const behalten = process.argv.includes('--aussagen'), nur = process.argv.slice(2).filter((x) => !x.startsWith('--'));
  globalThis.FAELLE = [];
  if (nur.length && existsSync(url(ZIEL))) lade(ZIEL);
  const vorher = new Map(FAELLE.map((f) => [f.id, f]));
  const fertig = new Map(FAELLE.filter((f) => !nur.includes(f.id)).map((f) => [f.id, f]));
  const offen = GESCHICHTEN.map((ge) => ge.id).filter((id) => !fertig.has(id)).reverse(); // schwere zuerst, sie dauern am längsten
  const arbeiter = Math.min(offen.length, 6, Math.max(1, availableParallelism() - 2));
  await Promise.all(Array.from({ length: arbeiter }, () => new Promise((ok, nein) => {
    const w = new Worker(new URL(import.meta.url));
    const weiter = () => { const id = offen.shift(); if (id) w.postMessage({ id, alt: behalten && vorher.get(id) }); else { w.terminate(); ok(); } };
    w.on('message', (f) => { fertig.set(f.id, f); weiter(); });
    w.on('error', nein);
    weiter();
  })));
  const faelle = GESCHICHTEN.map((ge) => fertig.get(ge.id));
  writeFileSync(url(ZIEL), `/* Automatisch erzeugt mit tools/generiere.mjs. Nicht von Hand ändern. */\n(globalThis.FAELLE = globalThis.FAELLE || []).push(\n${faelle.map((f) => JSON.stringify(f)).join(',\n')}\n);\n`);
}
