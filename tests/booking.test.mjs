import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  berlinDateValue,
  estimateTotalCents,
  nightsBetween,
  normalizeGuests,
  pendingExpiry,
  trustedWriteRequest,
} from "../functions/api/reservations.js";

test("Nächte werden korrekt gebildet", () => {
  assert.deepEqual(nightsBetween("2026-08-10", "2026-08-13", "2026-08-04"), ["2026-08-10", "2026-08-11", "2026-08-12"]);
});

test("Zeitumstellungen verändern die Kalendertage nicht", () => {
  assert.deepEqual(nightsBetween("2026-03-28", "2026-03-31", "2026-03-01"), ["2026-03-28", "2026-03-29", "2026-03-30"]);
  assert.deepEqual(nightsBetween("2026-10-24", "2026-10-27", "2026-10-01"), ["2026-10-24", "2026-10-25", "2026-10-26"]);
});

test("Berliner Tagesgrenze wird statt UTC verwendet", () => {
  assert.equal(berlinDateValue(new Date("2026-08-03T22:30:00.000Z")), "2026-08-04");
  assert.equal(berlinDateValue(new Date("2026-01-01T23:30:00.000Z")), "2026-01-02");
});

test("ungültige Aufenthalte werden abgelehnt", () => {
  assert.throws(() => nightsBetween("2026-08-10", "2026-08-10", "2026-08-04"));
  assert.throws(() => nightsBetween("2026-08-01", "2026-08-03", "2026-08-04"));
  assert.throws(() => nightsBetween("2026-08-10", "2026-09-11", "2026-08-04"));
});

test("Gästegrenzen werden erzwungen", () => {
  assert.equal(normalizeGuests("6"), 6);
  assert.throws(() => normalizeGuests("7"));
});

test("Preisabschätzung ist deterministisch", () => {
  assert.equal(estimateTotalCents(2, 3, false), 24000);
  assert.equal(estimateTotalCents(2, 3, true), 30000);
});

test("unbestätigte Anfragen erhalten eine begrenzte Vormerkung", () => {
  assert.equal(pendingExpiry(new Date("2026-08-04T00:00:00.000Z"), 48), "2026-08-06T00:00:00.000Z");
  assert.equal(pendingExpiry(new Date("2026-08-04T00:00:00.000Z"), 999), "2026-08-06T00:00:00.000Z");
});

test("schreibende Anfragen akzeptieren Origin oder Fetch Metadata", () => {
  assert.equal(trustedWriteRequest(new Request("https://example.test/api", { headers: { origin: "https://example.test" } })), true);
  assert.equal(trustedWriteRequest(new Request("https://example.test/api", { headers: { "sec-fetch-site": "same-origin" } })), true);
  assert.equal(trustedWriteRequest(new Request("https://example.test/api")), false);
  assert.equal(trustedWriteRequest(new Request("https://example.test/api", { headers: { origin: "https://evil.test", "sec-fetch-site": "same-origin" } })), false);
});

test("Schema gibt Stornierungen frei und indiziert die Nachtsuche", () => {
  const schema = readFileSync(new URL("../database/schema.sql", import.meta.url), "utf8");
  assert.match(schema, /AFTER UPDATE OF status[\s\S]*DELETE FROM room_nights WHERE reservation_id = NEW\.id;/u);
  assert.match(schema, /room_nights_night_idx[\s\S]*ON room_nights\(night\)/u);
  assert.match(schema, /expires_at TEXT/u);
});

test("Pages Functions werden nur für API-Routen aufgerufen", () => {
  const routes = JSON.parse(readFileSync(new URL("../public/_routes.json", import.meta.url), "utf8"));
  assert.deepEqual(routes, { version: 1, include: ["/api/*"], exclude: [] });
});
