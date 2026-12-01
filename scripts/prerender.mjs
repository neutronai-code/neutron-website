import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { routes, pageTitle, pageDescription } from "../src/content.js";
const escapeAttribute = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

// Real, readable HTML files for a plain static host. Interactive controls hydrate
// over this markup; documentation and ordinary links don't require JavaScript.
const template = await readFile("dist/index.html", "utf8");
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  for (const path of [...routes, "/404"]) {
    const markup = renderToString(React.createElement(App, { path }));
    const file =
      path === "/404"
        ? "dist/404.html"
        : join("dist", path.slice(1), "index.html");
    await mkdir(dirname(file), { recursive: true });
    await writeFile(
      file,
      template
        .replace(/<title>.*?<\/title>/, `<title>${pageTitle(path)}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[^"]*("\s*\/?>)/, (_, start, end) => `${start}${escapeAttribute(pageDescription(path))}${end}`)
        .replace(
          '<div id="root"></div>',
          () => `<div id="root" data-route="${path}">${markup}</div>`,
        ),
    );
  }
  console.log(`Pre-rendered ${routes.length} pages and 404.html.`);
} finally {
  await server.close();
}
