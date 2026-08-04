import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estimateTotalCents, nightsBetween, normalizeGuests, sameOrigin } from "../functions/api/reservations.js";

test("Nächte werden korrekt gebildet", () => {
  assert.deepEqual(nightsBetween("2026-08-10", "2026-08-13", "2026-08-04"), ["2026-08-10", "2026-08-11", "2026-08-12"]);
});
test("ungültige Aufenthalte werden abgelehnt", () => {
  assert.throws(() => nightsBetween("2026-08-10", "2026-08-10", "2026-08-04"));
  assert.throws(() => nightsBetween("2026-08-01", "2026-08-03", "2026-08-04"));
});
test("Gästegrenzen werden erzwungen", () => {
  assert.equal(normalizeGuests("6"), 6);
  assert.throws(() => normalizeGuests("7"));
});
test("Preisabschätzung ist deterministisch", () => {
  assert.equal(estimateTotalCents(2, 3, false), 24000);
  assert.equal(estimateTotalCents(2, 3, true), 30000);
});

test("schreibende Anfragen erfordern dieselbe Herkunft", () => {
  assert.equal(sameOrigin(new Request("https://example.test/api", { headers: { origin: "https://example.test" } })), true);
  assert.equal(sameOrigin(new Request("https://example.test/api")), false);
  assert.equal(sameOrigin(new Request("https://example.test/api", { headers: { origin: "https://evil.test" } })), false);
});

test("Stornierung gibt belegte Zimmernächte frei", () => {
  const schema = readFileSync(new URL("../database/schema.sql", import.meta.url), "utf8");
  assert.match(schema, /AFTER UPDATE OF status[\s\S]*DELETE FROM room_nights WHERE reservation_id = NEW\.id;/u);
});
