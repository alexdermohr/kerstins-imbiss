# Kostenloser Direktbuchungsbetrieb

## Ziel

Die Website läuft im kostenlosen Cloudflare-Tarif. Die eigene Buchungsfunktion verwendet Pages Functions und eine D1-Datenbank. Es gibt keine Vermittlung und keine Provision.

## Einrichtung

1. Kostenloses Cloudflare-Konto im Eigentum des Betriebs anlegen.
2. Repository als Pages-Projekt verbinden.
3. Build-Befehl `npm run build`, Ausgabeordner `dist`.
4. D1-Datenbank anlegen und `database/schema.sql` ausführen.
5. D1 unter dem Binding `DB` an das Pages-Projekt binden.
6. Variablen setzen:
   - `PUBLIC_BOOKING_MODE=demo` für die Abnahme
   - `AUTO_CONFIRM_BOOKINGS=false`
7. Nach fachlicher und rechtlicher Prüfung auf `PUBLIC_BOOKING_MODE=direct` wechseln.
8. Keine kostenpflichtigen Add-ons, automatischen Upgrades oder Zahlungsmittel für Mehrverbrauch aktivieren.

## Betrieb

Reservierungen landen mit Referenz, Zeitraum, Zimmern und Kontaktdaten in D1. Standardstatus ist `pending`. Kerstin bestätigt direkt per E-Mail oder Telefon. Zahlung erfolgt per Überweisung oder vor Ort.

Bei ausgeschöpftem Gratis-Kontingent bleibt der Telefon-/E-Mail-Weg bestehen.
