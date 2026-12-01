// Run against the production output. Check the actual generated HTML instead
// of testing a second, hand-written routing table.
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { join } from "node:path";
import { routes, pageTitle } from "../src/content.js";
const html = new Map();
for (const path of routes) {
  const source = await readFile(
    join("dist", path.slice(1), "index.html"),
    "utf8",
  );
  assert.ok(
    source.includes(`<title>${pageTitle(path)}</title>`),
    `Wrong title on ${path}`,
  );
  assert.equal(
    [...source.matchAll(/<h1\b/g)].length,
    1,
    `Missing main heading on ${path}`,
  );
  html.set(path, source);
}
let count = 0;
for (const [path, source] of html) {
  for (const [, attr, ref] of source.matchAll(/\b(href|src)="([^"]+)"/g)) {
    const url = new URL(ref, "https://local.test" + path);
    if (url.origin !== "https://local.test") continue;
    if (attr === "src" || !html.has(url.pathname)) {
      await access(join("dist", url.pathname.slice(1)));
    }
    if (url.hash) {
      assert.ok(
        html.get(url.pathname)?.includes(`id="${url.hash.slice(1)}"`),
        `Broken anchor ${path}: ${ref}`,
      );
    }
    count++;
  }
}
console.log(
  `Verified ${routes.length} pre-rendered pages and ${count} local references.`,
);
