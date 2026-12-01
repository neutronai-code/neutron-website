import React from "react";

const nodes = [
  { x: 24, title: "Source and tasks", lines: ["Pinned repositories", "Commit histories", "Executable problems"] },
  { x: 320, title: "Training systems", lines: ["Dataset verification", "Supervised adaptation", "Reinforcement learning"] },
  { x: 616, title: "Open model weights", lines: ["Quark: FIM and next edits", "Hadron: code and patches", "Published evaluations"] },
  { x: 912, title: "Neutron Foundry", lines: ["Inline completion", "Chat and agent sessions", "Permissions and diff review"] },
];

export default function SystemMap() {
  return (
    <figure className="system-map">
      <div className="system-map-scroll" tabIndex="0" role="region" aria-label="NeutronAI project system map. Scroll horizontally on small screens.">
        <svg viewBox="0 0 1200 288" role="img" aria-labelledby="system-map-title system-map-desc">
          <title id="system-map-title">How NeutronAI projects connect</title>
          <desc id="system-map-desc">Source repositories and executable tasks feed the training systems. These systems produce and evaluate Quark and Hadron. Neutron Foundry provides desktop interfaces for completion, chat, agents, permissions, and review.</desc>
          <path className="map-baseline" d="M24 50h1152M24 238h1152" />
          {nodes.map((node, i) => <g key={node.title} transform={`translate(${node.x} 0)`}>
            <rect className={i === 2 ? "map-marker emphasis" : "map-marker"} x="0" y="45" width="264" height="10" />
            <text className="map-title" x="0" y="94">{node.title}</text>
            {node.lines.map((line, j) => <text className="map-line" key={line} x="0" y={130 + j * 31}>{line}</text>)}
            {i < nodes.length - 1 && <path className="map-arrow" d="M266 142h28m-6-6 6 6-6 6" />}
          </g>)}
        </svg>
      </div>
      <figcaption>Public model artifacts sit between the research pipeline and the desktop workbench. Evaluations remain attached to the model records.</figcaption>
    </figure>
  );
}
