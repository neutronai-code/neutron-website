import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { projects, routes, modelIds, hf, pageTitle, pageDescription } from "../src/content.js";
import { fim, fimMetrics, nes, nesMetrics, hadronHeldout, hadronIntegration, hadronMetrics } from "../src/benchmarks.js";
import { copyViolations, htmlCopy, markdownCopy } from "./copy-audit.mjs";

test("stable project routes and useful page metadata", () => {
  assert.equal(new Set(routes).size, routes.length);
  assert.deepEqual(projects.map((p) => p.id), ["hadron", "quark", "training", "ide"]);
  for (const path of routes) {
    assert.ok(pageTitle(path).includes("NeutronAI"));
    assert.ok(pageDescription(path).length > 50);
  }
  assert.equal(hf(modelIds.quark), "https://huggingface.co/neutronai-code/Quark-12B-A2.5B-v0.8-nes");
});

test("benchmark measures have explicit denominators and valid percentages", () => {
  for (const [rows, metrics] of [[fim,fimMetrics], [nes,nesMetrics], [hadronHeldout,hadronMetrics], [hadronIntegration,hadronMetrics]]) {
    assert.equal(new Set(rows.map((row) => row.name)).size, rows.length);
    assert.equal(rows.filter((row) => row.highlight).length, 1);
    for (const [key,,n] of metrics) {
      assert.ok(Number.isInteger(n) && n > 0);
      for (const row of rows) assert.ok(Number.isFinite(row.values[key]) && row.values[key] >= 0 && row.values[key] <= 100);
    }
  }
  assert.equal(fimMetrics.filter(([key]) => ["python","typescript","javascript","cpp"].includes(key)).reduce((sum,[,,n]) => sum+n,0),600);
  assert.equal(nesMetrics[1][2]+nesMetrics[2][2],nesMetrics[0][2]);
});

test("key results, baselines and regressions remain intact", () => {
  assert.equal(fim[0].values.overall,60.7);
  assert.equal(fim[1].values.overall,60.5);
  assert.equal(fim[4].values.overall,54.5);
  assert.equal(nes[0].values.overall,46.4);
  assert.equal(nes[0].values.edit,28.7);
  assert.equal(nes[0].values.quiet,89.7);
  assert.equal(nes[2].values.overall,29.1);
  assert.equal(hadronHeldout[0].values.one,79.0);
  assert.equal(hadronHeldout[1].values.one,78.1);
  assert.ok(hadronHeldout[0].values.four < hadronHeldout[1].values.four);
  assert.ok(hadronIntegration[0].values.one < hadronIntegration[1].values.one);
  assert.equal(hadronHeldout[2].values.one,54.8);
});

test("public docs are curated references rather than raw briefing imports", async () => {
  for (const p of projects) {
    const source = await readFile(`src/docs/${p.id}.md`,"utf8");
    assert.ok(source.length > 1000);
    assert.ok(!source.includes("not yet published"));
    assert.ok(!source.includes("context/"));
  }
  const app = await readFile("src/App.jsx", "utf8");
  assert.ok(app.includes("<Field />"), "preserve the procedural hero");
  assert.ok(!app.includes("from scratch<span>"));
});

test("curated screenshots are responsive, well-formed and smaller at preview size", async () => {
  const files = await readdir("public/foundry");
  assert.equal(files.filter((name) => name.endsWith(".png")).length,20);
  for (const name of files.filter((name) => name.endsWith("-960.png"))) {
    const bytes = await readFile(`public/foundry/${name}`);
    assert.equal(bytes.subarray(1,4).toString(),"PNG");
    assert.equal(bytes.readUInt32BE(16),960);
    const full = await stat(`public/foundry/${name.replace("-960.png","-1800.png")}`);
    assert.ok(bytes.length < full.size, `${name} should save transfer size`);
  }
});


