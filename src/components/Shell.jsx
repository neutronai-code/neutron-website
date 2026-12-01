import React, { useState, useEffect, useRef } from "react";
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
  const [enhanced, setEnhanced] = useState(false);
  const toggle = useRef(null);
  useEffect(() => setEnhanced(true), []);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape" && open) {
        set(false);
        toggle.current?.focus();
      }
    }
    const desktop = window.matchMedia("(min-width: 761px)");
    const close = () => {
      set(false);
      if (!desktop.matches && document.activeElement?.closest("#primary-nav")) {
        toggle.current?.focus();
      } else if (desktop.matches && document.activeElement === toggle.current) {
        (document.querySelector("#primary-nav a[aria-current]") || document.querySelector("#primary-nav a"))?.focus();
      }
    };
    window.addEventListener("keydown", key);
    desktop.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", key);
      desktop.removeEventListener("change", close);
    };
  }, [open]);
  return (
    <header>
      <div className="wrap head" data-enhanced={enhanced ? "true" : undefined}>
        <Brand />
        <button
          className="menu-toggle"
          ref={toggle}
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
              aria-current={path === url ? "page" : path.startsWith(url + "/") ? "location" : undefined}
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
        <span>Independent AI research & engineering</span>
        <a href="https://huggingface.co/neutronai-code">Model hub ↗</a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
export function Label({ children }) {
  return (
    <div className="eyebrow">{children}</div>
  );
}
