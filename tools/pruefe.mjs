// Prüft alle Fälle: node tools/pruefe.mjs   (mit -v samt Lösungsweg, verrät also alles)
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
const url = (p) => new URL('../' + p, import.meta.url);
const lade = (p) => vm.runInThisContext(readFileSync(url(p), 'utf8'), p);
lade('js/logic.js'); lade('js/art.js');
for (const d of readdirSync(url('js/faelle/')).sort()) if (d.endsWith('.js')) lade('js/faelle/' + d);
const laut = process.argv.includes('-v');
const seite = readFileSync(url('index.html'), 'utf8'), sw = readFileSync(url('sw.js'), 'utf8');
let fehler = 0;
const namen = new Map();
const melde = (t) => { console.log('   FEHLER ' + t); fehler++; };
for (const d of readdirSync(url('js/faelle/'))) if (!seite.includes(d) || !sw.includes(d)) melde(`${d} fehlt in index.html oder sw.js`);
if (new Set(FAELLE.map((f) => f.id)).size !== FAELLE.length) melde('doppelte Fall-ID');
for (const fall of FAELLE) {
  Logik.vorbereiten(fall);
  const { n, felder, personen, loesungIdx } = fall;
  const ort = (i) => Logik.spalte(felder[i].c) + (felder[i].r + 1);
  const l = Logik.alleLoesungen(fall, 3), w = Logik.einstufen(fall), s = Logik.schluesse(fall);
  console.log(`${w.stufe.padEnd(8)} ${n}×${n}  ${w.wert.toFixed(1).padStart(4)}  ${fall.titel}`);
  const pruef = (ok, t) => { if (!ok) melde(t); };
  pruef(l.length === 1, `nicht eindeutig (${l.length} Lösungen)`);
  pruef(Logik.alleLoesungen(fall, 2, true).length === 1, 'Aussagen allein lassen mehrere Aufstellungen zu');
  pruef(l[0] && personen.every((p) => l[0][p.id] === loesungIdx[p.id]), 'Lösung passt nicht zu den Falldaten');
  pruef(Logik.taeterVon(fall, loesungIdx) === fall.taeter, 'falscher Täter');
  pruef(s.length === n && s.every((x) => x.feld === loesungIdx[x.id]), `nicht ohne Raten lösbar (${s.length}/${n})`);
  pruef(w.stufe === fall.stufe, `Stufe ist ${w.stufe}, angegeben ${fall.stufe}`);
  pruef(personen.length === n && fall.karte.length === n && fall.karte.every((z) => z.length === n), 'Größe passt nicht');
  pruef(personen.map((p) => p.name[0]).join('') === 'ABCDEFGH'.slice(0, n - 1) + 'O' && fall.opfer === personen[n - 1], 'Vornamen müssen mit A, B, C … beginnen, das Opfer mit O und zuletzt');
  for (const p of personen) pruef(/^\p{L}+$/u.test(p.name), `${p.name}: nur Vornamen, keine Nachnamen`);
  for (const p of personen) { pruef(!namen.has(p.name), `Vorname ${p.name} kommt schon in „${namen.get(p.name)}“ vor`); namen.set(p.name, fall.titel); }
  pruef(fall.objekte.every((o) => Logik.OBJEKTE[o.typ] && Kunst.ZEICHNE[o.typ]), 'unbekannter Gegenstand');
  pruef(Object.values(fall.raeume).every((r) => Kunst.BOEDEN[r.boden]), 'unbekannter Boden');
  pruef(personen.every((p) => p.aussage && !/undefined|\{/.test(p.aussage + Kunst.figur(p))), 'Aussage oder Porträt fehlerhaft');
  for (const p of personen) if (!p.opfer) pruef(!p.aussage.includes(fall.opfer.name) && !p.regeln.some((x) => x[1] === fall.opfer.id), `Aussage von ${p.name} bezieht sich auf das Opfer`);
  const bezug = (p) => p.regeln.filter((x) => Logik.PAAR[x[0]]).length, arten = new Set(personen.flatMap((p) => p.regeln.map((x) => x[0])));
  pruef(personen.filter(bezug).length <= (n > 7 || fall.stufe === 'Experte' ? 2 : 1) && personen.every((p) => bezug(p) < 2), 'zu viele Vergleiche mit anderen Personen');
  pruef(arten.size >= Math.min(7, n) && new Set(personen.map((p) => p.aussage)).size === n, 'Aussagen zu eintönig');
  for (const p of personen) for (const [art, x] of p.regeln) if (/^(neben|reiheMit|spalteMit|raumHat)$/.test(art)) pruef(felder[loesungIdx[p.id]].objekt !== x, `${p.name} ist selbst auf dem Gegenstand, den die Aussage daneben nennt`);
  // Besonderheit: wahr, nötig, nur über Verdächtige. Motive: alle Verdächtigen, keine Ortsangaben.
  const b = fall.besonderheit;
  pruef(b?.titel && b.text && b.regeln.length && Logik.sonderOk(fall, loesungIdx), 'Besonderheit fehlt oder stimmt nicht');
  pruef(!JSON.stringify(b).includes(fall.opfer.id) && !b.text.includes(fall.opfer.name), 'Besonderheit bezieht sich auf das Opfer');
  fall.besonderheit = null; pruef(Logik.alleLoesungen(fall, 2, true).length > 1, 'Fall ist auch ohne die Besonderheit eindeutig'); fall.besonderheit = b;
  for (const p of personen) if (!p.opfer) {
    pruef(p.motiv && !Object.values(fall.raeume).some((r) => p.motiv.includes(r.name)), `${p.name}: Motiv fehlt oder nennt einen Raum`);
    pruef(['w', 'm'].includes(p.art) && p.regeln.length < 3, `${p.name}: art fehlt oder zu viele Regeln`);
    const f = felder[loesungIdx[p.id]], dabei = personen.filter((q) => q !== p && !q.opfer && felder[loesungIdx[q.id]].raum === f.raum);
    for (const [art, x] of p.regeln) {
      if (Logik.JEMAND[art]) pruef(dabei.some((q) => (art === 'jemandNeben' ? felder[loesungIdx[q.id]].neben.has(x) : Logik.JEMAND[art](q, felder[loesungIdx[q.id]], x))), `${p.name}: „jemand“ trifft nur auf das Opfer zu`);
      if (art === 'nichtNeben') pruef(f.objekt !== x && !f.nah.has(x), `${p.name}: „kein ${x}“ ist missverständlich`);
    }
  }
  pruef(!/\{|undefined/.test(fall.aufloesung), 'Auflösung fehlerhaft');
  if (laut) s.forEach((x, k) => console.log(`         ${k + 1}. ${x.id} → ${ort(x.feld)}: ${x.grund}`));
}
console.log(fehler ? `${fehler} Fehler` : `${FAELLE.length} Fälle in Ordnung`);
process.exit(fehler ? 1 : 0);
