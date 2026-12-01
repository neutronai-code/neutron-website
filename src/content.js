// Project copy lives here; IDs and paths remain stable as documentation grows.
export const projects = [
  {
    id: "hadron",
    path: "/models/hadron",
    no: "01",
    type: "Language model",
    title: "Hadron",
    summary: "Part of the NeutronAI language model family.",
    intro:
      "Hadron is a language model project within NeutronAI’s independent research program.",
    sections: [
      [
        "Project context",
        "Hadron and Quark make up the model side of NeutronAI. Their development sits alongside the lab’s work on training infrastructure.",
      ],
      [
        "Technical documentation",
        "Architecture notes, training details, and evaluations are not yet published. This page will link to the technical reference as it becomes available.",
      ],
    ],
  },
  {
    id: "quark",
    path: "/models/quark",
    no: "02",
    type: "Language model",
    title: "Quark",
    summary: "A second line of language model research.",
    intro:
      "Quark is a language model project developed alongside Hadron at NeutronAI.",
    sections: [
      [
        "Project context",
        "Quark belongs to the lab’s language model research program. The project index connects this work with the infrastructure and tools being developed around it.",
      ],
      [
        "Technical documentation",
        "Model specifications and evaluation results are not yet published. Future documentation will distinguish Quark’s design and training from Hadron’s.",
      ],
    ],
  },
  {
    id: "training",
    path: "/research",
    no: "03",
    type: "Infrastructure",
    title: "Training systems",
    summary: "The infrastructure behind our research.",
    intro: "The engineering work behind NeutronAI’s language model research.",
    sections: [
      [
        "Research and training",
        "Training infrastructure is a research area in its own right at NeutronAI. It connects the lab’s model development work with the systems needed to train those models.",
      ],
      [
        "Research notes",
        "Technical accounts of the training systems will be collected here. No training configurations, datasets, or experimental results have been published on this site yet.",
      ],
    ],
  },
  {
    id: "ide",
    path: "/ide",
    no: "04",
    type: "Developer tools",
    title: "NeutronAI IDE",
    summary: "An AI-native development environment.",
    intro: "An AI-native IDE is the developer tooling branch of NeutronAI.",
    sections: [
      [
        "Project context",
        "Alongside models and training infrastructure, NeutronAI is developing an integrated development environment. This is the home for its design and engineering documentation.",
      ],
      [
        "Availability",
        "An installation guide and product specifications are not yet published. The documentation index will collect these materials when available.",
      ],
    ],
  },
];
export const routes = [
  "/",
  "/models",
  ...projects.map((p) => p.path),
  "/docs",
  "/about",
];
export const pageTitle = (path) =>
  path === "/"
    ? "NeutronAI — Independent Research Lab"
    : `${projects.find((p) => p.path === path)?.title || { "/docs": "Documentation", "/about": "About", "/models": "Models" }[path] || "Page not found"} — NeutronAI`;
export const site = {
  description:
    "An independent AI research and engineering lab building language models, training infrastructure, and an AI-native IDE.",
};
export const nav = [
  ["Models", "/models"],
  ["Research", "/research"],
  ["IDE", "/ide"],
  ["About", "/about"],
];
