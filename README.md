# Kerstins B169er Imbiss & Pension

Öffentlicher Neuentwurf für Kerstins Imbiss und Pension in Jahnatal bei Döbeln.

## Vorschau

Die Vorschau wird aus dem Arbeitsbranch auf GitHub Pages veröffentlicht:

`https://alexdermohr.github.io/kerstins-imbiss/`

Sie ist als Vorschau gekennzeichnet, für Suchmaschinen gesperrt und enthält keine echte Verfügbarkeit.

## Stand

Die Website läuft zunächst im **Vorschau-Modus**. Das integrierte Buchungsmodul ist ein klar gekennzeichneter Demo-Adapter und speichert keine Buchungen. Für den Produktivbetrieb wird ein externes PMS beziehungsweise eine Buchungsmaschine wie Sirvoy oder Beds24 über Umgebungsvariablen angeschlossen.

## Entwicklung

```bash
npm install
npm run dev
npm run check
npm run build
```

## Buchungssystem

```env
PUBLIC_BOOKING_PROVIDER=demo|sirvoy|beds24|off
PUBLIC_BOOKING_URL=https://…
PUBLIC_BOOKING_EMBED_URL=https://…
```

Gäste- und Zahlungsdaten gehören niemals in dieses Repository. Der Anbieteraccount muss Kerstin beziehungsweise dem Betrieb gehören.

## Veröffentlichung

- `PUBLIC_SITE_MODE=preview`: `noindex`, Demo-Hinweise sichtbar
- `PUBLIC_SITE_MODE=production`: Indexierung möglich, Vorschauhinweise ausgeblendet
- `PUBLIC_BASE_PATH`: Unterpfad für GitHub Pages; bei eigener Domain `/`

Vor der Produktionsfreigabe müssen Preise, Ausstattung, Buchungsbedingungen, Rechtstexte und Bilder von Kerstin bestätigt werden.

## Rechte

Quellcode: Apache-2.0. Geschäftstexte, Name, Logo und Fotos sind davon ausgenommen; siehe `ASSET-LICENSE.md`.
