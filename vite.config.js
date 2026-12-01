import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { marked } from "marked";
import { routes } from "./src/content.js";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "lab-static-site",
      configurePreviewServer(server) {
        // Match directory-index semantics of a static file host, even without the
        // trailing slash. Otherwise Vite's SPA fallback serves the home page.
        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url, "http://localhost");
          const path = url.pathname.replace(/\/+$/, "");
          if (path && routes.includes(path))
            req.url = path + "/index.html" + url.search;
          else if (path && !path.includes(".")) {
            req.url = "/404.html";
            res.statusCode = 404;
          }
          next();
        });
      },
      transform(source, id) {
        // Only trusted, repository-authored documents are compiled. No Markdown
        // parser, network fetch, or content service is needed in the browser.
        if (!id.includes("/src/docs/") || !id.endsWith(".md")) return null;
        return {
          code: `export default ${JSON.stringify(marked.parse(source))}`,
          map: null,
        };
      },
    },
  ],
});
