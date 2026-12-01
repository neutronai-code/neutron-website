import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { projects } from "../src/content.js";
import { sampleField, renderField } from "../src/art/field.js";

// Rasterize the original line studies once, rather than tessellating thousands
// of tiny dashed segments on every visitor's device.
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { default: Figure } = await server.ssrLoadModule(
    "/scripts/FigureSource.jsx",
  );
  await mkdir("public/figures", { recursive: true });
  for (const { id } of projects) {
    const svg = renderToStaticMarkup(React.createElement(Figure, { id }));
    await sharp(Buffer.from(svg))
      .webp({ quality: 96, alphaQuality: 100 })
      .toFile(`public/figures/${id}.webp`);
  }
  const width = 1100,
    height = 800,
    data = new Uint8ClampedArray(width * height * 4);
  renderField(sampleField(), data, width, height);
  await sharp(Buffer.from(data), { raw: { width, height, channels: 4 } })
    .webp({ quality: 92 })
    .toFile("public/figures/particle-field.webp");
} finally {
  await server.close();
}
