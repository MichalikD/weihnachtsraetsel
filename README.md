# Weihnachtsrätsel

Statische, responsive Rätsel-Webapp für den Weihnachtsabend. Ohne Backend oder externe Abhängigkeiten.

## Starten

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `/(root)`.
Alternativ lokal: `python -m http.server 8000`, dann `http://localhost:8000` öffnen.

Der Spielstand liegt pro Browser in `localStorage`. Die vier Akten sind optional über separate Links auf Smartphones lösbar; Ergebnisse werden mündlich ausgetauscht, nicht synchronisiert. Die Rätsel sind clientseitig und nicht gegen absichtliches Nachsehen im Quellcode geschützt. Keine persönlichen Daten in dieses öffentliche Repository legen.

## Entwicklung

`puzzles.js` enthält die austauschbaren Rätseltexte, akzeptierten Antworten und Fragmente. `app.js` verwaltet die Freischaltung, Dateien, Eingaben, Audio und lokale Speicherung. `style.css` enthält das responsive Layout. `npm test` prüft die Rätsellösungen und einige Invarianten.

Erster spielbarer Entwurf; Rätselfolge, Schwierigkeitsgrad und Abschlussbotschaft können noch angepasst werden.
