/* Rätsel-Logik: Regeln auswerten, Lösungen zählen, menschlich nachvollziehbare Hinweise finden.
   Kein DOM – läuft im Browser und in Node (siehe tools/pruefe.mjs). */
(function (root) {
  'use strict';

  // begehbar: Personen dürfen auf dem Feld stehen, sitzen oder liegen.
  const OBJEKTE = {
    regal:     { name: 'Regal',     begehbar: false },
    tisch:     { name: 'Tisch',     begehbar: false },
    herd:      { name: 'Herd',      begehbar: false },
    pflanze:   { name: 'Pflanze',   begehbar: false },
    teleskop:  { name: 'Teleskop',  begehbar: false },
    werkbank:  { name: 'Werkbank',  begehbar: false },
    stuhl:     { name: 'Stuhl',     begehbar: true },
    teppich:   { name: 'Teppich',   begehbar: true },
    bett:      { name: 'Bett',      begehbar: true },
    klavier:   { name: 'Klavier',   begehbar: false },
    billard:   { name: 'Billardtisch', begehbar: false },
    aquarium:  { name: 'Aquarium',  begehbar: false },
    statue:    { name: 'Statue',    begehbar: false },
    brunnen:   { name: 'Brunnen',   begehbar: false },
    kiste:     { name: 'Kiste',     begehbar: false },
    fass:      { name: 'Fass',      begehbar: false },
    kamin:     { name: 'Kamin',     begehbar: false },
    vitrine:   { name: 'Vitrine',   begehbar: false },
    baum:      { name: 'Baum',      begehbar: false },
    waschbecken: { name: 'Waschbecken', begehbar: false },
    waschmaschine: { name: 'Waschmaschine', begehbar: false },
    lampe:     { name: 'Lampe',     begehbar: false },
    kasse:     { name: 'Kasse',     begehbar: false },
    auto:      { name: 'Auto',      begehbar: false },
    boot:      { name: 'Boot',      begehbar: false },
    mischpult: { name: 'Mischpult', begehbar: false },
    roulette:  { name: 'Roulettetisch', begehbar: false },
    sofa:      { name: 'Sofa',      begehbar: true },
    bank:      { name: 'Bank',      begehbar: true },
    liegestuhl: { name: 'Liegestuhl', begehbar: true },
    pfuetze:   { name: 'Pfütze',    begehbar: true },
    badewanne: { name: 'Badewanne', begehbar: true },
    heu:       { name: 'Heuballen', begehbar: true },
    kissen:    { name: 'Sitzkissen', begehbar: true },
    podest:    { name: 'Podest',    begehbar: true },
    grill:     { name: 'Grill',     begehbar: false },
    tresor:    { name: 'Tresor',    begehbar: false },
    kaefig:    { name: 'Käfig',     begehbar: false },
    globus:    { name: 'Globus',    begehbar: false },
    anker:     { name: 'Anker',     begehbar: false },
    thron:     { name: 'Thron',     begehbar: true },
    schlitten: { name: 'Schlitten', begehbar: true },
    sarg:      { name: 'Requisitensarg', begehbar: true },
  };

  // Markierte Felder, die es nur in einzelnen Fällen gibt (fall.zonen: Zone -> Feldnummern).
  const ZONEN = {
    rot:     { name: 'Rotes Feld', info: 'Raute in der Ecke' },
    schwarz: { name: 'Schwarzes Feld', info: 'Raute in der Ecke' },
    dampf:   { name: 'Dampf', info: 'weiß verhülltes Feld' },
    licht:   { name: 'Scheinwerferlicht', info: 'gelb leuchtendes Feld' },
  };

  const NACHBARN = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const spalte = (c) => String.fromCharCode(65 + c);

  /** Ergänzt einen Fall um Nachschlage-Tabellen. Felder werden als Index r*n+c geführt. */
  function vorbereiten(fall) {
    if (fall.felder) return fall;
    const n = fall.karte.length;
    fall.n = n;
    fall.felder = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      fall.felder.push({ i: r * n + c, r, c, raum: fall.karte[r][c], objekt: null, frei: true,
        rand: r === 0 || c === 0 || r === n - 1 || c === n - 1,
        kante: (r === 0 ? 'N' : r === n - 1 ? 'S' : '') + (c === 0 ? 'W' : c === n - 1 ? 'O' : ''), zone: null, tuerZu: new Set() });
    }
    for (const x in fall.zonen || {}) for (const i of fall.zonen[x]) fall.felder[i].zone = x;
    fall.raumTuer = {}; // Raum -> Räume, in die eine Tür führt
    for (const [r, c, s] of fall.tueren || []) {
      const a = fall.karte[r][c], b = s === 'o' ? fall.karte[r][c + 1] : fall.karte[r + 1][c];
      (fall.raumTuer[a] ??= new Set()).add(b); (fall.raumTuer[b] ??= new Set()).add(a);
    }
    fall.raumHat = {}; // Raum -> Menge der Gegenstände darin
    for (const o of fall.objekte) {
      for (let r = o.r; r < o.r + (o.h || 1); r++) for (let c = o.c; c < o.c + (o.w || 1); c++) {
        const f = fall.felder[r * n + c];
        f.objekt = o.typ;
        f.stueck = o;
        (fall.raumHat[f.raum] ??= new Set()).add(o.typ);
        f.frei = OBJEKTE[o.typ].begehbar;
      }
    }
    for (const f of fall.felder) {
      // Wer selbst auf einer Bank sitzt, sagt nicht „neben einer Bank“, auch wenn daneben noch eine steht.
      // Das gilt für „neben“, „Reihe“ und „Spalte“. nah, nahReihe, nahSpalte zählen großzügig alles mit (siehe WEIT).
      const fremd = (g) => g.objekt && g.objekt !== f.objekt;
      f.neben = new Set();
      f.nah = new Set();
      const wand = NACHBARN.map(([dr, dc]) => {
        const g = fall.karte[f.r + dr]?.[f.c + dc] && fall.felder[(f.r + dr) * n + f.c + dc];
        if (!g || g.raum !== f.raum) return true;
        if (fremd(g)) f.neben.add(g.objekt);
        if (g.objekt) f.nah.add(g.objekt);
        return false;
      });
      f.ecke = (wand[0] || wand[1]) && (wand[2] || wand[3]);
      f.tuer = (fall.tueren || []).some(([r, c, s]) => (f.r === r && f.c === c) || (s === 'o' ? f.r === r && f.c === c + 1 : f.r === r + 1 && f.c === c));
      f.inRaum = fall.raumHat[f.raum] || new Set();
      f.tuerZu = fall.raumTuer[f.raum] || new Set();
      f.inReihe = new Set(fall.felder.filter((g) => g.r === f.r && fremd(g)).map((g) => g.objekt));
      f.inSpalte = new Set(fall.felder.filter((g) => g.c === f.c && fremd(g)).map((g) => g.objekt));
      f.nahReihe = new Set(fall.felder.filter((g) => g.r === f.r && g !== f && g.objekt).map((g) => g.objekt));
      f.nahSpalte = new Set(fall.felder.filter((g) => g.c === f.c && g !== f && g.objekt).map((g) => g.objekt));
    }
    fall.opfer = fall.personen.find((p) => p.opfer);
    fall.loesungIdx = {};
    for (const id in fall.loesung) fall.loesungIdx[id] = fall.loesung[id][0] * n + fall.loesung[id][1];
    return fall;
  }

  // Regeln: Listen der Form [art, argument]. Personenbezogene Arten nennen eine andere Person.
  const EINZEL = {
    raum: (f, x) => f.raum === x,
    auf: (f, x) => f.objekt === x,
    neben: (f, x) => f.neben.has(x),
    rand: (f) => f.rand,
    raumOder: (f, x) => x.includes(f.raum), // x: Kürzel mehrerer Räume, z. B. 'AC'
    raumHat: (f, x) => f.inRaum.has(x),
    raumOhne: (f, x) => !f.inRaum.has(x),
    leer: (f) => !f.objekt,
    ecke: (f) => f.ecke,
    tuer: (f) => f.tuer,
    reiheMit: (f, x) => f.inReihe.has(x),
    spalteMit: (f, x) => f.inSpalte.has(x),
    nichtRaum: (f, x) => f.raum !== x,
    nichtNeben: (f, x) => !f.nah.has(x),
    nebenOder: (f, x) => x.split('|').some((y) => f.neben.has(y)), // z. B. 'regal|tisch'
    kante: (f, x) => f.kante.includes(x), // N, S, W, O: äußerste Reihe oder Spalte
    tuerZu: (f, x) => f.tuerZu.has(x),
    zone: (f, x) => f.zone === x,
    nichtZone: (f, x) => f.zone !== x,
  };
  // Großzügige Lesart: auf einer Bank und zugleich neben einer Bank zählt mit. Auch so darf nur eine Aufstellung passen.
  const WEIT = { ...EINZEL,
    neben: (f, x) => f.nah.has(x),
    reiheMit: (f, x) => f.nahReihe.has(x),
    spalteMit: (f, x) => f.nahSpalte.has(x),
    nichtNeben: (f, x) => !f.neben.has(x),
    nebenOder: (f, x) => x.split('|').some((y) => f.nah.has(y)),
  };
  const PAAR = {
    raumMit: (f, g) => f.raum === g.raum,
    nichtRaumMit: (f, g) => f.raum !== g.raum,
    noerdlich: (f, g) => f.r < g.r,
    suedlich: (f, g) => f.r > g.r,
    westlich: (f, g) => f.c < g.c,
    oestlich: (f, g) => f.c > g.c,
    reiheUeber: (f, g, k = 1) => f.r === g.r - k,
    reiheUnter: (f, g, k = 1) => f.r === g.r + k,
    spalteLinks: (f, g, k = 1) => f.c === g.c - k,
    spalteRechts: (f, g, k = 1) => f.c === g.c + k,
    schraeg: (f, g) => Math.abs(f.r - g.r) === 1 && Math.abs(f.c - g.c) === 1,
  };
  /* Regeln, für die man auch die anderen kennen muss:
     allein               niemand sonst im Raum
     zuMehrt k            insgesamt k Personen im Raum
     einzigAuf x, einzigNeben x   die Person ist auf bzw. neben x, sonst niemand im ganzen Plan
     jemandAuf x, jemandNeben x, mitMerkmal m   im selben Raum ist noch jemand auf bzw. neben x oder mit dem Merkmal m */
  const JEMAND = {
    jemandAuf: (q, g, x) => g.objekt === x,
    jemandNeben: (q, g, x) => g.nah.has(x),
    mitMerkmal: (q, g, x) => merkmale(q).includes(x),
  };
  const EINZIG = { einzigAuf: 'auf', einzigNeben: 'neben' };
  /** Was man einer Person ansieht. */
  function merkmale(p) {
    const b = p.bild || {}, aus = [];
    if (p.art) aus.push(p.art === 'w' ? 'frau' : 'mann');
    for (const m of ['hut', 'brille', 'bart']) if (b[m]) aus.push(m);
    return aus;
  }

  /* Besonderheit eines Falls: fall.besonderheit = { titel, text, regeln }. Sie gilt nur für Verdächtige, nie für das Opfer.
     ['anzahl', ids, [art, arg], min, max]   so viele der Personen erfüllen die Einzelregel
     ['folge', ids, art]                     jede Person steht zur vorigen im Verhältnis art (z. B. 'suedlich')
     ['getrennt', idsA, idsB]                niemand aus A ist mit jemandem aus B in einem Raum
     ['zusammen', ids]                       alle im selben Raum */
  const sonder = (fall) => fall.besonderheit?.regeln || [];
  const zahlen = (fall) => sonder(fall).filter((x) => x[0] === 'anzahl');
  /** Besonderheiten zwischen je zwei Personen als [p, art, q]. */
  function paare(fall) {
    const aus = [];
    for (const [art, a, b] of sonder(fall)) {
      if (art === 'folge') for (let i = 1; i < a.length; i++) aus.push([a[i], b, a[i - 1]]);
      if (art === 'zusammen') for (let i = 1; i < a.length; i++) aus.push([a[i], 'raumMit', a[0]]);
      if (art === 'getrennt') for (const p of a) for (const q of b) aus.push([p, 'nichtRaumMit', q]);
    }
    return aus;
  }
  /** Passt die Besonderheit zu den bisherigen Positionen? */
  function sonderOk(fall, pos, einzel = EINZEL) {
    for (const [p, art, q] of paare(fall)) if (p in pos && q in pos && !PAAR[art](fall.felder[pos[p]], fall.felder[pos[q]])) return false;
    for (const [, ids, [art, arg], min, max] of zahlen(fall)) {
      let ja = 0, offen = 0;
      for (const id of ids) if (!(id in pos)) offen++; else if (einzel[art](fall.felder[pos[id]], arg)) ja++;
      if (ja > max || ja + offen < min) return false;
    }
    return true;
  }

  /** Mörder-Regel: Im Raum des Opfers ist genau eine weitere Person. Liefert deren id oder null. */
  function taeterVon(fall, pos) {
    const raum = fall.felder[pos[fall.opfer.id]].raum;
    const da = fall.personen.filter((p) => !p.opfer && fall.felder[pos[p.id]].raum === raum);
    return da.length === 1 ? da[0].id : null;
  }

  /** Gilt die Regel? Aussagen über noch nicht platzierte Personen gelten vorläufig als erfüllt. */
  function regelOk(fall, pos, id, [art, arg, k], einzel = EINZEL) {
    const f = fall.felder[pos[id]];
    if (einzel[art]) return einzel[art](f, arg);
    if (art === 'allein') return fall.personen.every((q) => q.id === id || !(q.id in pos) || fall.felder[pos[q.id]].raum !== f.raum);
    if (EINZIG[art]) {
      return einzel[EINZIG[art]](f, arg) && !fall.personen.some((q) => q.id !== id && q.id in pos && !(q.opfer && einzel === WEIT) && EINZEL[EINZIG[art]](fall.felder[pos[q.id]], arg));
    }
    if (JEMAND[art]) return fall.personen.some((q) => q.id !== id && (!(q.id in pos) || (fall.felder[pos[q.id]].raum === f.raum && JEMAND[art](q, fall.felder[pos[q.id]], arg))));
    if (art === 'zuMehrt') {
      let da = 0, offen = 0;
      for (const q of fall.personen) if (!(q.id in pos)) offen++; else if (fall.felder[pos[q.id]].raum === f.raum && !(q.opfer && einzel === WEIT)) da++;
      const o = fall.opfer.id, mit = einzel === WEIT && o in pos && fall.felder[pos[o]].raum === f.raum ? 1 : 0; // großzügig: das Opfer darf mitzählen oder nicht
      return da <= arg && da + mit + offen >= arg;
    }
    if (!PAAR[art]) throw new Error('Unbekannte Regel: ' + art);
    return !(arg in pos) || PAAR[art](f, fall.felder[pos[arg]], k);
  }
  const regelnOk = (fall, pos, einzel) => sonderOk(fall, pos, einzel) && fall.personen.every((p) => !(p.id in pos) || p.regeln.every((r) => regelOk(fall, pos, p.id, r, einzel)));

  /** Alle Lösungen per vollständiger Suche, unabhängig von den Schlüssen unten (bricht bei max ab).
      nurAussagen: ohne die Mörder-Regel und in der großzügigen Lesart, also alle Aufstellungen,
      die irgendwie zu Reihen, Spalten und Aussagen passen. */
  function alleLoesungen(fall, max = 50, nurAussagen = false) {
    vorbereiten(fall);
    const einzel = nurAussagen ? WEIT : EINZEL;
    const start = startKandidaten(fall, einzel);
    const treffer = [], pos = {}, rs = new Set(), cs = new Set(), offen = new Set(fall.personen.map((p) => p.id));
    (function suche() {
      if (treffer.length >= max) return;
      if (!offen.size) {
        if (nurAussagen || taeterVon(fall, pos)) treffer.push({ ...pos });
        return;
      }
      // Immer mit der Person weitermachen, die am wenigsten Möglichkeiten hat
      let wer = null, wo = null;
      for (const id of offen) {
        const m = [];
        for (const i of start[id]) {
          const f = fall.felder[i];
          if (rs.has(f.r) || cs.has(f.c)) continue;
          pos[id] = i;
          if (regelnOk(fall, pos, einzel)) m.push(i);
        }
        delete pos[id];
        if (!m.length) return;
        if (!wo || m.length < wo.length) { wer = id; wo = m; }
      }
      offen.delete(wer);
      for (const i of wo) {
        const f = fall.felder[i];
        rs.add(f.r); cs.add(f.c); pos[wer] = i;
        suche();
        rs.delete(f.r); cs.delete(f.c); delete pos[wer];
      }
      offen.add(wer);
    })();
    return treffer;
  }

  function startKandidaten(fall, einzel = EINZEL) {
    const kand = {}, fest = zahlen(fall).filter(([, ids, , min, max]) => !max || min === ids.length); // gilt für alle oder keinen der Genannten
    for (const p of fall.personen) {
      kand[p.id] = new Set(fall.felder.filter((f) => f.frei &&
        fest.every(([, ids, [art, arg], , max]) => !ids.includes(p.id) || einzel[art](f, arg) === max > 0) &&
        p.regeln.every(([art, arg]) => (EINZIG[art] ? einzel[EINZIG[art]](f, arg) : !einzel[art] || einzel[art](f, arg)))).map((f) => f.i));
    }
    return kand;
  }

  /** Löst schrittweise mit einfachen Schlüssen, ohne zu raten.
      gesetzt: bereits (richtig) platzierte Personen. schritte: [{id, feld, grund}] in Reihenfolge,
      punkte: gewichteter Aufwand, rest: noch offene Möglichkeiten. */
  function loese(fall, gesetzt = {}) {
    vorbereiten(fall);
    const F = fall.felder, n = fall.n, P = fall.personen;
    const kand = startKandidaten(fall);
    const fertig = new Set(), schritte = [], titel = fall.besonderheit?.titel;
    const bezuege = [...P.flatMap((p) => p.regeln.filter(([art]) => PAAR[art]).map(([art, q, k]) => [p.id, art, q, k, true])), ...paare(fall)];
    const name = (id) => P.find((p) => p.id === id).name;
    for (const id in gesetzt) kand[id] = new Set([gesetzt[id]]);

    // Entfernt Kandidaten; true, wenn sich etwas geändert hat.
    const filtern = (id, ok) => {
      let neu = false;
      for (const i of [...kand[id]]) if (!ok(F[i])) { kand[id].delete(i); neu = true; }
      return neu;
    };
    const melden = (grund) => {
      for (const p of P) if (!fertig.has(p.id) && kand[p.id].size === 1) {
        fertig.add(p.id);
        const feld = [...kand[p.id]][0];
        if (!(p.id in gesetzt)) schritte.push({ id: p.id, feld, grund: typeof grund === 'function' ? grund(p) : grund });
      }
    };
    const linien = [];
    for (let k = 0; k < n; k++) {
      linien.push({ txt: `Reihe ${k + 1}`, hat: (f) => f.r === k });
      linien.push({ txt: `Spalte ${spalte(k)}`, hat: (f) => f.c === k });
    }

    const raumSicher = (id) => {
      const rs = new Set([...kand[id]].map((i) => F[i].raum));
      return rs.size === 1 ? [...rs][0] : null;
    };
    const opfer = fall.opfer.id;

    // [Gewicht, Schluss]; leichte Schlüsse kommen zuerst dran
    const regeln = [
      // Belegte Reihen und Spalten streichen
      [1, () => {
        for (const a of fertig) for (const p of P) if (p.id !== a) {
          const fa = F[[...kand[a]][0]];
          if (filtern(p.id, (f) => f.r !== fa.r && f.c !== fa.c)) {
            melden(`Reihe und Spalte von ${name(a)} sind vergeben. Damit bleibt für ${name(p.id)} nur ein Feld.`);
            return true;
          }
        }
      }],
      // Aussagen über andere Personen
      [2, () => {
        for (const [id, art, q, k, eigen] of bezuege) {
          const p = P.find((x) => x.id === id), passt = (f, g) => f.r !== g.r && f.c !== g.c && PAAR[art](f, g, k);
          const a = filtern(p.id, (f) => [...kand[q]].some((j) => passt(f, F[j])));
          const b = filtern(q, (g) => [...kand[p.id]].some((i) => passt(F[i], g)));
          if (a || b) { melden(eigen ? `Die Aussage von ${name(p.id)} über ${name(q)} hilft weiter.` : `„${titel}“: Vergleiche ${name(p.id)} und ${name(q)}.`); return true; }
        }
      }],
      // „Nur ich saß auf einem Stuhl“
      [2, () => {
        for (const p of P) for (const [art, x] of p.regeln) if (EINZIG[art]) {
          let neu = false;
          for (const q of P) if (q !== p && !q.opfer && filtern(q.id, (f) => !EINZEL[EINZIG[art]](f, x))) neu = true;
          if (neu) { melden(`${name(p.id)} war die einzige Person ${art === 'einzigAuf' ? 'auf' : 'neben'} einem solchen Gegenstand (${OBJEKTE[x].name}). Alle anderen fallen dort weg.`); return true; }
        }
      }],
      // Besonderheit mit einer Anzahl
      [3, () => {
        for (const [, ids, [art, arg], min, max] of zahlen(fall)) {
          const passt = (f) => EINZEL[art](f, arg);
          const sicher = ids.filter((id) => [...kand[id]].every((i) => passt(F[i])));
          const denkbar = ids.filter((id) => [...kand[id]].some((i) => passt(F[i])));
          let neu = false;
          if (sicher.length === max) for (const id of denkbar) if (!sicher.includes(id) && filtern(id, (f) => !passt(f))) neu = true;
          if (neu) { melden(`„${titel}“: Diese Plätze sind schon alle vergeben, die übrigen Personen waren woanders.`); return true; }
          if (denkbar.length === min) for (const id of denkbar) if (filtern(id, passt)) neu = true;
          if (neu) { melden(`„${titel}“: Nur noch ${denkbar.map(name).join(', ').replace(/, ([^,]*)$/, ' und $1')} ${denkbar.length > 1 ? 'kommen' : 'kommt'} dafür infrage.`); return true; }
        }
      }],
      // „In meinem Raum war noch jemand, der …“
      [3, () => {
        for (const p of P) for (const [art, x] of p.regeln) if (JEMAND[art]) {
          const kann = (q, f) => q !== p && [...kand[q.id]].some((j) => F[j].raum === f.raum && F[j].r !== f.r && F[j].c !== f.c && JEMAND[art](q, F[j], x));
          let neu = filtern(p.id, (f) => P.some((q) => kann(q, f)));
          const raum = raumSicher(p.id);
          if (raum) {
            const wer = P.filter((q) => q !== p && [...kand[q.id]].some((j) => F[j].raum === raum && JEMAND[art](q, F[j], x)));
            if (wer.length === 1 && filtern(wer[0].id, (g) => g.raum === raum && JEMAND[art](wer[0], g, x))) neu = true;
          }
          if (neu) { melden(`${name(p.id)} beschreibt noch jemanden im selben Raum. Das passt nur an wenigen Stellen.`); return true; }
        }
      }],
      // „Wir waren zu dritt“
      [3, () => {
        for (const p of P) for (const [art, x] of p.regeln) if (art === 'zuMehrt') {
          const da = (raum) => P.filter((q) => q !== p && raumSicher(q.id) === raum), kann = (raum) => P.filter((q) => q !== p && [...kand[q.id]].some((j) => F[j].raum === raum));
          let neu = filtern(p.id, (f) => da(f.raum).length < x && kann(f.raum).length >= x - 1);
          const raum = raumSicher(p.id);
          if (raum) {
            const d = da(raum), k = kann(raum);
            if (d.length === x - 1) { for (const q of k) if (!d.includes(q) && filtern(q.id, (f) => f.raum !== raum)) neu = true; }
            else if (k.length === x - 1) for (const q of k) if (filtern(q.id, (f) => f.raum === raum)) neu = true;
          }
          if (neu) { melden(`Im Raum von ${name(p.id)} waren genau ${x} Personen. Zähle nach, wer dort sein kann.`); return true; }
        }
      }],
      // „Allein im Raum“
      [2, () => {
        for (const p of P) if (p.regeln.some((x) => x[0] === 'allein')) {
          const raum = raumSicher(p.id);
          let neu = false;
          for (const q of P) if (q !== p) {
            if (raum && filtern(q.id, (f) => f.raum !== raum)) neu = true;
            const rq = raumSicher(q.id);
            if (rq && filtern(p.id, (f) => f.raum !== rq)) neu = true;
          }
          if (neu) { melden(`${name(p.id)} war allein im Raum. Das schließt Felder aus.`); return true; }
        }
      }],
      // In einer Reihe/Spalte kann nur noch eine Person stehen
      [3, () => {
        for (const l of linien) {
          const wer = P.filter((p) => [...kand[p.id]].some((i) => l.hat(F[i])));
          if (wer.length === 1 && filtern(wer[0].id, l.hat)) {
            melden(`In ${l.txt} kann nur noch ${name(wer[0].id)} stehen.`);
            return true;
          }
        }
      }],
      // Eine Person belegt sicher eine Reihe/Spalte, auch wenn das Feld noch offen ist
      [4, () => {
        for (const l of linien) for (const p of P) {
          if ([...kand[p.id]].every((i) => l.hat(F[i]))) {
            let neu = false;
            for (const q of P) if (q !== p && filtern(q.id, (f) => !l.hat(f))) neu = true;
            if (neu) { melden(`${name(p.id)} steht sicher in ${l.txt}. Niemand sonst kann dort sein.`); return true; }
          }
        }
      }],
      // Mörder-Regel: genau eine Person beim Opfer
      [5, () => {
        const andere = P.filter((p) => !p.opfer);
        let neu = filtern(opfer, (f) => andere.filter((p) => raumSicher(p.id) === f.raum).length <= 1
          && andere.some((p) => [...kand[p.id]].some((i) => F[i].raum === f.raum && F[i].r !== f.r && F[i].c !== f.c)));
        const raum = raumSicher(opfer);
        if (raum) {
          const da = andere.find((p) => raumSicher(p.id) === raum);
          if (da) { for (const q of andere) if (q !== da && filtern(q.id, (f) => f.raum !== raum)) neu = true; }
          else {
            const m = andere.filter((p) => [...kand[p.id]].some((i) => F[i].raum === raum));
            if (m.length === 1 && filtern(m[0].id, (f) => f.raum === raum)) neu = true;
          }
        }
        if (neu) { melden(`${name(opfer)} war mit genau einer Person allein im Raum. Das schließt Felder aus.`); return true; }
      }],
      // Zwei Personen teilen sich zwei Reihen oder zwei Spalten
      [6, () => {
        for (const art of ['r', 'c']) {
          const menge = P.map((p) => [p, new Set([...kand[p.id]].map((i) => F[i][art]))]).filter(([, m]) => m.size === 2);
          for (let a = 0; a < menge.length; a++) for (let b = a + 1; b < menge.length; b++) {
            const [p, m] = menge[a], [q, k] = menge[b];
            if ([...m].some((x) => !k.has(x))) continue;
            let neu = false;
            for (const x of P) if (x !== p && x !== q && filtern(x.id, (f) => !m.has(f[art]))) neu = true;
            const [u, v] = [...m].sort((x, y) => x - y).map((x) => (art === 'r' ? x + 1 : spalte(x)));
            if (neu) { melden(`${name(p.id)} und ${name(q.id)} belegen zusammen die ${art === 'r' ? 'Reihen' : 'Spalten'} ${u} und ${v}.`); return true; }
          }
        }
      }],
    ];

    let punkte = 0;
    melden((p) => `Für ${p.name} lässt die eigene Aussage nur ein Feld zu.`);
    const direkt = schritte.length;
    weiter: while (fertig.size < P.length) {
      for (const [gewicht, schluss] of regeln) if (schluss()) { punkte += gewicht; continue weiter; }
      break;
    }
    return { schritte, punkte, direkt, rest: P.reduce((sum, p) => sum + kand[p.id].size, 0) - P.length };
  }
  const schluesse = (fall, gesetzt) => loese(fall, gesetzt).schritte;

  /** Schwierigkeit: Denkaufwand pro Person, unabhängig von der Plangröße. */
  const STUFEN = ['Leicht', 'Mittel', 'Schwer', 'Experte'];
  const GRENZEN = [4, 6.5, 9]; // Punkte pro Person, ab denen die nächste Stufe beginnt
  function einstufen(fall) {
    const wert = loese(fall).punkte / fall.personen.length;
    return { wert, stufe: STUFEN[GRENZEN.filter((g) => wert >= g).length] };
  }

  root.Logik = { OBJEKTE, ZONEN, JEMAND, EINZIG, merkmale, sonderOk, EINZEL, PAAR, vorbereiten, alleLoesungen, startKandidaten, loese, schluesse, einstufen, STUFEN, regelnOk, taeterVon, spalte };
})(globalThis);
