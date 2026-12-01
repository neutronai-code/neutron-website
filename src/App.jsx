import React, { useState } from "react";
const articles = import.meta.glob("./docs/*.md", { eager: true, import: "default" });
import { projects, site } from "./content";
import { Header, Footer, Arrow, Label } from "./components/Shell";
import Diagram from "./components/Diagram";
import Field from "./components/Field";
import ModelPage from "./components/ModelPage";
import ResearchPage from "./components/ResearchPage";
import FoundryPage, { FoundryTeaser } from "./components/FoundryPage";
import { TextLink } from "./components/Editorial";
import SystemMap from "./components/SystemMap";

function ProjectIndex() {
  const [area, setArea] = useState("All areas");
  const visible = projects.filter((p) => area === "All areas" || p.type === area);
  return (
    <section className="index wrap" id="projects">
      <div className="section-head">
        <div><Label>Project directory</Label><h2>Current work</h2></div>
        <label className="filter">Area
          <select aria-label="Filter project index by area" value={area} onChange={(e) => setArea(e.target.value)}>
            {["All areas", ...new Set(projects.map((p) => p.type))].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>
      <div className="project-ledger" aria-live="polite">
        {visible.map((p) => <a className="project" href={p.path} key={p.id}>
          <div className="project-copy"><span className="project-type">{p.type}</span><h3>{p.title}</h3><p>{p.summary}</p><span className="project-fact">{p.fact}</span></div>
          <Diagram p={p} />
          <span className="project-open" aria-hidden="true"><Arrow /></span>
        </a>)}
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-body">
          <div className="hero-copy">
            <Label>Independent coding model research</Label>
            <h1>Open models for the work of writing software.</h1>
            <p>NeutronAI develops Quark for editor completion, Hadron for code reasoning, and the systems used to train and evaluate them. Neutron Foundry brings these models into a desktop workbench with native review controls.</p>
            <div className="actions"><a className="btn primary" href="#projects">Browse the projects<Arrow dir="down" /></a><TextLink href="/docs">Read the technical references</TextLink></div>
          </div>
          <Field />
        </div>
        <div className="wrap hero-register">
          <span>Quark 12B<span>2.5B active parameters</span></span>
          <span>Execution based evaluation<span>600 repository FIM tasks</span></span>
          <span>Foundry desktop<span>Local models and configured providers</span></span>
        </div>
      </section>
      <section className="wrap research-program">
        <div className="program-intro"><Label>Research and products</Label><h2>One engineering system, from source data to editor review.</h2><p>The projects share concrete interfaces. Test harnesses validate training tasks and model outputs. Model checkpoints are published with their evaluation records. Foundry connects compatible checkpoints to completion, chat, and agent sessions.</p><TextLink href="/research">Read the research methodology</TextLink></div>
        <SystemMap />
      </section>
      <ProjectIndex />
      <FoundryTeaser />
    </>
  );
}

function Breadcrumb({ name, parent }) {
  return <div className="crumb"><a href="/">NeutronAI</a><span aria-hidden="true">/</span>{parent && <><a href="/models">Models</a><span aria-hidden="true">/</span></>}{name}</div>;
}

function Models() {
  const models = projects.filter((p) => p.type === "Language model");
  return (
    <section className="wrap inner models-page">
      <Breadcrumb name="Models" />
      <div className="directory-heading"><div><Label>Model directory</Label><h1>Two families, built for different editing tasks.</h1></div><p className="lede">Quark predicts code at the cursor and rewrites a region after recent edits. Hadron reasons through synthesis tasks and can emit structured patches. Both adapt existing open weight foundations rather than starting pretraining from zero.</p></div>
      <div className="model-records">
        {models.map((p) => <article className={`model-record ${p.id}`} key={p.id}>
          <Diagram p={p} />
          <div className="model-record-copy"><span className="project-type">{p.role}</span><h2>{p.title}</h2><p>{p.summary}</p><dl><div><dt>Architecture</dt><dd>{p.fact}</dd></div><div><dt>Output</dt><dd>{p.output}</dd></div><div><dt>{p.id === "quark" ? "Repository FIM" : "Held out synthesis"}</dt><dd>{p.id === "quark" ? "60.7% across 600 holes" : "79.0% pass@1 across 236 tasks"}</dd></div></dl><TextLink href={p.path}>Model details and evaluations</TextLink></div>
        </article>)}
      </div>
      <section className="model-selection">
        <div><Label>Selecting a checkpoint</Label><h2>Match the interface to the task.</h2><p>Use Quark through a completion endpoint with its documented token order. Use Hadron with its supplied chat template. A smaller active parameter count does not remove the memory required by the full weights.</p><TextLink href="https://huggingface.co/neutronai-code">Browse public model repositories</TextLink></div>
        <div className="table-scroll" tabIndex="0" role="region" aria-label="Recommended model comparison"><table className="model-comparison"><thead><tr><th scope="col">Deployment need</th><th scope="col">Checkpoint</th><th scope="col">Runtime notes</th></tr></thead><tbody>
          <tr><th scope="row">Local editor completion and next edits</th><td>Quark v0.8-nes Q4_K_M</td><td>8.07 GB weights. Allow additional runtime and context memory.</td></tr>
          <tr><th scope="row">Lightweight FIM completion</th><td>Quark 1.5B v0.5</td><td>Dense 1.5B model. No next edit training.</td></tr>
          <tr><th scope="row">Reasoning and synthesis research</th><td>Hadron SFT2 BF16</td><td>Approximately 24 GB weights. Evaluated revision 08fc6fb.</td></tr>
          <tr><th scope="row">Reinforcement learning experiments</th><td>Hadron RL1 adapter</td><td>Early bring up checkpoint. No benchmark result.</td></tr>
        </tbody></table></div>
      </section>
      <aside className="model-caveat"><strong>Keep Foundry runtime profiles separate from research results.</strong><p>Foundry's managed local chat profile uses a 4B integration artifact. It is not the model behind the Hadron SFT2 evaluations. Quark's older Fast profile is also distinct from the current 12B completion release.</p></aside>
    </section>
  );
}

function Docs() {
  return (
    <article className="wrap inner docs-page">
      <Breadcrumb name="Documentation" />
      <div className="docs-heading"><Label>Technical reference</Label><h1>Documentation</h1><p className="lede">Inference commands, prompt contracts, evaluation conditions, and desktop setup for each NeutronAI project.</p></div>
      <div className="docs-layout">
        <aside><h2>References</h2>{projects.map((p) => <a href={"#" + p.id} key={p.id}><span>{p.title}</span><span>{p.type}</span></a>)}</aside>
        <div>{projects.map((p) => <section className="doc-entry" id={p.id} key={p.id}><header><span>{p.type}</span><h2>{p.title}</h2></header><div className="prose" dangerouslySetInnerHTML={{ __html: articles[`./docs/${p.id}.md`] }} /><TextLink href={p.path}>Project overview</TextLink></section>)}</div>
      </div>
    </article>
  );
}

function About() {
  return (
    <article className="wrap inner about-page">
      <Breadcrumb name="About" />
      <div className="about-top"><Label>Lab profile</Label><h1>Research with an executable result.</h1><p className="lede">NeutronAI is an independent lab working on coding models and the infrastructure around them. The work covers dataset verification, model adaptation, local inference, and developer interfaces.</p></div>
      <div className="about-grid">
        <section className="about-account"><h2>What the lab develops</h2><p>Quark and Hadron adapt open weight foundations for specific software tasks. Quark fills missing code and predicts subsequent edits. Hadron generates reasoning, runnable code, and structured repository patches. Their published evaluations use task specific protocols and include comparisons with the base models.</p><p>The training program builds tasks whose expected behavior can be checked by a compiler or test suite. Repository tests also determine whether mined completion examples are useful. Reinforcement learning uses these outcomes as rewards, with separate holdouts for evaluation.</p><p>Neutron Foundry applies this research in a desktop environment. It supports local model inference, optional OpenCode providers, explicit tool permissions, isolated worktrees, and native diff review.</p></section>
        <aside className="about-practice"><h2>Publication practice</h2><dl><div><dt>Artifacts</dt><dd>Public model repositories with checkpoint identities and configurations.</dd></div><div><dt>Evidence</dt><dd>Evaluation denominators, decoding conditions, base comparisons, and regressions.</dd></div><div><dt>Limits</dt><dd>Unbenchmarked experiments are identified as such. Active parameter ratios are not reported as measured speed gains.</dd></div><div><dt>Foundations</dt><dd>Current models build on work from JetBrains Mellum and Qwen. Foundry builds on Code-OSS.</dd></div></dl></aside>
      </div>
      <section className="about-projects"><div><Label>Project map</Label><h2>Four parts of the same research program.</h2></div><div>{projects.map((p) => <a href={p.path} key={p.id}><span>{p.title}</span><span>{p.role}</span><Arrow /></a>)}</div></section>
    </article>
  );
}

export default function App({ path }) {
  const p = projects.find((p) => p.path === path);
  const page = path === "/" ? <Home /> : p ? (p.id === "ide" ? <FoundryPage /> : p.id === "training" ? <ResearchPage p={p} /> : <ModelPage p={p} />) : path === "/models" ? <Models /> : path === "/docs" ? <Docs /> : path === "/about" ? <About /> : <section className="wrap inner not-found"><Label>Error 404</Label><h1>Page not found.</h1><p>The requested address does not match a published page.</p><a href="/" className="text-link">Return to NeutronAI<Arrow /></a></section>;
  return <div id="top"><a className="skip" href="#main">Skip to content</a><Header path={path} /><main id="main">{page}</main><Footer /></div>;
}
