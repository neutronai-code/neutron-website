import React, { useState } from "react";
const articles = import.meta.glob("./docs/*.md", {
  eager: true,
  import: "default",
});
import { projects, site } from "./content";
import { Header, Footer, Arrow, Label } from "./components/Shell";
import Diagram from "./components/Diagram";
import Field from "./components/Field";
import ModelPage from "./components/ModelPage";
import ResearchPage from "./components/ResearchPage";
import FoundryPage, { FoundryTeaser } from "./components/FoundryPage";
import { TextLink } from "./components/Editorial";

function Card({ p }) {
  return (
    <a className="project" href={p.path}>
      <Diagram p={p} />
      <div className="card-meta mono">{p.type}</div>
      <div className="card-title">
        <h3>{p.title}</h3>
        <Arrow dir="up" />
      </div>
      <p>{p.summary}</p>
    </a>
  );
}
function ProjectIndex() {
  const [area, setArea] = useState("All areas");
  return (
    <section className="index wrap" id="projects">
      <Label>Lab directory</Label>
      <div className="section-head">
        <h2>
          Project index
          <span className="counter">
            / {String(projects.length).padStart(2, "0")}
          </span>
        </h2>
        <div className="filter">
          <span aria-hidden="true">☷</span>
          <select
            aria-label="Filter project index by area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          >
            {["All areas", ...new Set(projects.map((p) => p.type))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="cards">
        {projects
          .filter((p) => area === "All areas" || p.type === area)
          .map((p) => (
            <Card p={p} key={p.id} />
          ))}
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
            <Label>Independent AI research lab</Label>
            <h1>
              Code is the
              <br />
              proving ground<span>.</span>
            </h1>
            <p>{site.description}</p>
            <div className="actions">
              <a className="btn primary" href="#projects">
                Explore projects <Arrow dir="down" />
              </a>
              <a className="text-link" href="/about">
                About the lab <Arrow />
              </a>
            </div>
          </div>
          <Field />
          <span className="cross tl" />
          <span className="cross tr" />
          <span className="cross bl" />
          <span className="cross br" />
        </div>
      </section>
      <section className="wrap lab-thesis">
        <Label>One connected research program</Label>
        <h2>Models learn from execution.<br />Tools bring the learning home.</h2>
        <div className="thesis-grid">
          <div><span className="mono">01 / Specialize</span><h3>Models with a job to do.</h3><p>Quark completes and rewrites code. Hadron reasons, synthesizes and patches. We adapt open-weight foundations to the distinct demands of editors and agents.</p><TextLink href="/models">Explore the models</TextLink></div>
          <div><span className="mono">02 / Verify</span><h3>Feedback that can be run.</h3><p>Repository tests, held-out tasks and executable rewards connect data quality to behavior. We report regressions and limits alongside the useful results.</p><TextLink href="/research">Inside the research</TextLink></div>
          <div><span className="mono">03 / Build</span><h3>A place to put it to work.</h3><p>Foundry connects local inference and multi-provider agents to the native workbench, with permission controls, isolated worktrees and code review.</p><TextLink href="/ide">Meet Foundry</TextLink></div>
        </div>
      </section>
      <ProjectIndex />
      <FoundryTeaser />
    </>
  );
}
function Breadcrumb({ name, parent }) {
  return (
    <div className="crumb mono">
      <a href="/">Lab</a> /{" "}
      {parent && (
        <>
          <a href="/models">Models</a> /{" "}
        </>
      )}
      {name}
    </div>
  );
}
function Models() {
  return (
    <section className="wrap inner">
      <Breadcrumb name="Models" />
      <Label>Research directory / Models</Label>
      <h1>
        Language models<span>.</span>
      </h1>
      <p className="lede">
        Two model families, two kinds of work. Quark brings sparse completion to the cursor; Hadron explores reasoning, synthesis and repository patching. Both build on existing open-weight foundations—not pretraining from scratch.
      </p>
      <div className="cards model-cards">
        {projects
          .filter((p) => p.type === "Language model")
          .map((p) => (
            <Card key={p.id} p={p} />
          ))}
      </div>
      <div className="model-directory-note prose">
        <Label>Choose the right interface</Label>
        <h2>Specialization is the point.</h2>
        <p>Use Quark’s completion endpoint for FIM and region rewrites. Use Hadron’s chat template for synthesis and structured patches. The current 12B models activate 2.5B parameters per token, but still carry 12B parameters of weights; runtime memory and latency depend on quantization, hardware and context.</p>
        <p>Quark v0.8-nes is the recommended editor release. Hadron SFT2 is the viable reasoning research checkpoint; RL1 is an unbenchmarked experiment. Foundry’s local chat profile is a separate 4B integration artifact, not the model behind the SFT2 results.</p>
        <div className="actions"><TextLink href="https://huggingface.co/neutronai-code">Public model repositories ↗</TextLink><TextLink href="/research">How we evaluate</TextLink></div>
      </div>
    </section>
  );
}
function Docs() {
  return (
    <article className="wrap inner">
      <Breadcrumb name="Documentation" />
      <Label>Lab reference</Label>
      <h1>
        Documentation<span>.</span>
      </h1>
      <p className="lede">
        Practical references for model inference, execution-verified training and the Foundry workbench. Start with a task, then choose the right runtime and checkpoint.
      </p>
      <div className="docs-layout">
        <aside>
          <h3 className="mono">On this page</h3>
          {projects.map((p) => (
            <a href={"#" + p.id} key={p.id}>
              {p.no} / {p.title}
            </a>
          ))}
        </aside>
        <div>
          {projects.map((p) => (
            <section className="doc-entry" id={p.id} key={p.id}>
              <Label>{p.type}</Label>
              <h2>{p.title}</h2>
              <div
                className="prose"
                dangerouslySetInnerHTML={{
                  __html: articles[`./docs/${p.id}.md`],
                }}
              />
              <a className="text-link" href={p.path}>
                Project overview <Arrow />
              </a>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
function About() {
  return (
    <article className="wrap inner">
      <Breadcrumb name="About" />
      <div className="about-top">
        <Label>Lab profile</Label>
        <h1>
          About NeutronAI<span>.</span>
        </h1>
        <p className="lede">{site.description}</p>
      </div>
      <div className="notes">
        <section>
          <span className="mono">§ 01</span>
          <h2>The project</h2>
          <p>
            NeutronAI is an independent, open coding-model research lab. We specialize in supervised adaptation and execution-verified reinforcement learning for software engineering: small active footprints, useful editor ergonomics and answers that can be tested. Our models build on the work of the open-weight community, including JetBrains Mellum and Qwen.
          </p>
        </section>
        <section>
          <span className="mono">§ 02</span>
          <h2>Areas of work</h2>
          <div className="about-links">
            {projects.map((p) => (
              <a href={p.path} key={p.id}>
                {p.title} <Arrow />
              </a>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
export default function App({ path }) {
  let p = projects.find((p) => p.path === path);
  let page =
    path === "/" ? (
      <Home />
    ) : p ? (
      p.id === "ide" ? <FoundryPage /> : p.id === "training" ? <ResearchPage p={p} /> : <ModelPage p={p} />
    ) : path === "/models" ? (
      <Models />
    ) : path === "/docs" ? (
      <Docs />
    ) : path === "/about" ? (
      <About />
    ) : (
      <section className="wrap inner">
        <Label>404</Label>
        <h1>Page not found.</h1>
        <a href="/" className="text-link">
          Return to the lab <Arrow />
        </a>
      </section>
    );
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main">{page}</main>
      <Footer />
    </div>
  );
}
