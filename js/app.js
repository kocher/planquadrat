/* Oberfläche: Startseite, Spiel, Speicherstand, PWA. */
(function () {
  'use strict';
  const { vorbereiten, schluesse, taeterVon, spalte, merkmale, OBJEKTE, ZONEN, STUFEN } = Logik;
  const { plan, muster, symbol, zonenSymbol, figur, farbe, icon, RAND } = Kunst;
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app'), dialog = $('#dialog'), uhr = $('#uhr');
  FAELLE.forEach(vorbereiten);
  FAELLE.sort((a, b) => STUFEN.indexOf(a.stufe) - STUFEN.indexOf(b.stufe) || a.n - b.n);
  document.body.insertAdjacentHTML('beforeend', muster()); // Bodenmuster, von allen Plänen gemeinsam genutzt

  /* ---------- Speicher ---------- */
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('pq:' + k)) ?? sonst; } catch { return sonst; } };
  const schreib = (k, v) => { try { localStorage.setItem('pq:' + k, JSON.stringify(v)); } catch { /* privat/voll: ohne Speichern weiterspielen */ } };
  const leer = () => ({ pos: {}, x: [], notiz: {}, erledigt: [], zeit: 0, hinweise: 0, geloest: false });
  /** Kennung des Plans: ändert sich ein Fall, passt ein alter Spielstand nicht mehr. */
  const pruefsumme = (x) => { let h = 5381; for (const c of JSON.stringify(x)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const kennung = (f) => pruefsumme([f.karte, f.objekte, f.loesung]);
  // Nur dieser Fall hat noch den Plan aus der Zeit, bevor Spielstände eine Kennung hatten
  const ALTER_PLAN = ['sternwarte'];
  /** Gespeicherter Stand. Frühere Personennamen werden übersetzt, Unbekanntes und Stände zu alten Plänen verworfen. */
  function stand(id) {
    const fall = FAELLE.find((f) => f.id === id), plan = kennung(fall);
    let s = { ...leer(), ...lies('fall:' + id, {}) };
    if (s.plan ? s.plan !== plan : !ALTER_PLAN.includes(id)) s = leer();
    s.plan = plan;
    const neu = (p) => fall.frueher?.[p] || p, kennt = (p) => fall.personen.some((q) => q.id === p);
    s.pos = Object.fromEntries(Object.entries(s.pos).map(([p, i]) => [neu(p), i]).filter(([p]) => kennt(p)));
    s.notiz = Object.fromEntries(Object.entries(s.notiz).map(([i, ps]) => [i, ps.map(neu).filter(kennt)]).filter(([, ps]) => ps.length));
    // Neue Aussagen sind noch nicht abgehakt
    const texte = pruefsumme(fall.personen.map((p) => p.aussage));
    s.erledigt = s.texte === texte || s.geloest ? s.erledigt.map(neu).filter(kennt) : [];
    s.texte = texte;
    return s;
  }

  const zeitText = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  /* ---------- Dialog ---------- */
  function zeigeDialog(html) {
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-zu]')) dialog.close();
  });

  const REGELN = `
    <ol class="regeln">
      <li><b>Eine Person pro Reihe und Spalte.</b> In jeder Reihe und in jeder Spalte des Plans steht genau eine Person, das Opfer eingeschlossen.</li>
      <li><b>Alle sagen die Wahrheit.</b> Auch die Person, die den Mord begangen hat. Das Opfer kommt in keiner Aussage vor.</li>
      <li><b>Jeder Fall hat eine Besonderheit.</b> Sie steht im gelben Kasten und gilt nur für die Verdächtigen, nie für das Opfer. Ohne sie ist der Fall nicht zu lösen.</li>
      <li><b>Möbel sperren Felder.</b> Auf Stühlen, Betten oder Teppichen kann jemand sein, Schränke und Tische belegen ihr Feld. Unter dem Plan steht für jeden Gegenstand, was gilt.</li>
      <li><b>„Direkt neben“</b> heißt: links, rechts, darüber oder darunter, und im selben Raum. Schräg zählt nicht. Wer neben einer Bank ist, sitzt selbst nicht auf einer Bank. Das gilt für alle Gegenstände.</li>
      <li><b>„Auf freiem Boden“</b> heißt: auf einem Feld ohne Gegenstand, also auch nicht auf einem Teppich oder in einer Pfütze.</li>
      <li><b>„In einer Ecke des Raums“</b> heißt: An dem Feld treffen zwei Wände zusammen. Türen zählen als Teil der Wand.</li>
      <li><b>„Direkt an einer Tür“</b> heißt: Eine Tür liegt an einer Seite des Felds. Türen sind die hellen Streifen in den Wänden, sie gelten für die Felder auf beiden Seiten.</li>
      <li><b>„In meiner Reihe“ oder „Spalte gab es einen Tisch“</b> gilt über Wände hinweg im ganzen Plan.</li>
      <li><b>„Direkt neben mir war kein Tisch“</b> heißt: An keiner der vier Seiten steht einer im selben Raum.</li>
      <li><b>„Nur ich …“</b> heißt: niemand sonst im ganzen Plan, in keinem Raum.</li>
      <li><b>„In meinem Raum war noch jemand …“</b> meint mindestens eine andere Person im selben Raum. Kommt es auf Brille, Bart oder Kopfbedeckung an, stehen die Merkmale bei den Aussagen.</li>
      <li><b>„Wir waren zu dritt“</b> zählt alle im Raum, die sprechende Person eingeschlossen.</li>
      <li><b>„Schräg neben“</b> einer Person heißt: Die Felder berühren sich nur an einer Ecke. Wände spielen dabei keine Rolle.</li>
      <li><b>Norden ist oben.</b> „Weiter nördlich“ heißt nur: in einer höheren Reihe, egal in welcher Spalte. Für Osten, Süden und Westen gilt das genauso. „Genau eine Reihe nördlich“ meint die Reihe direkt darüber, „zwei Reihen“ die übernächste.</li>
      <li><b>Räume.</b> Jedes Namensschild hängt an der oberen Wand seines Raums. Auch Garten oder Hof zählt als Raum. „Allein“ heißt: niemand sonst in diesem Raum.</li>
      <li><b>Wer mit dem Opfer allein im Raum war, war es.</b></li>
    </ol>`;
  const zeigeRegeln = () => zeigeDialog(`<h2 id="dialog-titel">Regeln</h2>${REGELN}
    <h3>Tastatur</h3><p class="tasten"><kbd>1</kbd> bis <kbd>9</kbd> Person wählen, <kbd>Pfeile</kbd> Feld wechseln, <kbd>Enter</kbd> anwenden, <kbd>S</kbd> Setzen, <kbd>X</kbd> Ausschließen, <kbd>N</kbd> Notiz, <kbd>Z</kbd> Rückgängig</p>
    <div class="dialog-knoepfe"><button class="knopf" data-zu autofocus>Verstanden</button></div>`);
  $('#hilfe').onclick = zeigeRegeln;

  /* ---------- Startseite ---------- */
  const punkte = (stufe) => `<span class="punkte" aria-hidden="true">${STUFEN.map((_, i) => `<i${i <= STUFEN.indexOf(stufe) ? ' class="voll"' : ''}></i>`).join('')}</span>`;
  function start() {
    document.title = 'Planquadrat: Krimirätsel';
    uhr.hidden = true;
    app.className = 'start';
    const geloest = FAELLE.filter((f) => stand(f.id).geloest).length;
    app.innerHTML = `
      <section class="held">
        <h1>Wer war mit dem Opfer allein?</h1>
        <p>Ein Grundriss, ein paar Aussagen und ein Mord. Stelle alle Personen an ihren Platz, dann steht fest, wer es war.</p>
        <button class="knopf leise" data-regeln>Regeln lesen</button>
      </section>
      <section class="auswahl" aria-labelledby="faelle-titel">
        <div class="auswahl-kopf"><h2 id="faelle-titel">Fälle</h2><p>${geloest} von ${FAELLE.length} gelöst</p></div>
        <div class="filter" role="group" aria-label="Nach Schwierigkeit filtern">${['Alle', ...STUFEN].map((s) => `<button data-stufe="${s}">${s === 'Alle' ? '' : punkte(s)}${s}<small>${s === 'Alle' ? FAELLE.length : FAELLE.filter((f) => f.stufe === s).length}</small></button>`).join('')}</div>
        <ul class="faelle">${FAELLE.map((f) => {
          const s = stand(f.id), n = Object.keys(s.pos).length;
          const info = s.geloest ? `Gelöst in ${zeitText(s.zeit)}` : s.zeit || n ? `Angefangen, ${n} von ${f.personen.length} platziert` : '';
          return `<li data-gruppe="${f.stufe}"><a class="fallkarte${s.geloest ? ' geloest' : ''}" href="#/fall/${f.id}">
            <span class="vorschau">${plan(f, false)}</span>
            <span class="falltext"><strong>${f.titel}</strong><span class="ort">${f.ort}</span><span class="ort">Besonderheit: ${f.besonderheit.titel}</span>
              <span class="fakten">${punkte(f.stufe)}${f.stufe}, ${f.n} × ${f.n} Felder</span>${info ? `<span class="info">${info}</span>` : ''}</span></a></li>`;
        }).join('')}</ul>
      </section>
      <p class="fuss">Läuft komplett im Browser und auch offline. Dein Spielstand bleibt auf diesem Gerät. Auf dem iPhone: Teilen, dann „Zum Home-Bildschirm“.</p>`;
    filtere(lies('stufe', 'Alle'));
  }
  function filtere(stufe) {
    if (!STUFEN.includes(stufe)) stufe = 'Alle';
    schreib('stufe', stufe);
    for (const b of app.querySelectorAll('[data-stufe]')) b.setAttribute('aria-pressed', b.dataset.stufe === stufe);
    for (const li of app.querySelectorAll('[data-gruppe]')) li.hidden = stufe !== 'Alle' && li.dataset.gruppe !== stufe;
  }
  /** Nächster ungelöster Fall: erst gleiche Stufe, dann der Reihe nach. */
  function naechster(fall) {
    const i = FAELLE.indexOf(fall), offen = [...FAELLE.slice(i + 1), ...FAELLE.slice(0, i)].filter((f) => !stand(f.id).geloest);
    return offen.find((f) => f.stufe === fall.stufe) || offen[0];
  }

  /* ---------- Spiel ---------- */
  let S = null; // laufendes Spiel

  function spiel(fall) {
    document.title = `${fall.titel}: Planquadrat`;
    S = { fall, d: stand(fall.id), wahl: null, modus: 'setzen', verlauf: [], fokus: 0, tipp: null };
    S.wahl = (fall.personen.find((p) => !(p.id in S.d.pos)) || fall.personen[0]).id;
    const G = fall.n * 100, B = G + RAND.l + RAND.r, H = G + RAND.t + RAND.b;
    const pro = (a, b) => (a / b * 100).toFixed(3) + '%';
    const typen = [...new Set(fall.objekte.map((o) => o.typ))].sort((a, b) => OBJEKTE[b].begehbar - OBJEKTE[a].begehbar);
    uhr.hidden = false;
    app.className = 'spiel';
    app.innerHTML = `
      <div class="titelzeile"><p class="pfad"><a href="#/">Alle Fälle</a><span>${punkte(fall.stufe)}${fall.stufe}</span></p><h1>${fall.titel}</h1><p class="intro">${fall.intro}</p>
        <p class="dreh"><b>${fall.besonderheit.titel}.</b> ${fall.besonderheit.text}</p></div>
      <section class="links" aria-label="Spielplan">
        <div class="brett" style="aspect-ratio:${B}/${H}">${plan(fall)}
          <div class="felder" role="group" aria-label="Felder" style="--n:${fall.n};left:${pro(RAND.l, B)};top:${pro(RAND.t, H)};width:${pro(G, B)};height:${pro(G, H)}">
            ${fall.felder.map((f) => `<button class="feld${f.frei ? '' : ' zu'}" data-i="${f.i}" tabindex="-1"></button>`).join('')}
          </div>
        </div>
        <p class="status" role="status"></p>
        <div class="leiste" role="group" aria-label="Personen"></div>
        <div class="werkzeug">
          <div class="modi" role="group" aria-label="Werkzeug">
            <button data-modus="setzen">${icon('setzen')}Setzen</button>
            <button data-modus="x">${icon('kreuz')}Ausschluss</button>
            <button data-modus="notiz">${icon('notiz')}Notiz</button>
          </div>
          <div class="aktionen">
            <button class="rund" data-tat="zurueck" aria-label="Rückgängig" title="Rückgängig">${icon('zurueck')}</button>
            <button class="rund" data-tat="hinweis" aria-label="Hinweis" title="Hinweis">${icon('hinweis')}</button>
            <button class="rund" data-tat="neu" aria-label="Neu beginnen" title="Neu beginnen">${icon('neu')}</button>
          </div>
        </div>
        <button class="knopf anklage" data-tat="anklage"></button>
      </section>
      <section class="rechts">
        <h2>Aussagen</h2><ul class="aussagen"></ul>
        <h2>Gegenstände</h2>
        <ul class="legende">${typen.map((t) => `<li>${symbol(t)}<span><b>${OBJEKTE[t].name}</b>${OBJEKTE[t].begehbar ? 'Platz für eine Person' : 'Feld gesperrt'}</span></li>`).join('')}${Object.keys(fall.zonen || {}).map((x) => `<li>${zonenSymbol(x)}<span><b>${ZONEN[x].name}</b>${ZONEN[x].info}</span></li>`).join('')}</ul>
      </section>`;
    male();
    sag(S.d.geloest ? 'Dieser Fall ist gelöst.' : 'Wähle eine Person und tippe auf ein Feld.');
  }

  /** Merkmale stehen nur dort, wo eine Aussage danach fragt. */
  const MERKMAL = { frau: 'Frau', mann: 'Mann', hut: 'Kopfbedeckung', brille: 'Brille', bart: 'Bart' };
  function zuege(p) {
    const gefragt = S.fall.personen.flatMap((q) => q.regeln.filter((r) => r[0] === 'mitMerkmal').map((r) => r[1]));
    return gefragt.length ? merkmale(p).map((m) => MERKMAL[m]).join(', ') : '';
  }
  const person = (id) => S.fall.personen.find((p) => p.id === id);
  const aufFeld = (i) => Object.keys(S.d.pos).find((id) => S.d.pos[id] === i);
  const ort = (f) => `${spalte(f.c)}${f.r + 1}`;
  const sag = (t, art = '') => { const el = $('.status'); el.textContent = t; el.className = 'status ' + art; };

  function konflikte() {
    const ids = Object.keys(S.d.pos), k = new Set();
    for (const a of ids) for (const b of ids) if (a !== b) {
      const f = S.fall.felder[S.d.pos[a]], g = S.fall.felder[S.d.pos[b]];
      if (f.r === g.r || f.c === g.c) k.add(a);
    }
    return k;
  }

  function male() {
    const { fall, d } = S, konf = konflikte();
    const besetzt = Object.values(d.pos).map((i) => fall.felder[i]);
    app.dataset.modus = S.modus;
    for (const el of app.querySelectorAll('.feld')) {
      const i = +el.dataset.i, f = fall.felder[i], wer = aufFeld(i);
      const linie = !d.geloest && !wer && f.frei && besetzt.some((g) => g.r === f.r || g.c === f.c);
      const notizen = d.notiz[i] || [];
      el.classList.toggle('linie', linie);
      el.tabIndex = i === S.fokus ? 0 : -1;
      el.innerHTML = wer
        ? `<span class="stein${wer === S.wahl ? ' gewaehlt' : ''}${konf.has(wer) ? ' konflikt' : ''}${person(wer).opfer ? ' opfer' : ''}">${figur(person(wer))}</span>`
        : d.x.includes(i) ? `<svg class="aus" viewBox="0 0 100 100"><path d="M30 30L70 70M70 30L30 70"/><path d="M30 30L70 70M70 30L30 70"/></svg>`
        : notizen.length ? `<span class="notizen">${notizen.map((id) => `<i style="background:${farbe(person(id))}">${person(id).name[0]}</i>`).join('')}</span>` : '';
      el.setAttribute('aria-label', [ort(f), fall.raeume[f.raum].name, f.objekt && OBJEKTE[f.objekt].name, f.frei && f.zone && ZONEN[f.zone].name,
        !f.frei && 'gesperrt', wer && person(wer).name, !wer && d.x.includes(i) && 'ausgeschlossen',
        !wer && notizen.length && 'Notiz: ' + notizen.map((id) => person(id).name).join(', '), linie && 'Reihe oder Spalte vergeben'].filter(Boolean).join(', '));
    }
    $('.leiste').innerHTML = `<div class="koepfe n${fall.n}">${fall.personen.map((p) => `<button data-wahl="${p.id}" aria-pressed="${p.id === S.wahl}" class="${p.id in d.pos ? 'gesetzt' : ''}"><span class="bild${p.opfer ? ' opfer' : ''}">${figur(p)}</span>${p.name}</button>`).join('')}</div>
      <p class="zitat"><b>${person(S.wahl).name}:</b> ${person(S.wahl).aussage}${zuege(person(S.wahl)) ? ` <small>(${zuege(person(S.wahl))})</small>` : ''}</p>`;
    $('.aussagen').innerHTML = fall.personen.map((p) => `
      <li class="${p.id === S.wahl ? 'gewaehlt' : ''}${d.erledigt.includes(p.id) ? ' erledigt' : ''}">
        <button class="karte" data-wahl="${p.id}" aria-pressed="${p.id === S.wahl}"><span class="bild${p.opfer ? ' opfer' : ''}">${figur(p)}</span>
          <span><b>${p.name}</b> <small>${p.rolle}${p.id in d.pos ? ' · ' + ort(fall.felder[d.pos[p.id]]) : ''}</small><span class="text">${p.aussage}</span>${zuege(p) ? `<span class="zuege">${zuege(p)}</span>` : ''}${p.motiv ? `<span class="motiv">Motiv: ${p.motiv}</span>` : ''}</span></button>
        <button class="haken" data-haken="${p.id}" aria-pressed="${d.erledigt.includes(p.id)}" aria-label="Aussage von ${p.name} abhaken">${icon('haken')}</button></li>`).join('');
    for (const b of app.querySelectorAll('[data-modus]')) if (b !== app) b.setAttribute('aria-pressed', b.dataset.modus === S.modus);
    const offen = fall.personen.length - Object.keys(d.pos).length, a = $('.anklage');
    a.disabled = offen > 0 && !d.geloest;
    a.textContent = d.geloest ? 'Auflösung lesen' : offen ? `Noch ${offen} ${offen === 1 ? 'Person' : 'Personen'} platzieren` : 'Anklage erheben';
    $('[data-tat=zurueck]').disabled = !S.verlauf.length;
    $('[data-tat=hinweis]').disabled = d.geloest;
    uhr.textContent = zeitText(d.zeit);
  }

  const sichern = () => schreib('fall:' + S.fall.id, S.d);
  /** Änderung am Plan mit Rückgängig-Eintrag. */
  function aendern(fn) {
    const { pos, x, notiz } = S.d;
    S.verlauf.push(JSON.stringify({ pos, x, notiz }));
    fn(S.d);
    S.tipp = null;
    sichern(); male();
  }
  function setze(id, i) {
    aendern((d) => { d.pos[id] = i; d.x = d.x.filter((j) => j !== i); delete d.notiz[i]; });
  }

  function feldTipp(i) {
    const f = S.fall.felder[i], wer = aufFeld(i), p = person(S.wahl);
    S.fokus = i;
    const beschr = `${ort(f)}, ${S.fall.raeume[f.raum].name}${f.objekt ? ', ' + OBJEKTE[f.objekt].name : ''}${f.frei && f.zone ? ', ' + ZONEN[f.zone].name : ''}`;
    if (S.d.geloest) { male(); return sag(wer ? `${beschr}: ${person(wer).name}` : beschr); }
    if (!f.frei) { male(); return sag(`${beschr}: Hier kann niemand sein.`); }
    if (wer) {
      if (wer === S.wahl) { aendern((d) => delete d.pos[wer]); return sag(`${person(wer).name} vom Plan genommen.`); }
      S.wahl = wer; male();
      return sag(`${person(wer).name} gewählt. Noch einmal tippen nimmt ${person(wer).name} vom Plan.`);
    }
    if (S.modus === 'x') {
      aendern((d) => { d.x = d.x.includes(i) ? d.x.filter((j) => j !== i) : [...d.x, i]; });
      return sag(beschr);
    }
    if (S.modus === 'notiz') {
      aendern((d) => {
        const n = d.notiz[i] || [];
        d.x = d.x.filter((j) => j !== i);
        d.notiz[i] = n.includes(S.wahl) ? n.filter((q) => q !== S.wahl) : [...n, S.wahl];
        if (!d.notiz[i].length) delete d.notiz[i];
      });
      return sag(`Notiz für ${p.name}: ${beschr}`);
    }
    setze(S.wahl, i);
    if (konflikte().has(S.wahl)) sag(`${p.name} teilt sich eine Reihe oder Spalte mit einer anderen Person.`, 'warn');
    else sag(`${p.name}: ${beschr}`);
  }

  function hinweis() {
    const { fall, d } = S;
    if (S.tipp) { // zweiter Druck: Person setzen
      const t = S.tipp;
      S.wahl = t.id;
      setze(t.id, t.feld);
      return sag(`${person(t.id).name} steht auf ${ort(fall.felder[t.feld])}.`, 'tipp');
    }
    d.hinweise++; sichern();
    const falsch = Object.keys(d.pos).filter((id) => d.pos[id] !== fall.loesungIdx[id]);
    if (falsch.length) {
      S.wahl = falsch[0]; male();
      return sag(`${person(falsch[0]).name} steht nicht richtig.`, 'warn');
    }
    const t = schluesse(fall, d.pos)[0];
    if (!t) return sag('Alle stehen richtig. Wer war mit dem Opfer allein?', 'tipp');
    S.tipp = t; S.wahl = t.id; male();
    sag(`${t.grund} Noch ein Druck auf die Lampe setzt ${person(t.id).name}.`, 'tipp');
  }

  function aufloesung() {
    const { fall, d } = S, t = person(fall.taeter), w = naechster(fall);
    zeigeDialog(`<div class="urteil"><span class="bild gross">${figur(t)}</span><h2 id="dialog-titel">${t.name} war es</h2></div>
      <p>${fall.aufloesung}</p><p class="fakten">Zeit ${zeitText(d.zeit)} · ${d.hinweise ? `${d.hinweise} ${d.hinweise === 1 ? 'Hinweis' : 'Hinweise'}` : 'ohne Hinweise'}</p>
      <div class="dialog-knoepfe"><button class="knopf leise" data-zu>Zum Plan</button>${w ? `<a class="knopf" href="#/fall/${w.id}">Nächster Fall</a>` : '<a class="knopf" href="#/">Alle Fälle</a>'}</div>`);
  }

  function anklage() {
    const { fall, d } = S;
    if (d.geloest) return aufloesung();
    zeigeDialog(`<h2 id="dialog-titel">Wen klagst du an?</h2><p>Wer war mit ${fall.opfer.name} allein im Raum?</p>
      <div class="verdacht">${fall.personen.filter((p) => !p.opfer).map((p) => `<button data-anklage="${p.id}"><span class="bild">${figur(p)}</span><span>${p.name}<small>${p.motiv}</small></span></button>`).join('')}</div>
      <p class="urteilstext" role="status"></p><div class="dialog-knoepfe"><button class="knopf leise" data-zu>Zurück zum Plan</button></div>`);
  }
  function urteil(id) {
    const { fall, d } = S;
    const passt = fall.personen.every((p) => d.pos[p.id] === fall.loesungIdx[p.id]);
    const el = $('.urteilstext');
    if (!passt) el.textContent = 'Die Anklage hält nicht: Mindestens eine Person steht am falschen Platz.';
    else if (id !== taeterVon(fall, d.pos)) el.textContent = `Alle stehen richtig, aber ${person(id).name} war nicht mit dem Opfer allein. Sieh noch einmal auf den Plan.`;
    else { d.geloest = true; S.verlauf = []; sichern(); male(); sag('Dieser Fall ist gelöst.'); aufloesung(); }
  }

  function neu() {
    zeigeDialog(`<h2 id="dialog-titel">Von vorn beginnen?</h2><p>Plan, Notizen und Zeit werden gelöscht.</p>
      <div class="dialog-knoepfe"><button class="knopf leise" data-zu>Abbrechen</button><button class="knopf" data-neu>Von vorn beginnen</button></div>`);
  }

  function zurueck() {
    if (!S.verlauf.length) return;
    Object.assign(S.d, JSON.parse(S.verlauf.pop()));
    S.tipp = null; sichern(); male(); sag('Letzter Schritt zurückgenommen.');
  }
  const TATEN = { zurueck, hinweis, neu, anklage };

  app.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ds = b.dataset;
    if ('regeln' in ds) return zeigeRegeln();
    if (ds.stufe) return filtere(ds.stufe);
    if (!S) return;
    if (ds.i) feldTipp(+ds.i);
    else if (ds.wahl) {
      S.wahl = ds.wahl; male();
      // Nach dem Neuzeichnen den Tastaturfokus halten
      const wo = b.classList.contains('karte') ? '.aussagen' : '.leiste';
      $(`${wo} [data-wahl=${ds.wahl}]`).focus({ preventScroll: true });
    } else if (ds.haken) {
      const d = S.d;
      d.erledigt = d.erledigt.includes(ds.haken) ? d.erledigt.filter((x) => x !== ds.haken) : [...d.erledigt, ds.haken];
      sichern(); male();
      $(`[data-haken=${ds.haken}]`).focus({ preventScroll: true });
    } else if (ds.modus) { S.modus = ds.modus; male(); }
    else if (ds.tat) TATEN[ds.tat]();
  });
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !S) return;
    if (b.dataset.anklage) urteil(b.dataset.anklage);
    if ('neu' in b.dataset) { schreib('fall:' + S.fall.id, leer()); dialog.close(); spiel(S.fall); }
  });

  document.addEventListener('keydown', (e) => {
    if (!S || dialog.open || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'z') { e.preventDefault(); return zurueck(); }
    if (e.ctrlKey || e.metaKey) return;
    const n = S.fall.n, weg = { arrowup: -n, arrowdown: n, arrowleft: -1, arrowright: 1 }[k];
    if (weg && (document.activeElement === document.body || document.activeElement.classList.contains('feld'))) {
      e.preventDefault();
      const c = S.fokus % n;
      const aktiv = document.activeElement.classList.contains('feld');
      if (aktiv && !(weg === -1 && c === 0) && !(weg === 1 && c === n - 1) && S.fall.felder[S.fokus + weg]) S.fokus += weg;
      male();
      const el = $(`.feld[data-i="${S.fokus}"]`); el.focus(); return sag(el.getAttribute('aria-label'));
    }
    const p = S.fall.personen[+k - 1];
    if (p) { S.wahl = p.id; male(); return sag(`${p.name} gewählt.`); }
    const m = { s: 'setzen', x: 'x', n: 'notiz' }[k];
    if (m) { S.modus = m; male(); }
  });

  setInterval(() => {
    if (!S || S.d.geloest || document.hidden || dialog.open) return;
    S.d.zeit++; uhr.textContent = zeitText(S.d.zeit);
    if (S.d.zeit % 5 === 0) sichern();
  }, 1000);

  /* ---------- Navigation und PWA ---------- */
  function route() {
    if (dialog.open) dialog.close();
    if (S) sichern();
    const id = (location.hash.match(/^#\/fall\/([\w-]+)/) || [])[1];
    const fall = FAELLE.find((f) => f.id === id);
    if (fall) spiel(fall); else { S = null; start(); }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  let einladung;
  const inst = $('#installieren');
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); einladung = e; inst.hidden = false; });
  window.addEventListener('appinstalled', () => { inst.hidden = true; });
  inst.onclick = async () => { inst.hidden = true; await einladung?.prompt(); einladung = null; };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(console.warn);
})();
