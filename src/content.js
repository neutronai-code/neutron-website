// Public project records. IDs and paths are also stable documentation anchors.
export const projects = [
  {
    id: "hadron",
    path: "/models/hadron",
    no: "01",
    type: "Language model",
    title: "Hadron",
    summary: "An open reasoning model for code synthesis, debugging, and repository patches, adapted from Mellum2.1 Thinking.",
    intro: "Hadron adapts JetBrains Mellum2.1 Thinking for code synthesis and structured repository edits. The current SFT2 checkpoint has been evaluated on executable synthesis tasks. Its reinforcement learning checkpoint remains an unbenchmarked experiment.",
    role: "Reasoning and repository edits",
    fact: "12B total parameters, 2.5B active per token",
    output: "Runnable code and SEARCH/REPLACE patches",
  },
  {
    id: "quark",
    path: "/models/quark",
    no: "02",
    type: "Language model",
    title: "Quark",
    summary: "A sparse completion model for inline code generation and next edit prediction, with 2.5B active parameters per token.",
    intro: "Quark completes missing code and predicts edits inside a marked region. It uses repository context and a suffix first prompt format rather than conversational prompting. The recommended v0.8 release combines both editor tasks in one sparse model.",
    role: "Completion and next edit prediction",
    fact: "8 routed experts selected from 64 per token",
    output: "Fill in the middle completions and region rewrites",
  },
  {
    id: "training",
    path: "/research",
    no: "03",
    type: "Research infrastructure",
    title: "Training systems",
    summary: "Dataset construction, supervised adaptation, and reinforcement learning evaluated with executable repository tests.",
    intro: "Our training infrastructure turns test results into dataset filters, evaluation scores, and reinforcement learning rewards. The same execution layer supports task mining, model comparisons, and repository agents across five language environments.",
    role: "Executable training and evaluation",
    fact: "119,294 FIM examples from 265 repositories",
    output: "Verified tasks, training traces, and test rewards",
  },
  {
    id: "ide",
    path: "/ide",
    no: "04",
    type: "Developer tools",
    title: "Neutron Foundry",
    summary: "A Code-OSS desktop workbench for local completion, model chat, configured agent providers, and native diff review.",
    intro: "Neutron Foundry integrates local model runtimes and OpenCode agent sessions into a Code-OSS desktop workbench. Proposed edits remain visible in native diffs, guarded tools request approval, and untrusted workspaces pause AI features.",
    role: "Desktop development environment",
    fact: "Local inference over authenticated loopback HTTP",
    output: "Completions, chat sessions, and reviewed changes",
  },
];

export const routes = ["/", "/models", ...projects.map((p) => p.path), "/docs", "/about"];
export const pageTitle = (path) => path === "/"
  ? "NeutronAI | Independent coding model research"
  : `${projects.find((p) => p.path === path)?.title || { "/docs": "Documentation", "/about": "About", "/models": "Models" }[path] || "Page not found"} | NeutronAI`;

export const site = {
  description: "NeutronAI develops open coding models, executable training systems, and a desktop environment for using them. Quark handles editor completion and next edits. Hadron produces reasoning, code, and repository patches. Foundry brings these workflows into a local workbench.",
};

export const nav = [["Models", "/models"], ["Research", "/research"], ["Foundry IDE", "/ide"], ["About", "/about"]];
export const hf = (name) => `https://huggingface.co/neutronai-code/${name}`;
export const modelIds = {
  quark: "Quark-12B-A2.5B-v0.8-nes",
  hadron: "Hadron-Mellum2.1-12B-A2.5B-sft2",
};

export const pageDescription = (path) => projects.find((p) => p.path === path)?.intro || {
  "/models": "Quark and Hadron are open coding models for editor completion, next edit prediction, reasoning, code synthesis, and repository patches.",
  "/research": "Executable dataset construction, supervised model adaptation, and reinforcement learning research from NeutronAI, including protocols and limitations.",
  "/docs": "Inference commands, prompt formats, evaluation protocols, and desktop setup references for NeutronAI models, training systems, and Foundry.",
  "/about": "NeutronAI is an independent research lab developing open coding models, executable training systems, and native developer tools.",
}[path] || site.description;
