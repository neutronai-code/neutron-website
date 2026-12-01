import React, { useState } from "react";

// The bars are a visual layer over a semantic table. Values and methodology
// remain available in pre-rendered HTML, without hover or client JavaScript.
export default function Benchmark({ id, title, rows, metrics, methodology, children }) {
  const [metric, setMetric] = useState(metrics[0][0]);
  const selected = metrics.find(([key]) => key === metric);
  return (
    <figure className="benchmark" aria-labelledby={`${id}-title`}>
      <figcaption className="benchmark-head">
        <span id={`${id}-title`}>{title}</span>
        <label className="metric-select">
          Measure
          <select aria-label={`${title} measure`} value={metric} onChange={(e) => setMetric(e.target.value)}>
            {metrics.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </figcaption>
      <div className="benchmark-chart">
      <p className="chart-status mono" aria-live="polite">
        {selected[1]} · n = {selected[2]} · higher is better
      </p>
      <div className="chart-axis mono" aria-hidden="true">
        <span>0%</span><span>50%</span><span>100%</span>
      </div>
      <table className="bar-table" aria-label={`${title}: ${selected[1]}`}>
        <thead className="sr-only">
          <tr><th scope="col">Model</th><th scope="col">{selected[1]} (%)</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className={row.highlight ? "highlight" : ""}>
              <th scope="row">
                {row.name}
                {row.detail && <small>{row.detail}</small>}
              </th>
              <td>
                <span className="bar" style={{ width: `${row.values[metric]}%` }} aria-hidden="true" />
                <strong>{row.values[metric].toFixed(1)}%</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <div className="methodology">
        <h3>Protocol & interpretation</h3>
        <p>{methodology}</p>
        {children}
      </div>
      <details className="data-table">
        <summary>All reported measures · data table</summary>
        <div className="table-scroll" tabIndex="0" role="region" aria-label={`${title} complete data`}>
          <table>
            <thead>
              <tr>
                <th scope="col">Model</th>
                {metrics.map(([key, label, n]) => (
                  <th scope="col" key={key}>{label}<small>n = {n}</small></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {metrics.map(([key]) => <td key={key}>{row.values[key].toFixed(1)}%</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
