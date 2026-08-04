import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const [home, booking, layout, css] = await Promise.all([
  readFile(new URL("../src/pages/index.astro", import.meta.url), "utf8"),
  readFile(new URL("../src/pages/buchen.astro", import.meta.url), "utf8"),
  readFile(new URL("../src/layouts/BaseLayout.astro", import.meta.url), "utf8"),
  readFile(new URL("../src/styles/global.css", import.meta.url), "utf8"),
]);
test("Screenshot-Formatierungsfehler bleiben behoben", () => {
  assert.match(home, /hero-stamp-inner/);
  assert.match(home, /hero-stamp-label/);
  assert.match(booking, /class="reservation-title">Reservierungsdaten/);
  assert.match(layout, /supported-color-schemes" content="light"/);
  assert.match(css, /color-scheme: only light/);
  assert.match(css, /\.reservation-title \{[^}]*white-space: nowrap/s);
  assert.match(css, /\.menu-category \{[^}]*background: #f4efe7/s);
  assert.doesNotMatch(css, /linear-gradient\(180deg, var\(--white\), #fffaf1\)/);
});