test("copy audit checks text, metadata and accessible labels without changing code", () => {
  for (const dash of ["\u2013", "\u2014", " - ", " -- "]) {
    assert.equal(copyViolations(`Before${dash}after`).length, 1);
  }
  const source = '<meta name="description" content="Open weights &mdash; research"><img alt="Editor &#x2013; chat"><p>A result - with a caveat.</p><pre><code>git diff --stat\n- old line</code></pre>';
  assert.equal(copyViolations(htmlCopy(source)).length, 3);
  assert.deepEqual(copyViolations(htmlCopy('<p>Quark-12B-A2.5B-v0.8-nes</p><code>llama-server --host 127.0.0.1</code>')), []);
  assert.equal(markdownCopy('A reference.\n```diff\n- old code\n```\nUse `--host`.'), 'A reference.\n\nUse .');
  assert.deepEqual(copyViolations(markdownCopy('Modes:\n- Ask about code.\n- Review edits.')), []);
});

test("public copy and all alternate UI strings avoid sentence dashes", async () => {
  for (const path of routes) {
    assert.deepEqual(copyViolations(pageTitle(path)), [], `Title: ${path}`);
    assert.deepEqual(copyViolations(pageDescription(path)), [], `Description: ${path}`);
  }
  for (const p of projects) {
    for (const field of ["title", "summary", "intro", "detail", "interface"]) {
      assert.deepEqual(copyViolations(p[field]), [], `${p.id}.${field}`);
    }
    const docs = await readFile(`src/docs/${p.id}.md`, "utf8");
    assert.deepEqual(copyViolations(markdownCopy(docs)), [], `Documentation: ${p.id}`);
  }
  // This also covers alternate suites, themes, view captions and button states
  // that are not present in the deterministic initial pre-render.
  for (const dir of ["src", "src/components"]) {
    for (const file of await readdir(dir)) {
      if (!/\.(jsx|js)$/.test(file)) continue;
      const source = await readFile(`${dir}/${file}`, "utf8");
      assert.doesNotMatch(source, /[\u2013\u2014]/, `${dir}/${file}`);
      const textNodes = [...source.matchAll(/>([^<>{}\n]+)</g)].map((match) => match[1]).join(" ");
      assert.deepEqual(copyViolations(textNodes), [], `${dir}/${file} text`);
    }
  }
});

test("alternate showcase views and detailed screenshots have both image sizes", async () => {
  const names = ["neutron-foundry-dark", "neutron-foundry-light", "neutron-workspace-atmosphere-dark", "neutron-workspace-atmosphere-light", "neutron-local-models", "neutron-atmosphere-chat", "model-picker-grouped", "native-diff-review", "agent-permission-carousel", "foundry-restricted-mode"];
  for (const name of names) {
    for (const size of [960, 1800]) assert.ok((await stat(`public/foundry/${name}-${size}.png`)).size > 0);
  }
});

test("editorial styles cover the new figures and do not override the base hero", async () => {
  const css = await readFile("src/editorial.css", "utf8");
  for (const selector of [".teaser-layout", ".architecture-figure", ".expert-matrix", ".dataset-ledger", ".page-sections", ".section-wide"]) {
    assert.ok(css.includes(selector), `Missing ${selector}`);
  }
  assert.doesNotMatch(css, /\.hero\s+h1|\.lab-thesis|\.thesis-grid|\.foundry-seal/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /@media \(forced-colors: active\)/);
});


test("small text palette pairs meet WCAG AA contrast", async () => {
  const css = await readFile("src/style.css", "utf8");
  const token = (name) => css.match(new RegExp(`--${name}: (#[\\da-f]{6})`))[1];
  const luminance = (hex) => {
    const channels = hex.slice(1).match(/../g).map((value) => parseInt(value, 16) / 255)
      .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  for (const [foreground, background] of [[token("ink"), token("paper")], [token("muted"), token("paper")], [token("link"), token("paper")], [token("ink"), "#efa07a"], ["#c2d5da", "#202a34"], ["#3f5963", "#e8eeeb"]]) {
    const levels = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    assert.ok((levels[0] + 0.05) / (levels[1] + 0.05) >= 4.5, `${foreground} on ${background}`);
  }
});
