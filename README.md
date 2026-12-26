# Planquadrat

Krimi-Logikrätsel auf dem Grundriss. Statische Web-App ohne Build und ohne Server-Logik, installierbar und offline spielbar.

## Starten

`index.html` direkt öffnen genügt zum Spielen. Für PWA und Offline-Betrieb über einen Webserver:

    python3 -m http.server 8123

Auf dem Handy ist für die Installation HTTPS nötig. Jeder statische Hoster reicht, alle Pfade sind relativ.

## Fälle

21 Fälle in vier Stufen, von 5 × 5 bis 9 × 9. `js/faelle/sternwarte.js` ist von Hand gebaut, `js/faelle/sammlung.js` kommt aus dem Generator:

    node tools/generiere.mjs          # alle Fälle der Sammlung
    node tools/generiere.mjs ebbe     # nur diesen Fall neu, der Rest bleibt
    node tools/pruefe.mjs             # alles prüfen (-v zeigt den Lösungsweg)

`tools/geschichten.mjs` enthält Ort, Räume, Personen und Text je Fall. Der Generator baut daraus Grundriss, Möbel, Standorte und Aussagen. Er übernimmt nur Fälle, die eindeutig und ohne Raten lösbar sind und deren gemessene Schwierigkeit zur gewünschten Stufe passt. Der Zufall ist pro Fall fest, gleiche Eingaben liefern gleiche Fälle.

### Namensregel

Die Vornamen der Verdächtigen beginnen der Reihe nach mit A, B, C und so weiter, das Opfer beginnt mit O und steht zuletzt. Nachnamen gibt es nicht. Kein Vorname kommt in zwei Fällen vor. `pruefe.mjs` kontrolliert das.

### Aussagen

Keine Aussage und keine Regel darf sich auf das Opfer beziehen („weiter östlich als Otto“ ist verboten). Auch das kontrolliert `pruefe.mjs`.

Die meisten Aussagen nennen Orte und Gegenstände. Vergleiche mit anderen Verdächtigen sind die Ausnahme: höchstens eine Person je Fall, bei 8 × 8 und größer oder in der Stufe Experte höchstens zwei, und nie zwei Vergleiche in einer Aussage. Jeder Fall mischt mindestens so viele Regel-Arten, wie Personen da sind (höchstens sieben sind Pflicht). Niemand hat mehr als zwei Regeln.

### Besonderheit

Jeder Fall hat eine eigene Zusatzregel, die zur Geschichte gehört (`dreh` in `geschichten.mjs`, `besonderheit` im fertigen Fall). Sie gilt nur für Verdächtige und ist nötig: Ohne sie gäbe es mehrere Lösungen. `pruefe.mjs` kontrolliert das. Arten:

| Regel | Bedeutung |
| --- | --- |
| `['anzahl', ids, [art, arg], min, max]` | so viele der Personen erfüllen die Einzelregel, z. B. genau zwei im Raum |
| `['folge', ids, 'suedlich']` | jede Person steht so zur vorigen |
| `['getrennt', idsA, idsB]` | niemand aus A mit jemandem aus B in einem Raum |
| `['zusammen', ids]` | alle im selben Raum |

`zonen` markiert Felder im Plan (Raute, Dampf, Scheinwerfer). `form` bestimmt den Grundriss: `ring`, `flur`, `stockwerke` oder frei. `MOTIVE` gibt allen Verdächtigen einen Satz mit, der weder Ort noch Schuld verrät.

### Eindeutigkeit

Reihen, Spalten, Aussagen und die Besonderheit lassen genau eine Aufstellung zu. Die Regel, dass das Opfer mit genau einer Person im Raum war, darf dafür nicht nötig sein. Sie bestimmt nur, wer es war. Eindeutig bleibt es auch, wenn man „neben einer Bank“ großzügig liest und jemanden mitzählt, der auf einer Bank neben einer zweiten Bank sitzt. `pruefe.mjs` kontrolliert das.

### Neuer Fall

1. Eintrag in `tools/geschichten.mjs` ergänzen, in `leute` zuerst das Opfer, dann die schuldige Person.
2. `node tools/generiere.mjs <id>` (mit `--aussagen` bleiben Plan und Lösung, nur die Aussagen werden neu) und `node tools/pruefe.mjs` ausführen.
3. In `sw.js` `CACHE` hochzählen, damit installierte Apps den neuen Stand laden.

Von Hand geht es auch: `js/faelle/<id>.js` nach dem Muster von `sternwarte.js` anlegen und in `index.html` und `sw.js` eintragen.

### Regel-Arten für `regeln`

| Regel | Bedeutung |
| --- | --- |
| `['raum', 'K']` | in diesem Raum |
| `['raumOder', 'KT']` | in einem dieser Räume |
| `['raumHat', 'klavier']`, `['raumOhne', 'klavier']` | in einem Raum mit bzw. ohne diesen Gegenstand |
| `['auf', 'stuhl']` | auf diesem Gegenstand |
| `['leer']` | auf freiem Boden, Feld ohne Gegenstand |
| `['neben', 'teleskop']` | direkt daneben, im selben Raum. Wer selbst auf so einem Gegenstand ist, ist nicht „daneben“ |
| `['ecke']` | in einer Ecke des Raums |
| `['tuer']` | direkt an einer Tür |
| `['reiheMit', 'tisch']`, `['spalteMit', 'tisch']` | in derselben Reihe bzw. Spalte wie dieser Gegenstand |
| `['rand']` | am äußeren Rand des Plans |
| `['allein']` | niemand sonst im Raum |
| `['raumMit', id]`, `['nichtRaumMit', id]` | (nicht) im selben Raum wie die Person |
| `['noerdlich', id]`, `suedlich`, `westlich`, `oestlich` | Vergleich nur nach Reihe bzw. Spalte |
| `['reiheUeber', id]`, `reiheUnter`, `spalteLinks`, `spalteRechts` | genau eine Reihe bzw. Spalte Abstand |
| `['reiheUnter', id, 2]` | mit Zahl: genau so viele Reihen bzw. Spalten Abstand |
| `['nichtRaum', 'K']`, `['nichtNeben', 'regal']` | Verneinung |
| `['nebenOder', 'regal\|tisch']` | neben einem von beiden |
| `['tuerZu', 'K']` | eine Tür führt vom eigenen Raum in diesen |
| `['kante', 'N']` | oberste Reihe, S unterste Reihe, W linke, O rechte Spalte |
| `['zone', 'rot']`, `['nichtZone', 'dampf']` | auf einem markierten Feld bzw. nicht |
| `['einzigAuf', 'stuhl']`, `['einzigNeben', 'fass']` | als einzige Person im ganzen Plan |
| `['jemandAuf', 'sofa']`, `['jemandNeben', 'regal']`, `['mitMerkmal', 'brille']` | im selben Raum ist noch jemand, auf den das zutrifft (`frau`, `mann`, `brille`, `bart`, `hut`) |
| `['zuMehrt', 3]` | so viele Personen im Raum, sich selbst eingeschlossen |
| `['schraeg', id]` | Felder berühren sich an einer Ecke |

Neue Gegenstände brauchen einen Eintrag in `OBJEKTE` (`js/logic.js`) und eine Zeichnung in `ZEICHNE` (`js/art.js`). Porträts entstehen aus dem Baukasten in `js/art.js` über `bild` an der Person.
