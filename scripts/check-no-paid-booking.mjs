import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const roots = [
  "src",
  "functions",
  "database",
  "docs",
  "public",
  "scripts",
  "tests",
  ".github",
  "package.json",
  "package-lock.json",
  "README.md",
  "COST-POLICY.md",
  ".env.example",
];
const extensions = new Set([".astro", ".js", ".mjs", ".ts", ".json", ".md", ".yml", ".yaml", ".sql", ""]);
const forbidden = [
  "sir" + "voy",
  "beds" + "24",
  "booking" + ".com",
  "air" + "bnb",
  "PUBLIC_BOOKING_" + "URL",
  "PUBLIC_BOOKING_" + "EMBED_URL",
  "str" + "ipe",
  "pay" + "pal",
  "mol" + "lie",
];

async function files(path) {
  const entries = await readdir(path, { withFileTypes: true }).catch(() => null);
  if (!entries) return [path];
  const result = [];
  for (const entry of entries) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) result.push(...(await files(child)));
    else if (entry.isFile() && extensions.has(extname(entry.name))) result.push(child);
  }
  return result;
}

const paths = (await Promise.all(roots.map(files))).flat();
const findings = [];
for (const path of paths) {
  const text = (await readFile(path, "utf8").catch(() => "")).toLowerCase();
  for (const needle of forbidden) if (text.includes(needle.toLowerCase())) findings.push(`${path}: ${needle}`);
}
if (findings.length) {
  console.error("Nullkostenrichtlinie verletzt:\n" + findings.join("\n"));
  process.exit(1);
}
console.log(`Nullkostenrichtlinie erfüllt (${paths.length} Dateien geprüft).`);
