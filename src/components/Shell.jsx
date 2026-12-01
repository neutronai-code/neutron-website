import React, { useState, useEffect } from "react";
import { nav } from "../content";

export function Arrow({ dir = "right" }) {
  return (
    <svg aria-hidden="true" className={"arrow " + dir} viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h12M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function Brand() {
  return (
    <a className="brand" href="/" aria-label="NeutronAI home">
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <g fill="none" stroke="currentColor" strokeWidth="1.8">
          <ellipse cx="20" cy="20" rx="17" ry="6.5" transform="rotate(-43 20 20)" />
          <ellipse cx="20" cy="20" rx="17" ry="6.5" transform="rotate(43 20 20)" />
        </g>
        <circle cx="20" cy="20" r="3.2" fill="currentColor" />
      </svg>
      <span>NeutronAI</span>
    </a>
  );
}

export function Header({ path }) {
  const [open, set] = useState(false);
  useEffect(() => {
    function key(event) {
      if (event.key === "Escape") set(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <header>
      <div className="wrap head">
        <Brand />
        <span className="head-note">Independent coding model research</span>
        <button className="menu-toggle" aria-expanded={open} aria-controls="primary-nav" onClick={() => set(!open)}>
          <span>{open ? "Close" : "Menu"}</span>
          <svg viewBox="0 0 18 18" aria-hidden="true">{open ? <path d="m4 4 10 10M14 4 4 14" /> : <path d="M2 5h14M2 9h14M2 13h14" />}</svg>
        </button>
        <nav id="primary-nav" aria-label="Main navigation" className={open ? "open" : ""}>
          {nav.map(([label, url]) => (
            <a key={url} href={url} aria-current={path.startsWith(url) ? "page" : undefined}>{label}</a>
          ))}
          <a className="doc-link" href="/docs" aria-current={path === "/docs" ? "page" : undefined}>Docs</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap foot-main">
        <div className="foot-statement">
          <Brand />
          <p>Open models and engineering systems for software work.</p>
        </div>
        <nav aria-label="Footer navigation">
          <div><h2>Research</h2><a href="/models/quark">Quark</a><a href="/models/hadron">Hadron</a><a href="/research">Training systems</a></div>
          <div><h2>Resources</h2><a href="/ide">Neutron Foundry</a><a href="/docs">Documentation</a><a href="/about">About the lab</a></div>
          <div><h2>Public artifacts</h2><a href="https://huggingface.co/neutronai-code">Hugging Face model hub <span aria-hidden="true">↗</span></a></div>
        </nav>
      </div>
      <div className="wrap foot-base"><span>Independent AI research and engineering</span><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
    </footer>
  );
}

export function Label({ children }) {
  return <div className="eyebrow">{children}</div>;
}
