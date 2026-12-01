import React from "react";

const Ink = ({ children, x, y, className = "" }) => <text x={x} y={y} className={className}>{children}</text>;

function QuarkDiagram() {
  const active = new Set([2, 9, 18, 27, 36, 45, 54, 61]);
  return (
    <svg viewBox="0 0 720 400" role="img" aria-labelledby="quark-diagram-title quark-diagram-desc">
      <title id="quark-diagram-title">Quark completion and sparse routing</title>
      <desc id="quark-diagram-desc">Repository context precedes suffix, prefix, and middle markers. Each token passes through a router that selects 8 of 64 experts across 28 layers.</desc>
      <g className="diagram-copy">
        <Ink x="28" y="34" className="diagram-heading">Prompt order</Ink>
        <Ink x="28" y="61">Repository signatures</Ink>
        <Ink x="28" y="102" className="diagram-accent">Suffix</Ink>
        <Ink x="112" y="102">Prefix</Ink>
        <Ink x="192" y="102">Generate middle</Ink>
        <Ink x="28" y="132" className="diagram-note">Compatible runtimes can cache the stable suffix.</Ink>
        <Ink x="405" y="34" className="diagram-heading">Expert router</Ink>
        <Ink x="405" y="61">8 selected per token</Ink>
        <Ink x="28" y="316" className="diagram-heading">Shared sparse backbone</Ink>
        <Ink x="28" y="347">28 hybrid attention layers</Ink>
        <Ink x="28" y="373" className="diagram-note">21 sliding window layers and 7 full attention layers</Ink>
        <Ink x="405" y="316" className="diagram-heading">Editor tasks</Ink>
        <Ink x="405" y="347">Fill in the middle</Ink>
        <Ink x="405" y="373">Next edit region rewrite</Ink>
      </g>
      <g className="diagram-rules" fill="none">
        <path d="M28 72h322M28 112h322M405 257h270" />
        <path d="M350 220h35" />
        <rect x="28" y="170" width="322" height="100" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${65 + i * 76} 189v60`} />)}
      </g>
      <g className="diagram-layers">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={36 + i * 76} y="196" width="58" height="46" />)}
      </g>
      <g className="expert-grid">
        {Array.from({ length: 64 }, (_, i) => <rect key={i} className={active.has(i) ? "active" : ""} x={405 + (i % 8) * 31} y={82 + Math.floor(i / 8) * 21} width="22" height="13" />)}
      </g>
      <path className="diagram-flow" d="M367 220h18m-6-6 6 6-6 6M355 102h28m-6-6 6 6-6 6" fill="none" />
    </svg>
  );
}

function HadronDiagram() {
  return (
    <svg viewBox="0 0 720 400" role="img" aria-labelledby="hadron-diagram-title hadron-diagram-desc">
      <title id="hadron-diagram-title">Hadron synthesis and repository patch workflow</title>
      <desc id="hadron-diagram-desc">A 28 layer sparse reasoning backbone produces runnable code or a structured patch. Research agents test candidate changes in a temporary workspace and may repeat after a failure.</desc>
      <g className="diagram-copy">
        <Ink x="28" y="36" className="diagram-heading">Mellum2.1 Thinking backbone</Ink>
        <Ink x="28" y="72">21 sliding window attention layers</Ink>
        <Ink x="28" y="98">7 full attention layers</Ink>
        <Ink x="418" y="36" className="diagram-heading">Supervised adaptation</Ink>
        <Ink x="418" y="72">521 native traces</Ink>
        <Ink x="418" y="98">282 verified teacher traces</Ink>
        <Ink x="28" y="183" className="diagram-heading">Output contract</Ink>
        <Ink x="28" y="218">Reasoning block</Ink>
        <Ink x="28" y="253">Runnable code or SEARCH/REPLACE patch</Ink>
        <Ink x="418" y="183" className="diagram-heading">Research agent</Ink>
        <Ink x="418" y="218">Apply in temporary workspace</Ink>
        <Ink x="418" y="253">Execute tests</Ink>
        <Ink x="418" y="288" className="diagram-accent">Pass</Ink>
        <Ink x="476" y="288">Retain candidate</Ink>
        <Ink x="418" y="316" className="diagram-accent">Fail</Ink>
        <Ink x="476" y="316">Inspect and iterate</Ink>
        <Ink x="28" y="361" className="diagram-note">Passing tests provides evidence, not a proof of correctness.</Ink>
      </g>
      <g className="diagram-rules" fill="none"><path d="M28 117h664M28 141h664M28 332h664M367 155v170" /><rect x="260" y="203" width="78" height="52" /><path d="M276 320c0 33 261 29 261 0" /></g>
      <g className="diagram-layers">{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={30 + i * 43} y="132" width="34" height="8" className={i % 3 === 0 ? "full" : ""} />)}</g>
      <g className="diagram-rules" fill="none"><path d="M349 185v63m-6-6 6 6 6-6" /></g>
    </svg>
  );
}

function TrainingDiagram() {
  return (
    <svg viewBox="0 0 720 400" role="img" aria-labelledby="training-diagram-title training-diagram-desc">
      <title id="training-diagram-title">Test sensitive dataset construction</title>
      <desc id="training-diagram-desc">The original repository tests must pass. Removing a candidate region must cause failure. Restoring the original must pass again before the example is retained.</desc>
      <g className="diagram-copy">
        {[['Pinned repository', 'Baseline passes', 28], ['Remove code', 'Tests must fail', 207], ['Restore code', 'Tests pass again', 386], ['Retain example', 'Coverage confirmed', 565]].map(([a, b, x]) => <g key={a}><Ink x={x} y="142" className="diagram-heading">{a}</Ink><Ink x={x} y="174">{b}</Ink></g>)}
        <Ink x="28" y="38" className="diagram-heading">A task is retained only when the tests notice the missing code</Ink>
        <Ink x="28" y="294">119,294 FIM examples</Ink>
        <Ink x="235" y="294">265 repositories</Ink>
        <Ink x="442" y="294">5 verifier languages</Ink>
        <Ink x="28" y="347" className="diagram-note">Invalid, untested, and flaky regions are discarded.</Ink>
      </g>
      <g className="diagram-rules" fill="none"><path d="M28 78h664M28 211h664M28 252h664M28 316h664" />{[150, 329, 508].map((x) => <path key={x} d={`M${x} 154h29m-6-6 6 6-6 6`} />)}</g>
      <g className="diagram-layers">{[28, 207, 386, 565].map((x, i) => <rect key={x} x={x} y="100" width="127" height="7" className={i === 3 ? "full" : ""} />)}</g>
    </svg>
  );
}

export default function Diagram({ p, className = "" }) {
  if (p.id === "ide") {
    return <figure className={`diagram product-diagram ${className}`}><img src="/foundry/neutron-foundry-dark-960.png" alt="Neutron Foundry workbench with source editor, local model controls, and chat" width="960" height="640" loading="lazy" /></figure>;
  }
  const Art = p.id === "quark" ? QuarkDiagram : p.id === "hadron" ? HadronDiagram : TrainingDiagram;
  return <figure className={`diagram technical-diagram ${className}`} tabIndex="0" role="group" aria-label="Technical architecture diagram. Scroll horizontally on small screens."><Art /></figure>;
}
