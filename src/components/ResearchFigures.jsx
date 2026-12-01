import React from "react";

// Original vector studies: the same graphite grid, warm linework and orange
// signal used by the project's existing scientific illustration system.
export function VerificationFigure() {
  return <figure className="science-figure">
    <div className="science-plot" tabIndex="0" role="region" aria-label="Oracle gate diagram; scroll horizontally on small screens"><svg viewBox="0 0 760 310" role="img" aria-labelledby="verification-title verification-desc">
      <title id="verification-title">A test-sensitive hole, not an arbitrary blank</title>
      <desc id="verification-desc">A pinned repository must pass its tests. Removing a code block must make them fail. Restoring the original must pass again. Only then is the completion task retained.</desc>
      <defs><pattern id="verification-grid" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#c7c9b6" opacity=".23" /></pattern></defs>
      <rect width="760" height="310" fill="url(#verification-grid)" />
      <g fill="none" stroke="#b7bcaa"><path d="M157 140h58m135 0h58m135 0h58"/><path d="m207 135 8 5-8 5m193-10 8 5-8 5m193-10 8 5-8 5"/></g>
      {[['Pinned source','Baseline passes',30],['Remove block','Tests must fail',215],['Restore oracle','Tests pass again',408],['Retain task','Coverage verified',601]].map(([a,b,x],i) => <g key={a}><rect x={x} y="91" width="128" height="100" rx="2" fill="#292b26" stroke={i === 3 ? '#f5784b' : '#747c69'}/><text x={Number(x)+12} y="115" className="svg-index">0{i+1}</text><text x={Number(x)+12} y="141">{a}</text><text x={Number(x)+12} y="168" className="svg-small">{b}</text></g>)}
      <path d="M279 192v43h192v-43" stroke="#f5784b" fill="none" strokeDasharray="3 4"/><text x="375" y="260" textAnchor="middle" className="svg-small">Discard untested, flaky or invalid holes</text>
      <text x="30" y="35" className="svg-index">STUDY 005 / THE ORACLE GATE</text>
    </svg></div><figcaption><span className="mono">Fig. 005</span> A completion only teaches correctness if the tests notice its absence.</figcaption>
  </figure>;
}
export function CurriculumFigure() {
  return <figure className="science-figure">
    <div className="science-plot" tabIndex="0" role="region" aria-label="Goldilocks curriculum diagram; scroll horizontally on small screens"><svg viewBox="0 0 760 320" role="img" aria-labelledby="curriculum-title curriculum-desc">
      <title id="curriculum-title">The Goldilocks curriculum</title><desc id="curriculum-desc">Of 2,871 training tasks, 304 are never solved in four base-model attempts, 612 are sometimes solved, and 1,955 are always solved. Reinforcement learning prioritizes the sometimes-solved group. The curve illustrates p times one minus p, not measured learning gain.</desc>
      <g stroke="#69705f" fill="none"><path d="M65 250h630M65 250V50"/><path d="M65 250Q380 -100 695 250" stroke="#c7c9b6" strokeDasharray="2 5"/><path d="M222 119Q380 31 538 119" stroke="#f5784b" strokeWidth="3"/><path d="M380 75v175" strokeDasharray="3 5"/></g>
      {[65,222,380,538,695].map((x,i) => <g key={x}><circle cx={x} cy={[250,119,75,119,250][i]} r="5" fill={i>0 && i<4 ? '#f5784b' : '#c7c9b6'}/><text x={x} y="276" textAnchor="middle" className="svg-small">{i}/4</text></g>)}
      <text x="30" y="30" className="svg-index">STUDY 006 / LEARNING AT THE FRONTIER</text>
      <text x="90" y="215" className="svg-small">304 / distill</text><text x="380" y="47" textAnchor="middle">612 / active RL curriculum</text><text x="560" y="215" className="svg-small">1,955 / omit</text>
      <text x="380" y="305" textAnchor="middle" className="svg-small">Base-model passes across four attempts</text>
    </svg></div><figcaption><span className="mono">Fig. 006</span> Schematic reward variance, p(1 − p): useful contrasts live between always and never.</figcaption>
  </figure>;
}
export function LearningLoop() {
  return <div className="learning-loop" aria-label="Execution-verified learning loop">{[["01","Sample","Generate a group of candidate solutions."],["02","Execute","Compile, run and score assertions."],["03","Compare","Compute relative advantages within the group."],["04","Update","Adjust the policy; evaluate on a separate holdout."]].map(([n,t,d]) => <div key={n}><span className="mono">{n} /</span><h3>{t}</h3><p>{d}</p></div>)}</div>;
}
