# NeutronAI Context & Reference Materials

This directory contains authoritative technical documentation, design references, benchmark data, and visual branding assets for NeutronAI. It is provided for subsequent website development agents and engineers to build accurate, high-fidelity pages across the website (including `/models`, `/ide`, `/research`, and `/docs`).

---

## 1. Directory Structure

```
context/
├── README.md               # This briefing document
├── MODELS_CONTEXT.md       # Technical architecture, model lineage, and verified benchmarks
├── IDE_CONTEXT.md          # Neutron Foundry IDE architecture, design tokens, and UI specs
└── assets/                 # Official vector branding and high-resolution screenshots
    ├── neutron.svg                         # Official Neutron Foundry logo (lithium atom, 3 orbits, 4 particles)
    ├── neutron-atom.svg                    # Core atom vector mark
    ├── neutron-ai.svg                      # Hadron AI dynamic orbital swoop glyph
    ├── neutron-atom.png                    # High-resolution rasterized atom mark (360x360)
    ├── opencode-dark.svg                   # OpenCode agent engine icon (dark theme)
    ├── opencode-light.svg                  # OpenCode agent engine icon (light theme)
    ├── neutron-foundry-dark.png            # Full IDE workbench screenshot (Foundry Dark, 1500x1000)
    ├── neutron-foundry-light.png           # Full IDE workbench screenshot (Foundry Light, 1500x1000)
    ├── neutron-workspace-dark.png          # Foundry Workspace launchpad sheet (Dark, 1505x1005)
    ├── neutron-workspace-light.png         # Foundry Workspace launchpad sheet (Light, 1505x1005)
    ├── neutron-workspace-atmosphere-dark.png  # Workspace with ambient radial atmosphere (Dark, 1505x1005)
    ├── neutron-workspace-atmosphere-light.png # Workspace with ambient radial atmosphere (Light, 1505x1005)
    ├── neutron-local-models.png            # Local Models Management dashboard tab (1500x1000)
    ├── neutron-atmosphere-chat.png         # Native Chat & OpenCode Agent session (1500x1000)
    ├── foundry-restricted-mode.png         # Restricted Mode & Workspace Trust dialog (1440x900)
    ├── model-picker-grouped.png            # Model picker with provider-grouped tabs (1800x1128)
    ├── agent-permission-carousel.png       # Native inline tool execution permission carousel (1800x1128)
    └── native-diff-review.png              # Native Monaco multi-file diff review interface (1800x1128)
```

---

## 2. Document Overviews & Intended Use

### 2.1 `MODELS_CONTEXT.md`
Authoritative technical reference on NeutronAI's model families, training methodologies, and verified evaluation numbers:
- **Model Families**:
  - **Quark**: Sparse Mixture-of-Experts (MoE) editor completion models (12B total parameters, only **2.5B active parameters per token** across 8 of 64 routed experts). Engineered for low-latency FIM (Fill-in-the-Middle) tab completions and multi-location NES (Next-Edit Suggestions).
  - **Hadron**: High-capacity reasoning, synthesis, and SWE agent models utilizing `<think>...</think>` chain-of-thought blocks and verifiable multi-file `SEARCH/REPLACE` patch diffs.
- **Lineage & Repositories**: Complete inventory of 26 public Hugging Face repositories under `neutronai-code` (including production weights `Quark-12B-A2.5B-v0.8-nes`, quantized GGUF `Q4_K_M` and `Q8_0`, and `Hadron-Mellum2.1-12B-A2.5B-sft2`).
- **Empirical Benchmarks**:
  - Quark-12B v0.8-nes achieves **60.7% pass rate** on the 600-hole real-repository execution FIM benchmark, matching dense Qwen2.5-Coder-14B (60.5%) with **5.9× less active compute**.
  - Quark-12B v0.8-nes achieves **46.4% accuracy** on the 702-case Next-Edit Suggestion benchmark (with 89.7% quiet rate when no edit is warranted).
  - Hadron SFT2 achieves **79.0% pass@1 / 87.7% pass@4** on the 236-task held-out synthesis benchmark (`tasks_holdout.jsonl`).
- **Key Architectural Concepts**: Suffix-first prompt formatting (`<fim_suffix>S<fim_prefix>P<fim_middle>`) for prompt KV-cache reuse, Goldilocks RLVR curriculum, multi-language sandbox verifier (`sandbox.py`), and native stdio JSON-RPC MCP server (`mcp_server.py`).
- **Strict Non-Claims (Section 11)**: Do *not* claim Hadron-7B scored 100% (mock test artifact), do *not* claim SFT2 general coding pass rate is 8.5% (that was only the hardest 0/4 distillation targets), do *not* present Quark as a conversational chatbot, and do *not* claim the local verifier is an isolated multi-tenant cloud sandbox.

