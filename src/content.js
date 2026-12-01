// Public project records. IDs and paths are also stable documentation anchors.
export const projects = [
  {
    id: "hadron", path: "/models/hadron", no: "01", type: "Language model", title: "Hadron",
    summary: "Code synthesis and repository patches from a reasoning model adapted from Mellum2.1 Thinking.",
    intro: "Hadron is our model family for code synthesis and debugging. SFT2 adapts Mellum2.1 Thinking to produce runnable code and structured patches across files.",
    detail: "SFT2 · Research checkpoint",
    interface: "Chat and structured patches",
  },
  {
    id: "quark", path: "/models/quark", no: "02", type: "Language model", title: "Quark",
    summary: "Inline code completion and next edit prediction. The current 12B model activates 2.5B parameters per token.",
    intro: "Quark completes code at the cursor and predicts edits from recent changes. The current release combines fill in the middle completion with region rewriting in one sparse model.",
    detail: "v0.8-nes · Recommended editor release",
    interface: "Completion and region rewriting",
  },
  {
    id: "training", path: "/research", no: "03", type: "Infrastructure", title: "Training systems",
    summary: "Dataset construction and model adaptation using repository tests, executable rewards and independent evaluation tasks.",
    intro: "We develop datasets and training systems for coding models. Executing candidate code gives us a feedback signal for adaptation and a way to examine failures.",
    detail: "SFT and verifiable rewards",
    interface: "Training and evaluation",
  },
  {
    id: "ide", path: "/ide", no: "04", type: "Developer tools", title: "Neutron Foundry",
    summary: "A desktop IDE connecting local Quark and Hadron runtimes with OpenCode agents and native code review.",
    intro: "Neutron Foundry is a desktop IDE built on Code-OSS. It integrates local model inference and OpenCode agent sessions into the native editor, with explicit permissions and diff review.",
    detail: "Desktop IDE · Code-OSS",
    interface: "Local inference and agent workflows",
  },
];
export const routes = ["/", "/models", ...projects.map((p) => p.path), "/docs", "/about"];
export const pageTitle = (path) => path === "/"
  ? "NeutronAI | Independent AI research"
  : `${projects.find((p) => p.path === path)?.title || { "/docs": "Documentation", "/about": "About", "/models": "Models" }[path] || "Page not found"} | NeutronAI`;
export const site = {
  description: "NeutronAI develops open coding models and the systems to train, evaluate and use them. Quark handles editor completion. Hadron investigates code synthesis. Foundry brings local inference into a desktop IDE.",
};
export const nav = [["Models", "/models"], ["Research", "/research"], ["Foundry", "/ide"], ["About", "/about"]];
export const hf = (name) => `https://huggingface.co/neutronai-code/${name}`;
export const modelIds = {
  quark: "Quark-12B-A2.5B-v0.8-nes",
  hadron: "Hadron-Mellum2.1-12B-A2.5B-sft2",
};
export const pageDescription = (path) => projects.find((p) => p.path === path)?.intro || {
  "/models": "Open coding models built on Mellum and Qwen: Quark for editor completion and next edits; Hadron for code synthesis and repository patches.",
  "/docs": "Inference commands, prompt formats, evaluation protocols and setup references for NeutronAI models and the Neutron Foundry desktop IDE.",
  "/about": "NeutronAI is an independent AI research lab developing specialized coding models, training systems and a desktop IDE for local inference.",
}[path] || site.description;
