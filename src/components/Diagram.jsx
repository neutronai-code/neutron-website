import React from "react";
export default function Diagram({ p }) {
  return (
    <div className="diagram" aria-hidden="true">
      <span className="diagram-tag">FIG. {p.no.padStart(3, "0")}</span>
      <span className="registration">⌖</span>
      <img src={`/figures/${p.id}.webp`} alt="" width="900" height="546" />
      <span className="diagram-line" />
    </div>
  );
}
