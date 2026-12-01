import React from "react";

export function VerificationFigure() {
  return (
    <figure className="science-figure">
      <div className="science-plot" tabIndex="0" role="region" aria-label="Dataset oracle gate diagram. Scroll horizontally on small screens.">
        <svg viewBox="0 0 760 300" role="img" aria-labelledby="verification-title verification-desc">
          <title id="verification-title">A completion task must be sensitive to its tests</title>
          <desc id="verification-desc">A pinned repository must pass its tests. Removing a code block must make them fail. Restoring the original must pass again. Only then is the completion task retained.</desc>
          <g className="science-rules" fill="none"><path d="M157 128h58m135 0h58m135 0h58" /><path d="m207 123 8 5-8 5m193-10 8 5-8 5m193-10 8 5-8 5" /></g>
          {[['Pinned source', 'Baseline passes', 30], ['Remove block', 'Tests must fail', 215], ['Restore oracle', 'Tests pass again', 408], ['Retain task', 'Coverage verified', 601]].map(([a, b, x], i) => <g key={a} className={i === 3 ? "selected-step" : "plot-step"}><rect x={x} y="83" width="128" height="91" /><text x={Number(x) + 12} y="116">{a}</text><text x={Number(x) + 12} y="148" className="svg-small">{b}</text></g>)}
          <g className="science-rules failure-path" fill="none"><path d="M279 174v47h192v-47" /><text x="375" y="247" textAnchor="middle" className="svg-small">Discard invalid, untested, or flaky regions</text></g>
          <text x="30" y="36" className="svg-heading">Repository FIM dataset gate</text>
        </svg>
      </div>
      <figcaption>A retained example has executable evidence that the removed code matters.</figcaption>
    </figure>
  );
}

export function CurriculumFigure() {
  return (
    <figure className="science-figure curriculum-figure">
      <div className="science-plot" tabIndex="0" role="region" aria-label="Training curriculum distribution. Scroll horizontally on small screens.">
        <svg viewBox="0 0 760 330" role="img" aria-labelledby="curriculum-title curriculum-desc">
          <title id="curriculum-title">Base model outcomes determine the training curriculum</title>
          <desc id="curriculum-desc">Of 2,871 training tasks, 304 are never solved in four base model attempts, 612 are sometimes solved, and 1,955 are always solved. Reinforcement learning prioritizes the sometimes solved group. The curve illustrates p times one minus p, not measured learning gain.</desc>
          <g className="science-rules" fill="none"><path d="M65 245h630M65 245V55" /><path className="schematic-curve" d="M65 245Q380 -75 695 245" /><path d="M380 75v170" /><path className="active-range" d="M222 112Q380 34 538 112" /></g>
          {[65, 222, 380, 538, 695].map((x, i) => <g key={x}><circle className={i > 0 && i < 4 ? "active-point" : "plot-point"} cx={x} cy={[245, 112, 65, 112, 245][i]} r="5" /><text x={x} y="273" textAnchor="middle" className="svg-small">{i}/4</text></g>)}
          <text x="30" y="30" className="svg-heading">Observed base model outcomes, four attempts per task</text>
          <text x="90" y="208" className="svg-small">304: teacher distillation</text><text x="380" y="48" textAnchor="middle">612: active RL curriculum</text><text x="554" y="208" className="svg-small">1,955: omitted</text>
          <text x="380" y="307" textAnchor="middle" className="svg-small">Successful base model attempts</text>
        </svg>
      </div>
      <figcaption>The curve is a schematic of reward variance, p(1 − p). Counts are measured outcomes, not estimates of learning gain.</figcaption>
    </figure>
  );
}

export function LearningLoop() {
  return (
    <ol className="learning-loop" aria-label="Execution verified learning loop">
      {[["Sample", "Generate a group of candidate solutions for one task."], ["Execute", "Compile or run each candidate and score its assertions."], ["Compare", "Calculate advantages relative to the other candidates."], ["Update", "Adjust the policy, then evaluate on a separate holdout."]].map(([title, description]) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}
    </ol>
  );
}
