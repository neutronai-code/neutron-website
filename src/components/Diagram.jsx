import React from "react";

// These are explanatory schematics, not sampled routing or model output.
export default function Diagram({ p }) {
  if (p.id === "training") return <aside className="dataset-ledger" aria-label="Training data inventory">
    <h2>Data behind the experiments</h2>
    <dl><div><dt>Repository FIM</dt><dd>119,294 <small>examples / 265 repositories</small></dd></div><div><dt>Next edit mixture</dt><dd>47,106 <small>NES and FIM replay rows</small></dd></div><div><dt>Hadron SFT2</dt><dd>803 <small>audited training traces</small></dd></div></dl>
    <a href="#datasets">Dataset construction ↓</a>
  </aside>;
  return <figure className="architecture-figure">
    <div className="architecture-title"><span>{p.id === "quark" ? "Mellum2" : "Mellum2.1 Thinking"}</span><span>Sparse backbone</span></div>
    <div className="routing-schematic">
      <div className="router-input"><span>Token</span><span aria-hidden="true">↓</span><strong>Router</strong><span aria-hidden="true">↓</span></div>
      <div className="expert-matrix" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <i key={i} className={[3, 9, 22, 28, 34, 47, 53, 57].includes(i) ? "selected" : ""} />)}</div>
      <p><strong>8 selected</strong> from 64 experts</p>
    </div>
    <div className="architecture-layers"><span>28 attention layers</span><div aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} className={i % 4 === 3 ? "full" : ""} />)}</div><p>21 sliding window · 7 full attention</p></div>
    <figcaption>Architecture schematic. Orange marks selected experts; the selection shown is illustrative. Layer order is schematic.</figcaption>
  </figure>;
}
