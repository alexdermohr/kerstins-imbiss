import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const menu = JSON.parse(await readFile(new URL("../src/data/menu.json", import.meta.url), "utf8"));

test("fotografierte Speisekarte ist vollständig als Webdaten erfasst", () => {
  assert.equal(menu.categories.length, 6);
  const items = menu.categories.flatMap((category) => category.items);
  assert.equal(items.length, 44);
  assert.equal(new Set(menu.categories.map((category) => category.id)).size, 6);
  assert.ok(items.every((item) => item.name && item.price));
  assert.ok(!JSON.stringify(menu).includes("Preis folgt"));
  assert.ok(items.some((item) => item.name === "Piccata Milanese" && item.price === "14,50 €"));
  assert.ok(items.some((item) => item.name === "Schnitzel „Wiener Art“" && item.price === "11,50 €"));
});
