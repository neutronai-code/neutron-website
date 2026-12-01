import React, { useState } from "react";
import { Section, TextLink, Note } from "./Editorial";
import { Label } from "./Shell";

const dimensions = {
  "neutron-workspace-atmosphere-dark": [1505, 1005],
  "neutron-workspace-atmosphere-light": [1505, 1005],
  "foundry-restricted-mode": [1440, 900],
  "model-picker-grouped": [1800, 1128],
  "agent-permission-carousel": [1800, 1128],
  "native-diff-review": [1800, 1128],
};

export function Screenshot({ name, alt, caption, eager = false }) {
  return <figure className="product-shot">
    <a href={`/foundry/${name}-1800.png`} aria-label={`Open full resolution screenshot: ${alt}`}>
      <img src={`/foundry/${name}-1800.png`} srcSet={`/foundry/${name}-960.png 960w, /foundry/${name}-1800.png ${dimensions[name]?.[0] || 1500}w`} sizes={eager ? "(min-width: 1432px) 1286px, 92vw" : "(max-width: 760px) 90vw, 60vw"} width={dimensions[name]?.[0] || 1500} height={dimensions[name]?.[1] || 1000} loading={eager ? "eager" : "lazy"} decoding="async" alt={alt} />
    </a>
    {caption && <figcaption>{caption}<a className="image-link" href={`/foundry/${name}-1800.png`}>Full resolution ↗<span className="sr-only">: {alt}</span></a></figcaption>}
  </figure>;
}
function InterfaceShowcase() {
  const [theme, setTheme] = useState("dark");
  const [view, setView] = useState("workbench");
  const workspace = view === "workspace";
  return <div className="interface-showcase" data-theme={theme}>
    <div className="showcase-toolbar">
      <div className="segmented" role="group" aria-label="Interface view">
        <button onClick={() => setView("workbench")} aria-pressed={!workspace}>Workbench</button><button onClick={() => setView("workspace")} aria-pressed={workspace}>Workspace</button>
      </div>
      <div className="segmented" role="group" aria-label="Interface theme">
        <button onClick={() => setTheme("dark")} aria-pressed={theme === "dark"}>Dark</button><button onClick={() => setTheme("light")} aria-pressed={theme === "light"}>Light</button>
      </div>
    </div>
    <div aria-live="polite"><Screenshot name={workspace ? `neutron-workspace-atmosphere-${theme}` : `neutron-foundry-${theme}`} alt={`Neutron Foundry ${theme} theme: ${workspace ? "Workspace launchpad with project resume, Hadron composer and local AI readiness" : "native workbench with code editor, Foundry rail and agent chat"}`} eager caption={`${workspace ? "The Workspace launchpad shows recent projects and local model readiness." : "The workbench brings the code editor and agent chat into one window."} Screenshot of the ${theme} theme, not a running IDE.`} /></div>
  </div>;
}
export function FoundryTeaser() {
  return <section className="foundry-teaser">
    <div className="wrap teaser-layout">
      <a href="/ide" className="teaser-image"><img src="/foundry/neutron-foundry-dark-960.png" width="1500" height="1000" loading="lazy" alt="Neutron Foundry desktop workbench with code and agent chat in Foundry Dark" /></a>
      <div><Label>The desktop workbench</Label><h2>Neutron Foundry</h2><p>Run Quark completions and local Hadron chat in the editor. Connect OpenCode agents when you need them, then inspect proposed changes in native diff review.</p><TextLink href="/ide">Inside the IDE</TextLink><p className="teaser-note">Built on Code-OSS. Local model runtimes use loopback; external providers require configuration.</p></div>
    </div>
  </section>;
}
export default function FoundryPage() {
  return <article className="wrap inner foundry-page">
    <nav className="crumb" aria-label="Breadcrumb"><a href="/">Lab</a><span aria-hidden="true">/</span><span aria-current="page">Neutron Foundry</span></nav>
    <div className="foundry-heading"><div><Label>Desktop IDE</Label><h1>Neutron Foundry</h1><div className="foundry-identity"><img src="/foundry/neutron.svg" width="36" height="36" alt="Official Neutron Foundry atom mark" /><span>Built on Code-OSS</span></div></div><div><p className="lede">Local coding models and agent sessions in a native editor. Run completions with Quark, investigate code with Hadron, and review changes before accepting them.</p><div className="actions"><a className="btn primary" href="#showcase">View the interface ↓</a><TextLink href="#getting-started">Setup & availability</TextLink></div></div></div>
    <div id="showcase"><InterfaceShowcase /></div>
    <div className="product-principles"><span>Local inference</span><span>Native Monaco review</span><span>OpenCode integration</span><span>No Microsoft telemetry</span></div>
    <Section id="local" title="Completion and local chat" intro="Quark generates code at the cursor. The local Hadron runtime handles questions and proposed edits through chat.">
      <div className="two-col copy-grid"><div><span className="status">Implemented / Quark</span><h3>At the cursor</h3><p>Streaming ghost text, repository-aware FIM prompts, cache warmup and hardware calibration. Quark uses local llama-server inference and adapts prompt budgets to the device. Diagnostic checks can reject completions that introduce new syntax or type errors.</p><TextLink href="/models/quark">Quark architecture and results</TextLink></div><div><span className="status">Implemented / Hadron</span><h3 className="model-heading"><img src="/foundry/neutron-ai.svg" width="28" height="28" alt="" />In the conversation</h3><p>Ask about attached code, edit a selection, or investigate with a bounded local agent. Hadron’s local agent can list files, read files and propose edits. It stages changes for native review rather than writing directly to your files.</p><TextLink href="/models/hadron">Explore Hadron research</TextLink></div></div>
      <Screenshot name="neutron-local-models" alt="Local Models dashboard showing Quark, Hadron and agent engine readiness with setup controls" caption="The Local Models dashboard reports runtime readiness and provides setup controls." />
      <Note><strong>Check the loaded checkpoint.</strong> Foundry’s supplied local Hadron profile uses a 4B smoke/integration artifact; it is not the evaluated Mellum2.1 SFT2 checkpoint. Its Fast Quark profile references v0.4, while v0.5 is the latest completed 1.5B research release. Choose and verify the checkpoint you load. No SFT2 benchmark is a score for Foundry’s default chat model.</Note>
      <p className="fine-print">Next-edit prediction is beta. Rename suggestions and model-generated rewrites are separate paths; the latter is gated by measured hardware throughput. Cold prefill can be slow on integrated GPUs. A typing debounce is not an end-to-end inference latency guarantee.</p>
    </Section>
    <Section id="agents" title="OpenCode sessions" intro="OpenCode manages agent sessions and tool execution. The model provider is configured separately.">
      <div className="engine-heading"><img src="/foundry/opencode-dark.svg" width="24" height="30" alt="" /><h3>Native chat and tool activity</h3></div>
      <p>Foundry connects OpenCode sessions to native chat, streaming reasoning, tool cards, MCP integrations and session history. Use a managed local engine, an existing service or an explicitly configured external server. Provider-grouped model selection keeps the serving provider visible instead of hiding it behind the routing engine.</p>
      <Screenshot name="neutron-atmosphere-chat" alt="Native Foundry chat with an OpenCode agent session alongside the editor" caption="An OpenCode session alongside the code editor, with tool activity in native chat." />
      <details className="screenshot-detail"><summary>Inspect the model picker</summary><Screenshot name="model-picker-grouped" alt="Native model picker with grouped provider tabs and available chat models" caption="Provider availability depends on your OpenCode configuration, credentials and model capabilities." /></details>
      <Note>Local Quark and Hadron communicate over loopback. Configuring a cloud provider or external server changes that boundary: the context you submit is sent to that service. Model downloads and extension discovery also require network access. Local-first does not mean every possible workflow is offline.</Note>
    </Section>
    <Section id="review" title="Permissions and diff review" intro="Review proposed changes in Monaco. Guarded tool calls require an explicit approval or a matching saved rule.">
      <Screenshot name="native-diff-review" alt="Monaco multi-file diff review showing proposed agent changes in native editor panes" caption="Inspect changes across files with native diffs before accepting them." />
      <div className="two-col copy-grid"><div><h3>Tool permissions</h3><p>Guarded tool requests surface their operation parameters above the composer. Allow once, save an allow rule, or reject. OpenCode supports persistent permission patterns; granting one deliberately changes what needs approval next time.</p></div><div><h3>Recovery with preconditions</h3><p>Restore file changes from the latest complete OpenCode turn only when the recorded states still match. Unsaved edits, intervening changes or unsafe paths block restoration. Conversation history is not rewritten.</p></div></div>
      <Screenshot name="agent-permission-carousel" alt="Inline tool permission carousel with Allow once, Always allow and Reject options" caption="Tool approval controls appear above the chat composer." />
    </Section>
    <Section id="trust" title="Workspace trust and isolation" intro="Trust gates AI features. Worktrees separate file changes. Neither provides an operating system security boundary.">
      <div className="decision-list"><div><span className="mono">Workspace Trust</span><h3>Pause before inference</h3><p>Untrusted folders suspend Quark, disable local Hadron modes and pause OpenCode sessions. No agent server is spawned until workspace trust is established.</p></div><div><span className="mono">Git worktrees</span><h3>Separate the experiment</h3><p>Create detached worktrees outside the active workspace from a committed HEAD. Strict cleanliness checks protect uncommitted and ignored files on removal. Worktrees separate changes; they are not an OS security sandbox.</p></div><div><span className="mono">Development tasks</span><h3>Coordinate without surprise</h3><p>Track ready, in-progress, blocked and completed work; link tasks to sessions. Creating a task does not launch an agent. You decide when to hand over the brief.</p></div></div>
      <Screenshot name="foundry-restricted-mode" alt="Foundry Restricted Mode workspace trust dialog" caption="AI features remain paused in an untrusted workspace." />
      <p>Optional test-checked Quark completions require local Docker and a trusted workspace. They run with networking disabled in ephemeral containers. Other editor actions and the research verifier do not inherit that isolation.</p>
    </Section>
    <Section id="getting-started" title="Setup and availability" intro="The desktop workbench includes implemented features and beta next edit suggestions. Verified installer links are not yet listed on this site.">
      <div className="feature-status"><div><span className="status">Implemented & validated</span><p>Workspace and Local Models panes; Foundry rail; Quark inline completion; local Hadron Ask, Inline and reviewed Agent modes; OpenCode integration; tasks and isolated worktrees.</p></div><div><span className="status beta">Beta</span><p>Quark next-edit suggestions. Results and responsiveness depend on model, prompt budget and calibrated hardware capability.</p></div><div><span className="status inactive">Inactive upstream prototypes</span><p>The comparative Agents Window and mobile web shell are not part of the active Foundry desktop experience.</p></div></div>
      <h3>Start with a trusted workspace</h3><ol className="setup-steps"><li>Open Workspace, then Local Models. Confirm the model size and download the weights you intend to run.</li><li>Check runtime readiness and hardware calibration. Quark 12B Q4_K_M is an 8.07 GB file; leave room for the editor, runtime and context cache.</li><li>Use Hadron locally, or configure OpenCode and your chosen provider. Review permissions before enabling agent tools.</li><li>Inspect proposed changes in native diff review. Use an isolated worktree for experiments you want to keep separate.</li></ol>
      <p>Foundry is an MIT-licensed desktop project with packaging targets for Windows, macOS and Linux, on x64 and ARM64. Packaging targets are not a promise of a signed installer for every platform. Installer links and release dates are not currently listed here. This page documents the desktop experience and setup workflow, not a binary release announcement.</p>
      <div className="actions"><TextLink href="/docs#ide">Read the Foundry reference</TextLink><TextLink href="https://huggingface.co/neutronai-code">Browse public model weights ↗</TextLink></div>
    </Section>
  </article>;
}
