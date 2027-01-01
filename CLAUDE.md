# Weltpass: Wo steckt was?

Lernspiel über 196 Länder. Reines HTML, CSS und JavaScript, ohne Build-Schritt, Pakete oder Tests. Texte, Namen im Code und Kommentare sind deutsch.

Lies nur die Dateien zum betroffenen Bereich. `karten.json` (2,8 MB) und `erde.json` (0,9 MB) nie ganz öffnen, und die Zeichnungen in `bilder*.js` und `souvenirs*.js` haben sehr lange Zeilen: gezielt mit `grep` suchen.

## Bereiche

Jede Ansicht ist ein Eintrag im Objekt `V` in `app.js`. `zeige()` zeichnet die aktuelle Ansicht (`S.v`), `los({v: '…'})` wechselt sie. Klicks laufen über den zentralen Klick-Handler und `TUN`. Die Abschnitte in `app.js` und `style.css` haben Überschriften als Kommentar.

| Bereich | `app.js` | Weitere Dateien | Abschnitt in `style.css` |
|---|---|---|---|
| Startseite („Reisen“) | `V.reise` | | Start |
| Streak | `streak`, `streakKarte`, `merkeTag` | | Streak |
| Abend-Erinnerung | `streakKarte`, `erinnereMich`, `melde`, `zeigeErinnerung`, `TUN.erinnern…` | `sw.js` (`push`), `siegel.js`, `.github/workflows/erinnern.yml`, `.github/erinnern.mjs`; Geheimnisse `ABO` und `HEUTE` im Repository | Streak |
| Zufallsland | `V.zufall`, `vorrat`, `ziehe`, `lose`, `losDa`, `zufallAn` | `erde.js` (`dreh`, `fertig`), `erde.json` | Zufallsland |
| Auswählen (Suche) | `V.suche`, `suche` | `welt.json` | Stufe, Quiz, Detektiv, Suche |
| Blitzrunde | `V.blitz`, `V.blitzende`, `blitzFrage`, `blitzTakt`, `OHNE_STADT` | `karten.json` (Umrisse), `FLAGGE` in `bilder*.js` | Blitzrunde |
| Detektiv | `V.detektiv`, `TUN.detektiv`, `TUN.hinweis`, `d.rate` im Klick-Handler | `hinweise` und `andere` in `laender*.js` | Stufe, Quiz, Detektiv, Suche |
| Rundgang durch ein Land | `V.tour`, `buehne`, `schritt`, `offen` | `szenen` in `laender*.js`, `bilder*.js`, `extras*.js`, `karten.json` | Rundgang; Schätzen und Hauptstadt raten |
| Quiz und Medaillen | `V.stufe`, `V.quiz`, `V.ende`, `quizStart`, `TUN.naechste`, `MED` | `quiz` in `laender*.js` | Stufe, Quiz, Detektiv, Suche |
| Weltkarte | `V.karte`, `karteAn`, `SICHT` | `erde.js` (`kugel`, `maleKarte`), `erde.json`, `welt.json` | Karte |
| Reisepass | `V.pass`, `stempel`, `jeKontinent` | `karten.json` (Umrisse) | Reisepass |
| Sammlung | `V.sammlung`, `zeigeSouvenir`, `andenken`, `jeKontinent` | `souvenirs*.js` | Sammlung |
| Spielstand | `stand`, `merke`, `lokal`, `verbinde` | `localStorage`: `weltpass.v1`, `weltpass.tage`, `weltpass.blitz`; Erinnerung: `weltpass.schluessel`, `weltpass.gemeldet` | |
| Vorlesen | `stimme`, `sprich` | Sprachcode in `SATZ` (`extras*.js`) | |

Die untere Leiste und die Reihenfolge der Skripte stehen in `index.html`.

## Länderdaten

Jedes Land hat einen dreistelligen Code, z. B. `FRA`. Alle Dateien zu einem Land findest du mit:

```sh
grep -l '^FRA:' *.js
```

| Dateien | Inhalt |
|---|---|
| `laender*.js` | `LAENDER`: Name, Farben, Detektiv-Hinweise, Szenen, Quizfragen |
| `bilder*.js` | `BILD` (Landschaft), `ESSEN`, `FLAGGE` als SVG; dazu Zeichenhelfer |
| `extras*.js` | `SATZ` (Redewendung), `NAPF` (Fettnäpfchen) |
| `souvenirs*.js` | `SOUVENIR`, `ANDENKENTEXT`, `KOLLEKTION` |
| `karten.json` | Detailkarte, Nachbarn, Städte, Umriss je Land |
| `erde.json` | Ländergrenzen für die Erdkugel |
| `welt.json` | Liste aller Länder mit Name und Kontinent |

Die Nummern im Dateinamen passen nicht überall zusammen: Portugal steht in `laender-europa2.js`, `bilder-welt3.js`, `extras2.js` und `souvenirs2.js`. Der Aufbau der Einträge ist oben in `laender.js`, `extras.js` und `souvenirs.js` erklärt.

## Beim Ändern beachten

- **Neue Fassung ausliefern:** `sw.js` speichert das Spiel auf dem Gerät. Nach jeder Änderung an einer Spieldatei `LAGER` in `sw.js` auf einen neuen Wert setzen (`weltpass-…`), sonst sehen Spieler weiter die alte Fassung.
- **Neue Datei:** in `index.html` (Skripte vor `app.js`) und in `DATEIEN` in `sw.js` eintragen.
- **Reihenfolge der Skripte:** Die erste Datei jeder Gruppe legt die Objekte an, die übrigen ergänzen sie. Zeichenhelfer in `bilder*.js` gelten in allen später geladenen Dateien, ihre Namen dürfen sich nicht wiederholen.
- **Richtige Antworten:** In den Daten steht die richtige Antwort immer zuerst, `app.js` mischt. Bei `klischee` und `wahr` gibt `loesung` die Nummer an. Jede Quizantwort muss vorher im Rundgang vorkommen.
- **Spielstand:** Die Schlüssel in `localStorage` und die Ländercodes nicht umbenennen, sonst verlieren Spieler ihre Stempel.
- **Ausprobieren:** `python3 -m http.server` im Projektordner starten und `http://localhost:8000` öffnen. Direkt als Datei geöffnet laden die Karten nicht.
