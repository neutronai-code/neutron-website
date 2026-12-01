import React, { useState } from "react";
const articles = import.meta.glob("./docs/*.md", {
  eager: true,
  import: "default",
});
import { projects, hf, modelIds } from "./content";
import { Header, Footer, Arrow, Label } from "./components/Shell";
import Field from "./components/Field";
import ModelPage from "./components/ModelPage";
import ResearchPage from "./components/ResearchPage";
import FoundryPage, { FoundryTeaser } from "./components/FoundryPage";
import { TextLink } from "./components/Editorial";

function ProjectIndex() {
  const [area, setArea] = useState("All areas");
  const filtered = projects.filter((p) => area === "All areas" || p.type === area);
  return (
    <section className="index wrap" id="projects" aria-labelledby="projects-title">
      <div className="section-head">
        <div><Label>From the lab</Label><h2 id="projects-title">Models & systems</h2></div>
        <label className="filter">Show
          <select aria-label="Filter project index by area" value={area} onChange={(e) => setArea(e.target.value)}>
            {["All areas", ...new Set(projects.map((p) => p.type))].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>
      <p className="sr-only" role="status">{filtered.length} projects shown</p>
      <div className="project-register">
        {filtered.map((p) => <a className="project-row" href={p.path} key={p.id}>
          <div><h3>{p.title}</h3><span className="project-kind">{p.type}</span></div>
          <p>{p.summary}</p>
          <span className="project-detail">{p.detail}</span>
          <Arrow />
        </a>)}
      </div>
    </section>
  );
}
function Home() {
  return <>
    <section className="hero">
      <div className="wrap hero-body">
        <div className="hero-copy">
          <Label>Independent AI research</Label>
          <h1>Language models<br />for software<br className="desktop-break" /> engineering.</h1>
          <p>We develop open coding models, train them with executable feedback, and build tools for using them locally.</p>
          <div className="actions">
            <a className="btn primary" href="/models">Explore the models <Arrow /></a>
            <a className="text-link" href="/research">Our research <Arrow /></a>
          </div>
        </div>
        <Field />
      </div>
    </section>
    <ProjectIndex />
    <section className="wrap research-dispatch" aria-labelledby="dispatch-title">
      <div className="dispatch-copy"><Label>Evaluation notes</Label><h2 id="dispatch-title">What the tests tell us</h2><p>We evaluate code against executable tests and report the limits of each comparison. An improvement on one task does not establish a general coding advantage.</p><TextLink href="/research#findings">Results and open questions</TextLink></div>
      <div className="dispatch-results">
        <a href="/models/quark#evaluation"><span className="result-heading">Quark <Arrow /></span><div className="result-value">60.7<span>%</span><small>Repository FIM pass rate</small></div><p>600 holes from 10 repositories. Near the dense Qwen2.5-Coder-14B baseline at 60.5%, with weaker JavaScript results.</p></a>
        <a href="/models/hadron#evaluation"><span className="result-heading">Hadron SFT2 <Arrow /></span><div className="result-value">79.0<span>%</span><small>Held-out synthesis pass@1</small></div><p>236 tasks. Close to the Mellum2.1 Thinking base at 78.1%, without a statistically established improvement.</p></a>
      </div>
    </section>
    <FoundryTeaser />
  </>;
}
function Breadcrumb({ name }) {
  return <nav className="crumb" aria-label="Breadcrumb"><a href="/">Lab</a><span aria-hidden="true">/</span><span aria-current="page">{name}</span></nav>;
}
function Models() {
  return <section className="wrap inner models-directory">
    <Breadcrumb name="Models" />
    <div className="directory-heading"><h1>Coding models</h1><p className="lede">Quark is built for editing. Hadron is built for synthesis and debugging. Both adapt existing open weights from the Mellum and Qwen families.</p></div>
    <div className="model-catalog">
      {["quark", "hadron"].map((id) => {
        const p = projects.find((p) => p.id === id);
        return <article className="catalog-entry" key={id}>
          <div className="catalog-name"><Label>{p.detail}</Label><h2><a href={p.path}>{p.title} <Arrow /></a></h2><p>{p.summary}</p><TextLink href={p.path}>Architecture and evaluations</TextLink></div>
          <dl className="catalog-specs">
            <div><dt>Interface</dt><dd>{p.interface}</dd></div>
            <div><dt>Foundation</dt><dd>{id === "quark" ? "Mellum2 Base" : "Mellum2.1 Thinking"}</dd></div>
            <div><dt>Parameters</dt><dd>12B total · 2.5B active per token</dd></div>
            <div><dt>Weights</dt><dd>{id === "quark" ? "BF16, GGUF Q4_K_M and Q8_0" : "BF16 merged checkpoint and adapter"}</dd></div>
            <div><dt>Repository</dt><dd><a href={hf(modelIds[id])}>{modelIds[id]} ↗</a></dd></div>
          </dl>
        </article>;
      })}
    </div>
    <div className="model-directory-note">
      <h2>Choosing a runtime</h2>
      <div className="prose"><p>Use Quark’s completion endpoint for FIM and region rewrites. Use Hadron’s chat template for synthesis and structured patches. Sparse activation reduces the parameters used per token, but the full 12B weights still need to fit in memory. Quantization, context and hardware determine runtime requirements.</p><p>Quark v0.8-nes is the recommended editor release. Hadron SFT2 is a reasoning research checkpoint; RL1 is an unbenchmarked experiment. Foundry’s supplied local chat profile uses a separate 4B integration artifact, not the model behind the SFT2 results.</p><div className="actions"><TextLink href="/docs">Inference reference</TextLink><TextLink href="https://huggingface.co/neutronai-code">All public repositories ↗</TextLink></div></div>
    </div>
  </section>;
}
function Docs() {
  return <article className="wrap inner docs-page">
    <Breadcrumb name="Documentation" />
    <div className="directory-heading"><h1>Documentation</h1><p className="lede">Inference commands, prompt formats and setup notes. Model identity and runtime configuration matter when interpreting a result or running a checkpoint.</p></div>
    <div className="docs-layout">
      <aside><nav aria-label="Documentation sections"><h2>Reference</h2>{projects.map((p) => <a href={"#" + p.id} key={p.id}>{p.title}<Arrow dir="down" /></a>)}</nav><p>For reported results and their protocols, see the <a href="/models">model overviews</a>.</p></aside>
      <div>{projects.map((p) => <section className="doc-entry" id={p.id} key={p.id}><h2>{p.title}</h2><div className="prose" dangerouslySetInnerHTML={{ __html: articles[`./docs/${p.id}.md`] }} /><TextLink href={p.path}>Project overview</TextLink></section>)}</div>
    </div>
  </article>;
}
function About() {
  return <article className="wrap inner about-page">
    <Breadcrumb name="About" />
    <div className="about-top"><Label>The lab</Label><h1>About NeutronAI</h1><p className="lede">We are an independent AI research lab working on language models for software engineering.</p></div>
    <div className="about-statement"><h2>Model development,<br />close to the editor.</h2><div className="prose"><p>Our work starts with specific tasks: completing a function, predicting a related edit, or producing a patch that passes a repository’s tests. We adapt open foundations, including JetBrains Mellum and Qwen, using supervised training and experiments with executable rewards.</p><p>The same work raises practical questions about inference. How much context is useful? Which parts of a prompt can be cached? How should a developer inspect a proposed change? Foundry is our desktop workbench for bringing local models and agent workflows into the editor.</p></div></div>
    <section className="about-program"><h2>Research and engineering</h2><div className="about-links">{projects.map((p) => <a href={p.path} key={p.id}><span><strong>{p.title}</strong><small>{p.interface}</small></span><Arrow /></a>)}</div></section>
    <section className="about-statement"><h2>What we publish</h2><div className="prose"><p>Public model weights are available under <a href="https://huggingface.co/neutronai-code">neutronai-code on Hugging Face</a>. The model pages document their lineage, evaluation protocols and known regressions. License and configuration details belong to each checkpoint’s model card.</p><p>We distinguish released checkpoints from experiments. Hadron RL1 has no reported benchmark. Foundry’s next edit suggestions are beta, and this site does not yet list verified installer downloads. Passing tests is useful evidence, but it cannot establish correctness for untested behavior.</p><TextLink href="/research#findings">Read the experimental findings</TextLink></div></section>
  </article>;
}
export default function App({ path }) {
  const p = projects.find((p) => p.path === path);
  const page = path === "/" ? <Home /> : p ? (
    p.id === "ide" ? <FoundryPage /> : p.id === "training" ? <ResearchPage p={p} /> : <ModelPage p={p} />
  ) : path === "/models" ? <Models /> : path === "/docs" ? <Docs /> : path === "/about" ? <About /> : (
    <section className="wrap inner not-found"><Label>404</Label><h1>Page not found</h1><p>The address may have changed. Browse the project directory or return to the homepage.</p><TextLink href="/">Return to the lab</TextLink></section>
  );
  return <div id="top"><a className="skip" href="#main">Skip to content</a><Header path={path} /><main id="main" tabIndex="-1">{page}</main><Footer /></div>;
}