### 2.2 `IDE_CONTEXT.md`
Complete architectural and visual design specification for Neutron Foundry:
- **Workbench Architecture**: Desktop IDE forked from Microsoft Code-OSS (version 1.147.0, Electron 43, Node 24). 100% native Monaco editor components without webview duplication.
- **Visual Design & Atmosphere**:
  - Soft radial ambient glow canvas: Blue (`--neutron-blue`), Aqua (`--neutron-aqua`), and Warm amber (`--neutron-warm`).
  - Color palettes and tokens across four themes: Foundry Dark (`#171C23`), Foundry Light (`#F8F7F2`), Foundry HC Dark, and Foundry HC Light.
  - Display typography (`Segoe UI Variable Display`) and monospace code typography (`Cascadia Mono`).
- **Signature UI Components**:
  - **Foundry Workspace Sheet (`.neutron-launchpad`)**: Centered 700px card with dynamic greeting (`"Where were we?"` / `"Start with a hunch."`), recent project resume card, and embedded Hadron prompt composer.
  - **Local Models Dashboard**: Hardware status cards for local llama-server instances (Quark & Hadron) and OpenCode agent daemons.
  - **Agent Chat & Permissions**: Native chat interface featuring streaming reasoning blocks, animated provider motion sweeps, and inline permission carousels (`Allow once`, `Always allow`, `Reject`).
- **Privacy & Security**: Zero Microsoft telemetry, Open VSX extension marketplace, loopback-only local AI communication (`127.0.0.1`), and strict Workspace Trust integration.

---

## 3. Visual Assets Inventory (`context/assets/`)

| Asset File | Type | Dimensions / Format | Recommended Website Usage |
|---|---|---|---|
| `neutron.svg` | Vector | SVG | Primary site navbar logo, favicon, and hero branding |
| `neutron-atom.svg` | Vector | SVG | Secondary atom glyph, list bullets, or section icons |
| `neutron-ai.svg` | Vector | SVG | Hadron AI model badge, assistant turn icon |
| `neutron-atom.png` | Raster | 360x360 PNG | High-res app icon display or social preview |
| `opencode-dark.svg` / `opencode-light.svg` | Vector | SVG | Multi-provider agent engine badge |
| `neutron-foundry-dark.png` | Screenshot | 1500x1000 PNG | `/ide` hero showcase (Dark theme) |
| `neutron-foundry-light.png` | Screenshot | 1500x1000 PNG | `/ide` theme toggle comparison (Light theme) |
| `neutron-workspace-dark.png` | Screenshot | 1505x1005 PNG | Launchpad feature callout (`Where were we?`) |
| `neutron-workspace-light.png` | Screenshot | 1505x1005 PNG | Launchpad feature callout (Light theme) |
| `neutron-workspace-atmosphere-dark.png` | Screenshot | 1505x1005 PNG | Atmosphere canvas visual deep-dive |
| `neutron-workspace-atmosphere-light.png` | Screenshot | 1505x1005 PNG | Atmosphere canvas visual deep-dive |
| `neutron-local-models.png` | Screenshot | 1500x1000 PNG | Local AI orchestration section (`/ide` or `/models`) |
| `neutron-atmosphere-chat.png` | Screenshot | 1500x1000 PNG | Agent chat, streaming reasoning, and tool interaction |
| `foundry-restricted-mode.png` | Screenshot | 1440x900 PNG | Privacy, security & Workspace Trust section |
| `model-picker-grouped.png` | Screenshot | 1800x1128 PNG | Multi-provider model catalog & provider tabs |
| `agent-permission-carousel.png` | Screenshot | 1800x1128 PNG | Guarded autonomy & tool approval workflow |
| `native-diff-review.png` | Screenshot | 1800x1128 PNG | Multi-file diff review & code change staging |

---

## 4. Production Website Bundle Exclusion

The files in `context/` serve solely as offline engineering documentation and design references.
- They reside outside `src/` and `public/`.
- Vite only bundles files imported from `src/` or located in `public/`.
- The production build (`npm run build` producing `dist/`) does not include any files from `context/`.
- When adding images from `context/assets/` to public-facing pages, copy or optimize the required assets into `public/` or import them in `src/`.
