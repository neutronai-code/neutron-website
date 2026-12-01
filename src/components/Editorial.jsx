import React from "react";
import { Arrow, Label } from "./Shell";
import Diagram from "./Diagram";

export function PageIntro({ p, children }) {
  return (
    <>
      <nav className="crumb" aria-label="Breadcrumb">
        <a href="/">Lab</a><span aria-hidden="true">/</span>
        {p.type === "Language model" && <><a href="/models">Models</a><span aria-hidden="true">/</span></>}
        <span aria-current="page">{p.title}</span>
      </nav>
      <div className="detail-top">
        <div>
          <Label>{p.detail}</Label>
          <h1>{p.title}</h1>
          <p className="lede">{p.intro}</p>
          {children}
        </div>
        <Diagram p={p} />
      </div>
    </>
  );
}

export function Section({ id, title, intro, children, wide = false }) {
  return (
    <section className={`editorial-section${wide ? " section-wide" : ""}`} id={id} aria-labelledby={`${id}-heading`}>
      <div className="section-intro">
        <h2 id={`${id}-heading`}>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="section-content">{children}</div>
    </section>
  );
}

export function TextLink({ href, children }) {
  return <a className="text-link" href={href}>{children} <Arrow /></a>;
}

export function Code({ title, children }) {
  return (
    <div className="code-block">
      <div className="mono">{title}</div>
      <pre tabIndex="0" role="region" aria-label={title}><code>{children}</code></pre>
    </div>
  );
}

export function Metrics({ items }) {
  return (
    <dl className="metrics">
      {items.map(([value, label]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export function Note({ children }) {
  return <div className="research-note">{children}</div>;
}
