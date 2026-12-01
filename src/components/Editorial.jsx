import React from "react";
import { Arrow, Label } from "./Shell";
import Diagram from "./Diagram";

export function PageIntro({ p, children }) {
  return (
    <>
      <div className="crumb mono">
        <a href="/">Lab</a> /{" "}
        {p.type === "Language model" && <><a href="/models">Models</a> / </>}
        {p.title}
      </div>
      <div className="detail-top">
        <div>
          <Label>{p.type} / {p.no}</Label>
          <h1>{p.title}<span>.</span></h1>
          <p className="lede">{p.intro}</p>
          {children}
        </div>
        <Diagram p={p} />
      </div>
    </>
  );
}

export function Section({ id, no, title, intro, children }) {
  return (
    <section className="editorial-section" id={id}>
      <div className="section-intro">
        <Label>Field notes / {no}</Label>
        <h2>{title}</h2>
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
