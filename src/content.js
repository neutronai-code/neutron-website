// Public project records. IDs and paths are also stable documentation anchors.
export const projects = [
  {
    id: "hadron", path: "/models/hadron", no: "01", type: "Language model", title: "Hadron",
    summary: "Reasoning, code synthesis and reviewed repository patches. Built on Mellum2.1 Thinking.",
    intro: "Reason through the problem. Put the answer to the test. Hadron is our open-weight family for code synthesis, debugging and multi-file patches.",
  },
  {
    id: "quark", path: "/models/quark", no: "02", type: "Language model", title: "Quark",
    summary: "Sparse intelligence for the editor: inline completion and next-edit prediction, with 2.5B active parameters.",
    intro: "Intelligence at the point of editing. Quark fills the gap in your code and predicts what needs to change next—not what to say next.",
  },
  {
    id: "training", path: "/research", no: "03", type: "Infrastructure", title: "Training systems",
    summary: "Real repositories, executable rewards and a training curriculum shaped by what the model can verify.",
    intro: "We train against an observable outcome: does the code work? Execution connects our datasets, model development and evaluation.",
  },
  {
    id: "ide", path: "/ide", no: "04", type: "Developer tools", title: "Neutron Foundry",
    summary: "A local-first desktop workbench. Quark, Hadron and multi-provider agents, native to the editor.",
    intro: "Your code. Your models. Your workbench. Local intelligence and multi-provider agents, integrated into a native desktop IDE.",
  },
];
export const routes = ["/", "/models", ...projects.map((p) => p.path), "/docs", "/about"];
export const pageTitle = (path) => path === "/"
  ? "NeutronAI — Independent Research Lab"
  : `${projects.find((p) => p.path === path)?.title || { "/docs": "Documentation", "/about": "About", "/models": "Models" }[path] || "Page not found"} — NeutronAI`;
export const site = {
  description: "An open coding-model lab turning execution into a learning signal. We adapt open-weight models for software engineering—and build the training systems and local-first tools to put them to work.",
};
export const nav = [["Models", "/models"], ["Research", "/research"], ["Foundry IDE", "/ide"], ["About", "/about"]];
export const hf = (name) => `https://huggingface.co/neutronai-code/${name}`;
export const modelIds = {
  quark: "Quark-12B-A2.5B-v0.8-nes",
  hadron: "Hadron-Mellum2.1-12B-A2.5B-sft2",
};
export const pageDescription = (path) => projects.find((p) => p.path === path)?.intro || {
  "/models": "Open-weight coding models: Quark for editor completion and next edits; Hadron for reasoning, synthesis and repository patches.",
  "/research": "Execution-verified coding research, dataset construction and reinforcement learning with verifiable rewards at NeutronAI.",
  "/docs": "Practical references for NeutronAI models, execution-verified training and the Neutron Foundry desktop IDE.",
}[path] || site.description;
