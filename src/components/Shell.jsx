import React, { useState, useEffect } from "react";
import { nav } from "../content";
export function Arrow({ dir = "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={"arrow " + dir}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M3.5 10h12M10 4l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.55"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="NeutronAI home">
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <g fill="none" stroke="currentColor" strokeWidth="2.3">
          <ellipse
            cx="20"
            cy="20"
            rx="18"
            ry="7"
            transform="rotate(-43 20 20)"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="18"
            ry="7"
            transform="rotate(43 20 20)"
          />
        </g>
        <circle cx="20" cy="20" r="3.3" fill="currentColor" />
      </svg>
      NeutronAI
    </a>
  );
}
export function Header({ path }) {
  const [open, set] = useState(false);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") set(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <header>
      <div className="wrap head">
        <Brand />
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => set(!open)}
        >
          {open ? "Close ×" : "Menu ☰"}
        </button>
        <nav
          id="primary-nav"
          aria-label="Main navigation"
          className={open ? "open" : ""}
        >
          {nav.map(([label, url]) => (
            <a
              key={url}
              href={url}
              aria-current={path.startsWith(url) ? "page" : undefined}
            >
              {label}
            </a>
          ))}
          <a
            className="doc-link"
            href="/docs"
            aria-current={path === "/docs" ? "page" : undefined}
          >
            Documentation <Arrow dir="up" />
          </a>
        </nav>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <Brand />
        <span className="mono">Independent AI research & engineering</span>
        <a className="footer-models" href="https://huggingface.co/neutronai-code">Model hub ↗</a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
export function Label({ children }) {
  return (
    <div className="eyebrow">
      <i />
      {children}
    </div>
  );
}
