import React from "react";
import { Arrow } from "./Shell";
import Diagram from "./Diagram";

export function PageIntro({ p, children }) {
  return (
    <>
      <div className="crumb"><a href="/">NeutronAI</a><span aria-hidden="true">/</span>{p.type === "Language model" && <><a href="/models">Models</a><span aria-hidden="true">/</span></>}{p.title}</div>
      <div className={`detail-top detail-${p.id}`}>
        <div className="detail-copy">
          <div className="eyebrow">{p.role}</div>
          <h1>{p.title}</h1>
          <p className="lede">{p.intro}</p>
          {children}
        </div>
        <Diagram p={p} />
      </div>
    </>
  );
}

export function Section({ id, title, intro, children, className = "" }) {
  return (
    <section className={`editorial-section ${className}`} id={id}>
      <div className="section-intro">
        <h2>{title.replace(/\.$/, "")}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="section-content">{children}</div>
    </section>
  );
}

export function TextLink({ href, children }) {
  const external = href.startsWith("http");
  return <a className="text-link" href={href}>{children}<Arrow dir={external ? "up" : "right"} /></a>;
}

export function Code({ title, children }) {
  return (
    <div className="code-block">
      <div>{title}</div>
      <pre tabIndex="0" role="region" aria-label={title}><code>{children}</code></pre>
    </div>
  );
}

export function Metrics({ items }) {
  return <dl className="metrics">{items.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function Note({ children }) {
  return <aside className="research-note">{children}</aside>;
}
