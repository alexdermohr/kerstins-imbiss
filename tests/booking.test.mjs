import test from "node:test";
import assert from "node:assert/strict";
import { estimateTotalCents, nightsBetween, normalizeGuests } from "../functions/api/reservations.js";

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
