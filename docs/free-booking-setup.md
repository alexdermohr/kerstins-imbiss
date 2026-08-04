# Kostenloser Direktbuchungsbetrieb

## Ziel

Die Website läuft ausschließlich im Cloudflare-Free-Tarif. Die eigene Buchungsfunktion verwendet Pages Functions und eine D1-Datenbank. Es gibt keine Vermittlung, keine Provision und keine Online-Zahlungsverarbeitung.

## Einrichtung

1. Kostenloses Cloudflare-Konto im Eigentum des Betriebs anlegen. Keinen Workers-Paid-Tarif aktivieren.
2. Repository als Pages-Projekt verbinden.
3. Build-Befehl `npm run build`, Ausgabeordner `dist`.
4. D1-Datenbank anlegen und `database/schema.sql` ausführen.
5. D1 unter dem Binding `DB` an das Pages-Projekt binden.
6. Variablen setzen:
   - `PUBLIC_BOOKING_MODE=demo` für die Abnahme
   - `PENDING_HOLD_HOURS=48` für die maximale Vormerkung unbestätigter Anfragen
7. Pages Functions auf **fail closed** stellen. `public/_routes.json` sorgt dafür, dass nur `/api/*` Functions-Kontingent verbraucht; die statische Website und der Kontaktweg bleiben erreichbar.
8. Nach fachlicher, technischer und rechtlicher Prüfung auf `PUBLIC_BOOKING_MODE=direct` wechseln.
9. Keine kostenpflichtigen Add-ons, automatischen Upgrades oder Zahlungsmittel für Mehrverbrauch aktivieren.

## Betrieb

Reservierungsanfragen landen mit Referenz, Zeitraum, Zimmern und Kontaktdaten in D1. Sie beginnen immer im Status `pending` und sind erst nach Kerstins Bestätigung verbindlich. Nicht bestätigte Anfragen werden nach der konfigurierten Frist automatisch storniert und geben die Zimmernächte frei. Zahlung erfolgt per Überweisung oder vor Ort.

Erreicht das Free-Konto seine Limits, müssen Datenbankzugriffe fehlschlagen statt Kosten zu erzeugen. Telefon und E-Mail bleiben der Rückfallweg.
