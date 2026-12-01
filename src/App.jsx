import React, { useState } from "react";
const articles = import.meta.glob("./docs/*.md", {
  eager: true,
  import: "default",
});
import { projects, site } from "./content";
import { Header, Footer, Arrow, Label } from "./components/Shell";
import Diagram from "./components/Diagram";
import Field from "./components/Field";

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
              Intelligence,
              <br />
              from scratch<span>.</span>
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
      <ProjectIndex />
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
        Hadron and Quark are the two language model projects at NeutronAI.
      </p>
      <div className="cards model-cards">
        {projects
          .filter((p) => p.type === "Language model")
          .map((p) => (
            <Card key={p.id} p={p} />
          ))}
      </div>
    </section>
  );
}
function Detail({ p }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <article className="wrap inner">
      <Breadcrumb name={p.title} parent={p.type === "Language model"} />
      <div className="detail-top">
        <div>
          <Label>
            {p.type} / {p.no}
          </Label>
          <h1>
            {p.title}
            <span>.</span>
          </h1>
          <p className="lede">{p.intro}</p>
          <a className="text-link" href={"/docs#" + p.id}>
            Documentation <Arrow />
          </a>
        </div>
        <Diagram p={p} />
      </div>
      <div className="notes">
        {p.sections.map(([title, text], i) => (
          <section key={title}>
            <span className="mono">§ 0{i + 1}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <a className="next" href={next.path}>
        <span className="mono">Next project</span>
        {next.title} <Arrow />
      </a>
    </article>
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
        An index to the lab’s projects. Technical references will be added here
        as they are published.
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
            NeutronAI brings language model research, training systems, and
            developer tools into one independent engineering project. This site
            is the public directory of that work.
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
      <Detail p={p} />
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
