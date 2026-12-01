import React from "react";
const P = Math.PI * 2;
function curve(n, fn) {
  return Array.from({ length: n + 1 }, (_, i) =>
    fn(i / n)
      .map((x) => x.toFixed(2))
      .join(","),
  ).join(" ");
}
function Rings() {
  return (
    <g transform="translate(150 90) rotate(-27)">
      {Array.from({ length: 43 }, (_, i) => {
        const v = (i / 42) * Math.PI;
        return (
          <polyline
            key={i}
            points={curve(110, (t) => {
              let u = t * P;
              let d = 1 + 0.06 * Math.cos(u * 3 + v * 6);
              return [
                80 * Math.sin(v) * Math.cos(u) * d,
                64 * Math.cos(v) + 22 * Math.sin(v) * Math.sin(u) * d,
              ];
            })}
            fill="none"
            stroke={i > 21 && i < 28 ? "#ff6a36" : "#d2d2bc"}
            opacity={0.75}
            strokeWidth="1.05"
            strokeDasharray="1.05 2.1"
          />
        );
      })}
    </g>
  );
}
function Orbits() {
  return (
    <g transform="translate(150 94) rotate(-28)">
      {Array.from({ length: 13 }, (_, i) => (
        <ellipse
          key={i}
          rx={87 - i * 1.9}
          ry={19 + i * 1.3}
          transform={`rotate(${i * 13})`}
          fill="none"
          stroke={i === 4 || i === 5 ? "#fa6938" : "#bdbfb3"}
          strokeWidth={i === 4 ? 1.8 : 0.7}
          strokeDasharray={i % 3 === 0 ? "2 2" : undefined}
        />
      ))}
      <circle r="8" fill="#f56836" />
      <circle cx="87" r="3.3" fill="#f56836" />
      <circle cy="-62" r="2.6" fill="#e2e2ce" />
    </g>
  );
}
function Stack() {
  let lines = [];
  for (let k = 0; k < 6; k++) {
    const point = (u, v) => [
      150 + u * 65 + v * 44,
      112 + u * 19 - v * 28 - k * 9 + 5 * Math.sin(u * 2 + v * 3 + 0.6 * k),
    ];
    for (let j = 0; j <= 16; j++) {
      let val = j / 8 - 1;
      for (let flip = 0; flip < 2; flip++)
        lines.push(
          <polyline
            key={`${k}/${j}/${flip}`}
            points={curve(30, (t) =>
              flip ? point(t * 2 - 1, val) : point(val, t * 2 - 1),
            )}
            stroke={k === 4 ? "#f76a32" : "#c7c9b6"}
            opacity={k === 4 ? 0.9 : 0.65}
            strokeWidth=".63"
            fill="none"
          />,
        );
    }
  }
  return lines;
}
function Editor() {
  return (
    <g transform="matrix(.98 -.18 .15 .89 53 52)">
      <rect
        x="9"
        y="9"
        width="183"
        height="110"
        fill="#272924"
        stroke="#63675c"
      />
      <rect width="183" height="110" fill="#292b26" stroke="#c1c3b3" />
      <path d="M0 17h183M37 17v93" stroke="#7c8072" />
      <g fill="#ff703a">
        <circle cx="8" cy="8" r="2" />
        <circle cx="15" cy="8" r="2" />
        <circle cx="22" cy="8" r="2" />
      </g>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <path
            d={`M7 ${26 + i * 8}h${i % 3 === 0 ? 19 : 13}`}
            stroke="#84887c"
          />
          <path
            d={`M${46 + (i % 3) * 8} ${27 + i * 8}h${[39, 61, 25, 46][i % 4]} m4 0h${[19, 8, 29][i % 3]}`}
            stroke={i % 3 === 0 ? "#ee7041" : "#b1b6a4"}
            strokeWidth="2.2"
          />
        </g>
      ))}
      <path
        d="m139 65 7 29 5-11 12-4z"
        fill="#fc713c"
        stroke="#282a25"
        strokeWidth="2"
      />
    </g>
  );
}
const visuals = { hadron: Rings, quark: Orbits, training: Stack, ide: Editor };
export default function FigureSource({ id }) {
  const Art = visuals[id];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="900"
      height="546"
      viewBox="0 0 300 182"
    >
      <Art />
    </svg>
  );
}
