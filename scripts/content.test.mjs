import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { projects, routes, modelIds, hf, pageTitle, pageDescription } from "../src/content.js";
import { fim, fimMetrics, nes, nesMetrics, hadronHeldout, hadronIntegration, hadronMetrics } from "../src/benchmarks.js";

test("stable project routes and useful page metadata", () => {
  assert.equal(new Set(routes).size, routes.length);
  assert.deepEqual(projects.map((p) => p.id), ["hadron", "quark", "training", "ide"]);
  for (const path of routes) {
    assert.ok(pageTitle(path).includes("NeutronAI"));
    assert.ok(pageDescription(path).length > 50);
  }
  assert.equal(hf(modelIds.quark), "https://huggingface.co/neutronai-code/Quark-12B-A2.5B-v0.8-nes");
});

test("public records and metadata avoid editorial dash punctuation", () => {
  const copy = [
    ...projects.flatMap((project) => Object.values(project)),
    ...routes.flatMap((path) => [pageTitle(path), pageDescription(path)]),
  ];
  for (const text of copy) {
    assert.doesNotMatch(text, /[—–]/, `Editorial dash in: ${text}`);
    assert.doesNotMatch(text, /\s+-\s+/, `Spaced hyphen in: ${text}`);
  }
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
