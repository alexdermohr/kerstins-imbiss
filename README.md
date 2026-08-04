# Kerstins B169er Imbiss & Pension

Öffentlicher, provisionsfreier Neuentwurf für Kerstins Imbiss und Pension bei Döbeln.

## Verbindliche Grenze

Dieses Projekt bindet **keinen kostenpflichtigen Website-Baukasten, keine provisionspflichtige Vermittlung und keine fremde Buchungsoberfläche** ein.

- Website: statisches Astro-Projekt
- Hosting-Ziel: kostenloser Tarif ohne automatische Hochstufung
- Buchungen: eigener Direktbuchungskern mit Cloudflare Pages Functions und D1
- Zahlung: Überweisung oder vor Ort; keine Karten- oder Kontodaten auf der Website
- Rückfallweg: Telefon und E-Mail

Die technische Richtlinie steht in [`COST-POLICY.md`](COST-POLICY.md) und wird durch CI geprüft.

## Buchungsmodi

```env
PUBLIC_BOOKING_MODE=demo|direct|off
```

- `demo`: prüfbare Vorschau, keine Speicherung
- `direct`: eigene Verfügbarkeitsprüfung und Reservierungsannahme
- `off`: nur Telefon und E-Mail

## Entwicklung

```bash
npm ci
npm run verify
npm run dev
```

## Kostenloser Produktivbetrieb

Siehe [`docs/free-booking-setup.md`](docs/free-booking-setup.md). Konto und Buchungsdatenbank müssen Kerstin beziehungsweise dem Betrieb gehören. Gastdaten dürfen nie im öffentlichen Repository oder in CI-Logs landen.

## Vor Freigabe

Preise, Zimmerausstattung, Check-in, Stornierung, automatische Bestätigung, Datenschutz, Impressum und Fotos müssen abschließend bestätigt werden.

## Rechte

Quellcode: Apache-2.0. Geschäftstexte, Name, Logo und Fotos sind davon ausgenommen; siehe `ASSET-LICENSE.md`.
