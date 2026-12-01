// Curated, public-facing product images only. The raw briefing stays in context/.
import sharp from "sharp";
import { mkdir, copyFile } from "node:fs/promises";
const screenshots = [
  "neutron-foundry-dark", "neutron-foundry-light",
  "neutron-workspace-atmosphere-dark", "neutron-workspace-atmosphere-light",
  "neutron-local-models", "neutron-atmosphere-chat", "foundry-restricted-mode",
  "model-picker-grouped", "agent-permission-carousel", "native-diff-review",
];
await mkdir("public/foundry", { recursive: true });
for (const name of screenshots) {
  for (const width of [960, 1800]) {
    await sharp(`context/assets/${name}.png`)
      .resize({ width, withoutEnlargement: true })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(`public/foundry/${name}-${width}.png`);
  }
}
for (const name of ["neutron", "neutron-ai", "opencode-dark"]) {
  await copyFile(`context/assets/${name}.svg`, `public/foundry/${name}.svg`);
}
console.log(`Prepared ${screenshots.length} responsive screenshot pairs and 3 official marks.`);
