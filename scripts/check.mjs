// Run against the production output. Check the actual generated HTML instead
// of testing a second, hand-written routing table.
import assert from "node:assert/strict";
import { readFile, access, readdir } from "node:fs/promises";
import { join } from "node:path";
import { routes, pageTitle } from "../src/content.js";
import { copyViolations, htmlCopy } from "./copy-audit.mjs";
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
  assert.equal([...source.matchAll(/<main\b/g)].length, 1, `Main landmark on ${path}`);
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `Duplicate IDs on ${path}`);
  for (const [, references] of source.matchAll(/\b(?:aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g)) {
    for (const id of references.split(/\s+/)) assert.ok(ids.includes(id), `Missing accessible reference ${id} on ${path}`);
  }
  assert.match(source, /<main\b[^>]*id="main"[^>]*tabindex="-1"/i, `Focusable skip target on ${path}`);
  assert.deepEqual(copyViolations(htmlCopy(source)), [], `Sentence punctuation on ${path}`);
  assert.match(source, /<meta\s+name="description"\s+content="[^"]{40,}"/, `Missing description on ${path}`);
  assert.ok(!source.includes("context/assets") && !source.includes("CONTEXT.md"), `Raw context referenced on ${path}`);
  for (const [, attrs] of source.matchAll(/<img\b([^>]*)>/g)) {
    assert.match(attrs, /\balt="[^"]*"/, `Missing image alternative on ${path}`);
  }
  for (const [, set] of source.matchAll(/\bsrcSet="([^"]+)"/gi)) {
    for (const candidate of set.split(",")) await access(join("dist", candidate.trim().split(/\s+/)[0]));
  }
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

// Scan output, not just imports: a future accidental public/context copy or
// bundled briefing must fail verification as well.
async function inspectOutput(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    assert.ok(!/CONTEXT\.md$|^context$/i.test(entry.name), `Private context in output: ${path}`);
    if (entry.isDirectory()) await inspectOutput(path);
    else if (/\.(js|html|css|json|md)$/.test(path)) {
      const source = await readFile(path, "utf8");
      assert.ok(!source.includes("Authoritative technical briefing document") && !source.includes("Complete architectural and visual design specification"), `Raw briefing bundled in ${path}`);
    }
  }
}
await inspectOutput("dist");
assert.match(html.get("/"), /class="project-register"/);
assert.match(html.get("/"), /Filter project index by area/);
assert.match(html.get("/"), /particle-field\.webp/);
assert.match(html.get("/models"), /class="model-catalog"/);
assert.match(html.get("/models/quark"), /class="architecture-figure"/);
assert.match(html.get("/models/hadron"), /class="architecture-figure"/);
assert.match(html.get("/research"), /class="dataset-ledger"/);
assert.match(html.get("/docs"), /class="docs-layout"/);
for (const [, attrs] of html.get("/docs").matchAll(/<pre\b([^>]*)>/g)) {
  assert.match(attrs, /tabindex="0"/i, "Documentation code must be keyboard-scrollable");
  assert.match(attrs, /aria-label="[^"]+"/, "Documentation code needs a region label");
}
assert.match(html.get("/models/quark"), /Do-nothing baseline/);
assert.match(html.get("/models/quark"), /not a measured 5\.9× speedup/);
assert.match(html.get("/models/hadron"), /p = 1\.000/);
assert.match(html.get("/models/hadron"), /rejected pilot/);
assert.match(html.get("/ide"), /aria-pressed="true"/);
assert.match(html.get("/ide"), /Inactive upstream prototypes/);
assert.match(html.get("/ide"), /not the evaluated Mellum2\.1 SFT2/);
assert.match(html.get("/research"), /single-tenant/);
const notFound = await readFile("dist/404.html", "utf8");
assert.match(notFound, /Page not found/);
assert.deepEqual(copyViolations(htmlCopy(notFound)), [], "Sentence punctuation on 404");
console.log(`Verified ${routes.length} pre-rendered pages, ${count} local references, accessibility structure and public-bundle boundaries.`);
