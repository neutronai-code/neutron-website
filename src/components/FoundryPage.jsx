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
  const [width, height] = dimensions[name] || [1500, 1000];
  return <figure className="product-shot">
    <a href={`/foundry/${name}-1800.png`} aria-label={`Open full resolution screenshot: ${alt}`}>
      <img src={`/foundry/${name}-960.png`} srcSet={`/foundry/${name}-960.png 960w, /foundry/${name}-1800.png ${width}w`} sizes={eager ? "(max-width: 720px) 90vw, 1280px" : "(max-width: 720px) 90vw, 760px"} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" alt={alt} />
    </a>
    {caption && <figcaption><span>{caption}</span><span className="image-action">Full resolution <span aria-hidden="true">↗</span></span></figcaption>}
  </figure>;
}

function InterfaceShowcase() {
  const [theme, setTheme] = useState("dark");
  const [view, setView] = useState("workbench");
  const workspace = view === "workspace";
  return <div className="interface-showcase" data-theme={theme}>
    <div className="showcase-toolbar">
      <div className="segmented" role="group" aria-label="Interface view"><button onClick={() => setView("workbench")} aria-pressed={!workspace}>Workbench</button><button onClick={() => setView("workspace")} aria-pressed={workspace}>Workspace</button></div>
      <div className="segmented" role="group" aria-label="Interface theme"><button onClick={() => setTheme("dark")} aria-pressed={theme === "dark"}>Dark</button><button onClick={() => setTheme("light")} aria-pressed={theme === "light"}>Light</button></div>
    </div>
    <div aria-live="polite"><Screenshot name={workspace ? `neutron-workspace-atmosphere-${theme}` : `neutron-foundry-${theme}`} alt={`Neutron Foundry ${theme} theme: ${workspace ? "Workspace launchpad with project resume, Hadron composer and local AI readiness" : "native workbench with code editor, Foundry rail and agent chat"}`} eager caption={workspace ? `Workspace in the ${theme} theme. Resume a project, check local runtime readiness, or begin a Hadron conversation.` : `Workbench in the ${theme} theme. Source editing, model controls, and agent sessions use the native interface.`} /></div>
    <p className="preview-note">Actual product screenshots. This preview switches static views and does not run the IDE.</p>
  </div>;
}

export function FoundryTeaser() {
  return <section className="foundry-teaser">
    <div className="wrap foundry-teaser-grid"><div><Label>Neutron Foundry</Label><h2>A desktop interface for the lab's models and your configured agents.</h2><p>Use Quark for local inline completion. Ask Hadron about attached code. Connect OpenCode providers when a task calls for an external model. Proposed edits and permission requests stay available for review.</p><TextLink href="/ide">Inspect the Foundry workflow</TextLink></div><a href="/ide" className="teaser-image"><img src="/foundry/neutron-foundry-dark-960.png" width="960" height="640" loading="lazy" alt="Neutron Foundry desktop workbench in Foundry Dark" /></a></div>
  </section>;
}

