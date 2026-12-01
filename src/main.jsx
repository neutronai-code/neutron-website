import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { pageTitle } from "./content";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./fonts.css";
import "./style.css";
import "./editorial.css";

const path =
  location.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
document.title = pageTitle(path);
const root = document.getElementById("root");
const page = <App path={path} />;
if (root.hasChildNodes() && root.dataset.route === path)
  hydrateRoot(root, page);
else createRoot(root).render(page);