export default function FoundryPage() {
  return <article className="wrap inner foundry-page">
    <div className="crumb"><a href="/">NeutronAI</a><span aria-hidden="true">/</span>Neutron Foundry</div>
    <div className="foundry-heading"><div><Label>Desktop development environment</Label><h1>Local models and reviewed agent work in one workbench.</h1><p className="lede">Neutron Foundry is a Code-OSS desktop IDE. It integrates Quark completion, Hadron chat, and OpenCode sessions into native editor surfaces instead of a separate embedded application.</p><div className="actions"><a className="btn primary" href="#showcase">View the interface<span aria-hidden="true">↓</span></a><TextLink href="#getting-started">Setup and availability</TextLink></div></div><dl className="foundry-spec"><div><dt>Foundation</dt><dd>Code-OSS and Monaco</dd></div><div><dt>Local runtime</dt><dd>Authenticated loopback llama-server</dd></div><div><dt>Agent engine</dt><dd>Optional OpenCode integration</dd></div><div><dt>Project license</dt><dd>MIT</dd></div></dl></div>
    <div id="showcase"><InterfaceShowcase /></div>
    <div className="integration-strip"><div><strong>Quark</strong><span>Inline completion and beta next edits</span></div><div><strong>Hadron</strong><span>Local chat, selection edits, and a bounded agent</span></div><div><strong>OpenCode</strong><span>Configured providers and guarded tool sessions</span></div></div>

    <Section id="local" className="foundry-local" title="Completion and conversation use different runtimes." intro="The Local Models panel exposes checkpoint identity, model files, server readiness, and hardware calibration in the editor.">
      <div className="model-integration-records"><article><div><span>Quark integration</span><h3>At the cursor</h3></div><p>Streaming ghost text uses repository context, prompt caching, idle warmup, and hardware calibration. Quark runs through local llama-server inference with prompt budgets selected for the device. Diagnostics can reject candidates that introduce syntax or type errors.</p><TextLink href="/models/quark">Quark model record</TextLink></article><article><div><span>Hadron integration</span><h3>Chat and reviewed edits</h3></div><p>Ask about attached files, rewrite a selection, or investigate with a bounded local agent. The agent can list files, read files, and propose exact edits. Changes are staged for native review rather than written directly.</p><TextLink href="/models/hadron">Hadron model record</TextLink></article></div>
      <Screenshot name="neutron-local-models" alt="Local Models dashboard showing Quark, Hadron and agent engine readiness with setup controls" caption="Model readiness and runtime management are part of the editor workspace." />
      <Note><strong>A runtime profile does not define a research result.</strong> Foundry's supplied local Hadron profile uses a 4B smoke and integration artifact. It is not the evaluated Mellum2.1 SFT2 checkpoint. Its Fast Quark profile references v0.4, while v0.5 is the latest completed 1.5B research release. Verify the checkpoint you load before attributing any published score.</Note>
      <p className="fine-print">Next edit prediction is beta. Rename suggestions and model generated rewrites use separate providers. Model rewrites are gated by measured hardware throughput. Cold prefill can be slow on integrated GPUs. A typing debounce is not an end to end latency measurement.</p>
    </Section>

    <Section id="agents" className="foundry-agents" title="OpenCode supplies the agent engine. You select the provider." intro="Native sessions expose streaming reasoning, tool activity, MCP integrations, and history without obscuring which service answers.">
      <div className="agent-account"><img src="/foundry/opencode-dark.svg" width="30" height="36" alt="" /><p>Connect a managed local engine, an existing OpenCode service, or an explicitly configured external server. The model picker groups models by serving provider and filters entries by chat and tool capability. Provider availability depends on your configuration and credentials.</p></div>
      <Screenshot name="neutron-atmosphere-chat" alt="Native Foundry chat with an OpenCode agent session alongside the editor" caption="Conversation, tool activity, and source code remain in the same workbench." />
      <details className="screenshot-detail"><summary>Inspect provider grouped model selection</summary><Screenshot name="model-picker-grouped" alt="Native model picker with grouped provider tabs and available chat models" caption="The serving provider is visible separately from the OpenCode routing engine." /></details>
      <Note>Local Quark and Hadron communicate over loopback. A cloud provider or external server receives the context you submit to it. Model downloads and extension discovery also require network access. Local inference does not make every configured workflow offline.</Note>
    </Section>

    <Section id="review" className="foundry-review" title="Agent actions have a native review surface." intro="Proposed changes, tool arguments, and restoration preconditions remain visible before you accept or undo an operation.">
      <Screenshot name="native-diff-review" alt="Monaco multi-file diff review showing proposed agent changes in native editor panes" caption="Inspect multi-file changes in native Monaco diff editors before accepting them." />
      <div className="review-records"><article><h3>Permission for a specific operation</h3><p>Guarded requests show their operation parameters above the composer. Allow one invocation, save an allow rule, or reject the call. Persistent OpenCode permission patterns change which operations require approval later.</p></article><article><h3>Restoration with state checks</h3><p>Restore file changes from the latest complete OpenCode turn only when recorded states still match. Unsaved edits, intervening changes, or unsafe paths block restoration. Conversation history remains intact.</p></article></div>
      <Screenshot name="agent-permission-carousel" alt="Inline tool permission carousel with Allow once, Always allow and Reject options" caption="A guarded tool call remains attached to the conversation until it is approved or rejected." />
    </Section>

    <Section id="trust" className="foundry-trust" title="Workspace trust, isolation, and test execution are separate controls." intro="Each control answers a different operational question. None makes arbitrary project code safe by itself.">
      <div className="trust-register"><article><h3>Workspace Trust</h3><p>Untrusted folders suspend Quark, disable local Hadron modes, and pause OpenCode sessions. No agent server starts before workspace trust is established.</p></article><article><h3>Git worktrees</h3><p>Create detached worktrees outside the active workspace from a committed HEAD. Strict cleanliness checks protect uncommitted and ignored files during removal. Worktrees are not an OS security sandbox.</p></article><article><h3>Development tasks</h3><p>Track ready, in progress, blocked, and completed work with links to sessions. Creating a task does not launch an agent. You choose when to submit its brief.</p></article></div>
      <Screenshot name="foundry-restricted-mode" alt="Foundry restricted mode workspace trust dialog" caption="Local AI features remain paused while the workspace is untrusted." />
      <p>Optional test checked Quark completions require local Docker and a trusted workspace. They run without networking in ephemeral containers. This workflow does not sandbox every editor action or the research verifier.</p>
    </Section>

    <Section id="getting-started" className="foundry-setup" title="Implementation status and setup." intro="The active desktop workbench is documented separately from beta features and inactive upstream prototypes.">
      <div className="feature-status"><div><span>Implemented and validated</span><p>Workspace and Local Models panes. Foundry rail. Quark inline completion. Local Hadron Ask, Inline, and reviewed Agent modes. OpenCode integration. Development tasks and isolated worktrees.</p></div><div><span>Beta</span><p>Quark next edit suggestions. Results and responsiveness depend on the model, prompt budget, and calibrated hardware capability.</p></div><div><span>Inactive upstream prototypes</span><p>The comparative Agents Window and mobile web shell are not part of the active Foundry desktop experience.</p></div></div>
      <div className="setup-layout"><h3>Start with a trusted workspace</h3><ol className="setup-steps"><li>Open Workspace, then Local Models. Confirm the checkpoint and file size before downloading weights.</li><li>Check runtime readiness and hardware calibration. Quark 12B Q4_K_M is an 8.07 GB file. Leave memory for the editor, runtime, and context cache.</li><li>Use Hadron locally or configure OpenCode with your chosen provider. Review permissions before enabling agent tools.</li><li>Inspect proposed changes in native diff review. Use an isolated worktree for changes that should stay separate from the current checkout.</li></ol></div>
      <p>Foundry is an MIT licensed desktop project with packaging targets for Windows, macOS, and Linux on x64 and ARM64. These targets do not establish the availability of signed installers for every platform. Installer links and release dates are not listed here. This page describes the desktop experience and setup workflow.</p>
      <div className="actions"><TextLink href="/docs#ide">Read the Foundry reference</TextLink><TextLink href="https://huggingface.co/neutronai-code">Browse public model weights</TextLink></div>
    </Section>
  </article>;
}
