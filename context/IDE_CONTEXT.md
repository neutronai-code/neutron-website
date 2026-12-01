# Neutron Foundry IDE: Architecture, Capabilities, and Design Reference

---

## 1. Product Identity, Purpose, and Philosophy

### 1.1 Executive Overview
Neutron Foundry is a desktop Integrated Development Environment (IDE) built on a fork of Microsoft Code-OSS (version 1.147.0, running on Electron 43.8.9 and Node.js 24.22.1). It is developed and maintained under the MIT license by NeutronAI.

The core premise of Neutron Foundry is to integrate local AI models and multi-provider agentic coding workflows natively into the developer workbench. Unlike wrapper extensions or secondary web views that inject separate, conflicting design systems, Neutron Foundry adapts AI interactions—ghost text, multi-turn conversational chat, next-edit predictions, autonomous tool-driven agent loops, permission carousels, and multi-file diff reviews—directly into the native Monaco editor and Code-OSS workbench architecture.

### 1.2 Core Philosophy
1. **Workbench Native, Not Webview Duplication:** AI features utilize native workbench components (`ChatWidget`, `EditorPane`, `TreeWidget`, `InlineCompletionsProvider`, and native diff editors) rather than embedding external webviews (such as React/Tailwind applications). This ensures zero layout thrashing, strict adherence to operating system accessibility APIs (including screen readers and keyboard navigation), and unified theme styling.
2. **Local-First, Zero-Telemetry Baseline:** The IDE strips out all Microsoft telemetry (`telemetry.enableTelemetry: false`, `telemetry.enableCrashReporter: false`), disables experimentation flags, and points extension discovery to Open VSX (`https://open-vsx.org`). Local model runtimes (Quark and Hadron) communicate exclusively over local loopback HTTP (`127.0.0.1`). No code or context leaves the machine unless the user explicitly configures an external provider or remote server.
3. **Hardware-Aware Adaptive Calibration:** The local completion runtime measures device hardware (VRAM, RAM, GPU backend, token generation rate, prefill throughput) and automatically tunes prompt budgets, quantization offloading, cache warmup, and next-edit policy to guarantee predictable latency.
4. **Guarded Autonomy with Explicit Human Review:** Autonomous agents do not silently mutate files or execute arbitrary shell commands. All proposed file modifications are staged as native reviewed diffs, and shell/tool actions require explicit inline confirmation.

### 1.3 Intended Audience
- Developers requiring strict data privacy, enterprise isolation, or offline-capable AI assistance without corporate telemetry or cloud dependencies.
- Engineers seeking local FIM (Fill-in-the-Middle) completions and next-edit predictions tailored to their specific hardware profile (CPU, Vulkan, CUDA, or Apple Silicon Metal).
- Power users who coordinate multi-provider agentic workflows across local open-weights checkpoints and remote API providers (OpenAI, Anthropic, Google, OpenCode) within a single unified workspace.

---

## 2. Distinction Between Implemented Features and Experimental Subsystems

To maintain strict technical accuracy for documentation and web recreation, the repository's codebase is categorized into shipping features, experimental modules, and upstream prototypes:

| Feature / Subsystem | Repository Path | Implementation State | Description |
| :--- | :--- | :--- | :--- |
| **Foundry Workspace & Local Models** | `src/vs/workbench/contrib/neutron/` | **Fully Implemented & Validated** | Custom native editor panes (`FoundryEditor`) providing project launchpads, hardware readiness displays, and local model orchestration. |
| **Foundry Sidebar Rail** | `src/vs/workbench/contrib/neutron/browser/foundryView.ts` | **Fully Implemented & Validated** | Collapsible native `WorkbenchObjectTree` managing projects, local models, agent engines, and workflows. |
| **Quark Inline Completion Engine** | `extensions/neutron/quark-completion.cjs` | **Fully Implemented & Validated** | Streaming ghost text, FIM token formatting, multi-slot prompt caching, idle warmup, and hardware calibration. |
| **Quark Next Edit Suggestions (NES)** | `extensions/neutron/quark-next-edit.cjs` | **Implemented / Beta Feature** | Contextual rename predictions and local model rewrite suggestions for multi-location edits. |
| **Hadron Local Chat & Agent Mode** | `extensions/neutron/hadron-agent.cjs`, `extension.cjs` | **Fully Implemented & Validated** | Local conversational chat (`@hadron`), editor inline edits (`@hadron-inline`), and a bounded 3-tool reviewed agent loop (`@hadron-agent`). |
| **OpenCode Multi-Provider Integration** | `extensions/neutron/opencode-*.cjs` | **Fully Implemented & Validated** | Integration of OpenCode 2.4.1 CLI service into native chat sessions (`neutron-opencode`), supporting multi-provider models, streaming reasoning, MCP tools, and guarded restoration. |
| **Workspace Tasks & Worktrees** | `extensions/neutron/workspace-*.cjs` | **Fully Implemented & Validated** | Serialized task lists linked to sessions and detached Git worktree isolation with strict cleanliness checks. |
| **Agents Window / Mobile Layout** | `src/vs/sessions/` | **Upstream Prototype / Inactive** | Experimental multi-harness comparative layout and mobile web shell adapted from Code-OSS upstream research branches. It is not part of the active Neutron Foundry desktop experience. |

---

## 3. Editor Interface, Panels, and Visual Design Language

### 3.1 Overall Layout Architecture
Neutron Foundry follows a customized Code-OSS workbench layout:
- **Top Activity Bar:** Positioned across the top of the workbench (`workbench.activityBar.location: "top"`), housing view container icons including the Foundry Atom icon, Explorer, Search, Source Control, Run/Debug, and Extensions.
- **Primary Sidebar:** Houses the active view container. Alongside the standard File Explorer, Neutron introduces the **Foundry Rail** (`workbench.view.neutronFoundryContainer`), featuring a native tree structure for rapid project switching and AI engine management.
- **Central Editor Area:** Displays standard code editors alongside custom full-tab editor panes: **Workspace** (`neutron.launchpad.open`) and **Local Models** (`neutron.models.open`).
- **Secondary Sidebar / Native Chat:** Houses conversational AI interfaces, dynamically styled depending on whether a local Hadron session or an OpenCode agent session is active.
- **Status Bar:** Bottom strip providing hardware inference latency readouts, token-per-second metrics, active context fill percentages, and session cost tracking.

### 3.2 Visual Identity, Colors, and Design Tokens
Neutron Foundry includes four specialized color themes contributed by `extensions/neutron/themes/`:
1. **Foundry Dark (`foundry-dark.json`)** – Default dark theme utilizing cool slate and graphite tones.
2. **Foundry Light (`foundry-light.json`)** – Light theme utilizing warm paper and oceanic tones.
3. **Foundry High Contrast Dark (`foundry-hc-dark.json`)** – High-contrast dark theme with 100% black backgrounds and sharp borders.
4. **Foundry High Contrast Light (`foundry-hc-light.json`)** – High-contrast light theme with pure white backgrounds.

#### Core Color Tokens Palette
| UI Element / Role | Token Name | Foundry Dark | Foundry Light | Foundry HC Dark | Foundry HC Light |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Editor Background** | `editor.background` | `#171C23` (Blue Graphite) | `#F8F7F2` (Warm Paper) | `#000000` | `#FFFFFF` |
| **Editor Foreground** | `editor.foreground` | `#EDF2F5` (Off-white) | `#24303A` (Ink) | `#FFFFFF` | `#000000` |
| **Sidebar Background** | `sideBar.background` | `#202A34` | `#E8EEEB` | `#000000` | `#FFFFFF` |
| **Title Bar Background** | `titleBar.activeBackground` | `#222C38` | `#E5EDE9` | `#000000` | `#FFFFFF` |
| **Accent / Focus Border** | `focusBorder`, `textLink.foreground` | `#A1CBE4` (Mist Blue) | `#235C79` (Ocean Blue) | `#A1CBE4` | `#235C79` |
| **Atmosphere Blue Glow** | `neutron.atmosphere.blue` | `#5078D35C` | `#8CBFFA72` | `#00000000` (None) | `#00000000` (None) |
| **Atmosphere Aqua Glow** | `neutron.atmosphere.aqua` | `#47ACAB3F` | `#91D5CB55` | `#00000000` (None) | `#00000000` (None) |
| **Atmosphere Warm Glow**| `neutron.atmosphere.warm` | `#C79A7529` | `#F2C08C37` | `#00000000` (None) | `#00000000` (None) |
| **Project Lead Accent** | `neutron.workspace.projectAccent` | `#E3BB91` (Amber) | `#8C573E` (Terracotta) | `#F6C581` | `#8C573E` |
| **Hadron AI Accent** | `neutron.workspace.hadronAccent` | `#ACDED2` (Sea Glass) | `#275F53` (Deep Pine) | `#ACDED2` | `#275F53` |
| **Composer Focus Glow** | `neutron.composer.focusGlow` | `#519CCA32` | `#76AFC637` | `#00000000` | `#00000000` |
| **Secondary Button Bg** | `button.secondaryBackground` | `#293E46` | `#DCEBE9` | `#000000` | `#FFFFFF` |
| **Secondary Button Fg** | `button.secondaryForeground` | `#CBE9E8` | `#224C55` | `#FFFFFF` | `#000000` |
| **Contrast Border** | `contrastBorder` | *none* | *none* | `#FFFFFF` | `#000000` |

### 3.3 Typography and Iconography
- **Display Typography:** Headings on custom launchpad sheets (`.neutron-display`) utilize `'Segoe UI Variable Display', system-ui, sans-serif` with semi-bold weights (`600`) and negative tracking (`-0.045em`).
- **Code Typography:** Configured default editor font stack is `Cascadia Mono, Menlo, Consolas, monospace` with a line height of `22px`.
- **Branding Assets:**
  - **Foundry Mark (`neutron.svg`):** Represents a lithium atom with three orbital rings drawn with linear gradients shifting from cornflower blue (`#a6bbff`) through light cyan (`#7dcce6`) to mint sea glass (`#84ddbe`). Four orbiting particles are rendered in pale cyan (`#e4f4f6`), blue (`#abdeff`), mint (`#a0e8cc`), and amber gold (`#f6c581`).
  - **Hadron AI Glyph (`neutron-ai.svg`):** A simplified, dynamic orbital swoop with a focal particle, utilizing an amber-to-cyan gradient (`#deab69` → `#60c9ae` → `#68b1e7`).
  - **OpenCode Mark (`opencode-dark.svg`, `opencode.svg`):** An official geometric two-tone monospace square glyph, rendered with 28% opacity inner blocks.

---

## 4. Distinctive UI Components (Specifications for Web Recreation)

For an external team creating an interactive website demonstration, the following components represent the most visually unique aspects of Neutron Foundry:

### 4.1 The Foundry Workspace Sheet (`.neutron-launchpad`)
*Source files: `src/vs/workbench/contrib/neutron/browser/neutron.contribution.ts`, `media/launchpad.css`*
- **Canvas Atmosphere:** The background is not a flat color; it features three overlapping soft radial gradients:
  - Top-right ellipse: Blue atmosphere (`--neutron-blue`) at `99% 7%`, radius `94% 105%`.
  - Bottom-right ellipse: Aqua atmosphere (`--neutron-aqua`) at `86% 92%`, radius `90% 84%`.
  - Top-left ellipse: Warm amber glow (`--neutron-warm`) at `11% 9%`, radius `61% 72%`.
  *(In High Contrast themes, these gradients are suppressed to preserve clarity).*
- **Layout Container:** A centered card (`width: min(100%, 700px)`) that vertically centers in the window.
- **Dynamic Greeting:** Reads `"Start with a hunch."` on fresh windows with no open workspace, dynamically updating to `"Where were we?"` when recent projects exist.
- **Lead Action Card (`.neutron-entry-project`):** An 86px tall clickable card featuring an amber gradient vertical accent line on its left edge (`inset-inline-start: -1px; width: 2px`), display title of the most recent folder, URI path, and an inline `"Resume ->"` badge.
- **Embedded Hadron Composer (`.neutron-ask`):** A streamlined single-line input field bordered by `--neutron-rule`, displaying placeholder `"Talk through an idea..."`. On focus, it emits an aqua-tinted glow (`box-shadow: 0 0 0 3px var(--vscode-neutron-composer-focusGlow)`). Submitting routes the query directly into native Chat.
- **Readiness Strip (`.neutron-readiness`):** A status pill summarizing local AI availability (e.g., `"Quark: Ready · Hadron: Ready"`), styled with warning yellow when checking or green when loaded.

```
+-------------------------------------------------------------------------+
|  (O) Neutron Foundry   FOUNDRY / WORKSPACE                              |
|                                                                         |
|  Where were we?                                                         |
|                                                                         |
|  PROJECT                                                                |
|  +-------------------------------------------------------------------+  |
|  | [DIR] neutronide                                     Resume [->]  |  |
|  |       ~/projects/neutronide                                       |  |
|  +-------------------------------------------------------------------+  |
|                                                                         |
|  LOCAL AI                                                               |
|  +-------------------------------------------------------------------+  |
|  | (*) Hadron   Local                                       Set Up   |  |
|  |     [ Talk through an idea...                           ] [->]    |  |
|  +-------------------------------------------------------------------+  |
|                                                                         |
|  [OK] Local AI readiness: All local runtimes ready.           Manage    |
|                                                                         |
|  [Open Folder]  [New File]  [Clone Repository]  [Open Recent]           |
+-------------------------------------------------------------------------+
```

### 4.2 The Local Models Management Tab
*Source files: `src/vs/workbench/contrib/neutron/browser/neutron.contribution.ts`*
- A dedicated settings dashboard presenting local models and agent engines as interactive hardware cards.
- **Model Card Architecture:**
  - Icon slot (e.g., method icon for Quark, orbital glyph for Hadron, official monogram for OpenCode).
  - Title and descriptive subtext detailing memory footprint and benchmark scores.
  - State pill: `"Ready"` (green), `"Checking..."` (amber/spin), `"Off"` (muted), or `"Unavailable"` (red).
  - Action buttons: Secondary buttons (`"Set Up"`, `"Manage"`, `"Check Connections"`).
- **Agent Engines Section:** Lists OpenCode with runtime status (`"Running"`, `"Connects when you open a session"`), detected binary version, and active serving origin.

### 4.3 The Foundry Sidebar Tree
*Source files: `src/vs/workbench/contrib/neutron/browser/foundryView.ts`, `media/foundryView.css`*
- An accordion-style hierarchical navigation tree inside the primary sidebar:
  1. **Project:** Current workspace folder name, link to Workspace welcome screen, Open Folder, and Open Recent.
  2. **Agent Engines:** Displays OpenCode status with inline `+` (New Session) and gear (Manage) action triggers. Direct shortcuts below expose Sessions, Activity, Transcript Search, Review Changes, Recorded Context, and MCP Servers.
  3. **Workspace Workflows:** Quick triggers for Agent Control Center, Development Tasks, New Isolated Worktree, and Integrated Terminal.
  4. **Local Intelligence:** Status rows for Quark and Hadron, with an inline connection refresh action.
  5. **Settings & Diagnostics:** One-click links to OpenCode settings, Local Models tab, and the Command Palette.

### 4.4 Agent Chat Sessions with Active Provider Animation
*Source files: `src/vs/workbench/contrib/chat/browser/widget/chatListRenderer.ts`, `media/chat.css`*
- **Content-First Responses:** Assistant turns lead with markdown text and streaming reasoning sections, ending with a compact summary footer.
- **Compact Response Footer:** Displays the upstream model provider mark (13px), answering model ID (e.g., `gemini-3.8-flash`), active agent mode (`Build` or `Plan`), and turn duration (e.g., `1.8s`). Actions (Copy, Retry, Fork) remain invisible until hover or focus, preventing layout shifts.
- **Inference Motion Animation:** While generating responses or thinking, the serving provider icon displays a subtle CSS animation:
  - *Inception / OpenAI / NVIDIA:* A traveling linear-gradient light sweep across the icon mask (`chat-provider-wave`).
  - *Google / Anthropic / DeepSeek / Mistral / Ollama:* A restrained opacity breathing pulse.
  *(Disabled immediately when reduced motion is detected via OS or workbench setting).*

```
+-------------------------------------------------------------------------+
| [User]: Make the validation edit to README.md                           |
|                                                                         |
| [OpenCode Agent]:                                                       |
| v Finished thinking (expanded/collapsible reasoning block)              |
|                                                                         |
| I have inspected README.md and updated the setup instructions.          |
|                                                                         |
| +---------------------------------------------------------------------+ |
| | > Read 2 files * Made 1 edit * Ran 1 command                        | |
| +---------------------------------------------------------------------+ |
|                                                                         |
| +---------------------------------------------------------------------+ |
| | [Diff] README.md                                          +4  -1    | |
| +---------------------------------------------------------------------+ |
|                                                                         |
| (*) Google * gemini-3.8-flash * Build * 1.8s        [Copy] [Fork] [...] |
+-------------------------------------------------------------------------+
```

### 4.5 Native Inline Permission Carousel
*Source files: `src/vs/workbench/contrib/chat/browser/widget/chatListRenderer.ts`*
- Docked directly above the chat composer when an agent requests a guarded operation (e.g., file edit, shell command execution, or external network fetch).
- Displays exact operation parameters (e.g., file path, shell string, tool name).
- Explicit selection options:
  1. `Allow once` (runs only this invocation)
  2. `Always allow` (saves OpenCode rule pattern, e.g., `bash: git status *`)
  3. `Reject` (aborts tool call with error delivered to agent)
- Requires explicit user selection via click or numeric key; hitting Enter without an active selection triggers an inline validation alert, preventing accidental approval.

---

## 5. Local AI Architecture (Quark & Hadron)

### 5.1 Local Runtime Execution Model (`model-runtime.cjs`)
Local models are executed using managed child processes running `llama-server` (pinned upstream build `b12606`).
- **Network Isolation:** Binds strictly to loopback IP `127.0.0.1` on an ephemeral dynamically assigned port.
- **Per-Launch Authentication:** Generates a random 24-byte cryptographic hex string passed via `--api-key` and sent via `Authorization: Bearer <key>`.
- **Slot Allocation:**
  - Quark: Configured with `--parallel 4` (four parallel execution slots), with `--ctx-size 16384` (4,096 tokens allocated per slot).
  - Hadron: Configured with `--parallel 1`, `--ctx-size 8192`.
- **GPU Acceleration Targets:** Packaged archives include binaries for:
  - `win32-x64`: CPU, Vulkan, CUDA 12.4
  - `darwin-arm64`: Metal
  - `linux-x64`: CPU, Vulkan, CUDA 12.8
  - `win32-arm64` / `linux-arm64`: CPU, Vulkan, CUDA 13.5

### 5.2 Supported Local Model Checkpoints
All managed local weights are distributed as GGUF files hosted on Hugging Face (`https://huggingface.co/neutronai-code/`):

| Model Name | Role | File Name | Size (Bytes) | Quantization | Context Window | Checkpoint License |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Quark-12B v0.8-nes** | Inline completions & Next-edit | `Quark-12B-A2.5B-v0.8-nes-Q4_K_M.gguf` | 8,071,290,016 (~8.07 GB) | Q4_K_M | 8,192 tokens | Apache-2.0 |
| **Quark-12B Q8_0** | High-precision completion | *Local file selection* | ~12.92 GB | Q8_0 | 8,192 tokens | Apache-2.0 |
| **Quark-1.5B Fast** | Low-latency completion | `Quark-1.5B-v0.4.Q4_K_M.gguf` | 986,045,568 (~0.99 GB) | Q4_K_M | 8,192 tokens | Apache-2.0 |
| **Hadron 4B Smoke** | Local chat & Reviewed agent | `Qwen3.5-4B.Q4_K_M.gguf` | 2,815,884,224 (~2.82 GB) | Q4_K_M | 8,192 tokens | Apache-2.0 |

### 5.3 Quark Inline Completion Engine Details
*Source files: `extensions/neutron/quark-completion.cjs`, `quark-prompt-cache.cjs`, `quark-hardware.cjs`*
- **Triggering & Timing:** Automatic suggestions wait for typing to settle by `75ms` (configurable `50–2000ms`). Requests are capped at 64 generated tokens for automatic typing, publishing the first complete line immediately as streaming tokens arrive. Automatic requests that exceed `1600ms` total latency are cancelled to avoid stale ghost-text pop-in.
- **Fill-In-The-Middle (FIM) Formatting:**
  - *Quark-12B:* Formatted as `<fim_suffix>{suffix}<fim_prefix>{context}{prefix}<fim_middle>`.
  - *Quark-1.5B Fast:* Formatted as `<|fim_prefix|>{context}{prefix}<|fim_suffix|>{suffix}<|fim_middle|>`.
- **Prompt Profiles (`neutron.quark.promptProfile`):**
  - `full`: 4,000 chars repository signatures, 2,400 chars prefix, 900 chars suffix.
  - `light`: 2,000 chars repository signatures, 1,600 chars prefix, 600 chars suffix.
  - `auto`: Automatically selects `light` if measured prefill throughput is below 300 tokens/second.
- **Repository Context Worker (`quark-repo-index.cjs`):** Background worker parsing symbol graphs, class definitions, function signatures, and imports across workspace files to construct prefix signatures.
- **Cache Warmup (`quark-warmup.cjs`):** On slower backends (<1000 tokens/s prefill), when the cursor rests in an active block, Quark preemptively prefills the assigned server slot with prompt context in steps from 64 to 256 tokens, displaying `"Quark: warming up..."` on the status bar.

### 5.4 Quark Checked Suggestions & Verification
*Source files: `extensions/neutron/quark-checks.cjs`, `verify.cjs`*
- **Diagnostics Checking:** When Quark generates a multi-line completion, it verifies whether the proposed fill introduces new language syntax or type errors. TypeScript/JavaScript uses the bundled language service; Python/C++ queries Pyright, basedpyright, or clangd. If errors are introduced, it samples up to 4 alternative candidates.
- **Test-Checked Completions (`neutron.quark.testChecked`):** Integrates with a local Docker daemon to run tests against candidate completions in an isolated ephemeral container:
  - Network access disabled (`--network none`).
  - Read-only root filesystem with dropped capabilities.
  - Execution timeout capped at 20 seconds.
  - Supports `pytest`, `vitest`, `jest`, and `ctest`.

### 5.5 Quark Next Edit Suggestions (NES)
*Source files: `extensions/neutron/quark-next-edit.cjs`, `quark-nes.cjs`*
- Tracks recent buffer edits (up to 20 recent hunks per workspace root, tracking up to 32 active buffers under 150,000 characters).
- **Two Provider Engines:**
  1. *Rename Provider:* Identifies multi-occurrence symbol renames and predicts subsequent occurrences using language service document rename ranges.
  2. *Quark NES Model Adapter:* Activates when hardware calibration records prefill ≥ 1,000 tokens/s and generation ≥ 40 tokens/s. Formats recent diff hunks and prompts Quark-12B to predict downstream edits within a 5-line above / 10-line below rewrite window.

### 5.6 Hadron Chat and Agent Capabilities
*Source files: `extensions/neutron/hadron-agent.cjs`, `extension.cjs`*
- **Modes:**
  - `@hadron` (Ask Mode): Conversational panel chat utilizing local context (last 12 history turns + up to 6 attached text files up to 1 MB).
  - `@hadron-inline` (Inline Mode): Editor inline selection editing. Sends exact replacements only, enforcing that replacement code differs from original code and document version has not drifted.
  - `@hadron-agent` (Agent Mode): Autonomous workspace investigation. Bounded to a maximum of 5 iterations and 3 tool calls per step. Exposes exactly three tools:
    1. `list_files`: Scans workspace paths up to 150 entries.
    2. `read_file`: Reads text files up to 96 KB.
    3. `propose_edit`: Compares an exact `before` snippet against an `after` snippet and stages a native diff edit. Files are never mutated directly; all changes are presented to the developer for review.

---

## 6. Multi-Provider Agent Integration (OpenCode Engine)

### 6.1 OpenCode Integration Model
*Source files: `extensions/neutron/opencode-*.cjs`, `neutron/AGENTIC.md`*
Neutron Foundry integrates OpenCode as an optional, provider-agnostic agent engine. Rather than implementing distinct API wrappers for dozens of commercial AI vendors, Neutron connects to an OpenCode 2.4.1 runtime. OpenCode acts as the backend process managing provider connections, credentials, Model Context Protocol (MCP) servers, tool executions, and session persistence.

### 6.2 Connection Architecture and Lifecycles
Neutron connects to OpenCode in one of four ways:
1. **Shared User Service (`neutron.opencode.sharedService: "auto"`):** Discovers a running background `opencode serve --service` instance by reading the private runtime file at `XDG_STATE_HOME/opencode/service.json`. Validates process ID via `/api/info` and authenticates using the registered password. Neutron never starts or stops this shared daemon.
2. **Managed Installation:** Neutron downloads the pinned official `@opencode/cli` release (v2.4.1, SHA-512 verified) into application global storage (`~/.neutron-foundry/globalStorage/...`). Launches a local loopback server using a random port and per-launch password.
3. **Existing Binary (`neutron.opencode.binaryPath`):** Points to a user-provided CLI executable on disk.
4. **External Server (`neutron.opencode.serverUrl`):** Connects to a remote or containerized server origin over HTTP/HTTPS, storing the server password in the OS secret storage.

### 6.3 Supported Model Providers
Through OpenCode, Neutron Foundry routes requests to any configured provider while presenting them under a unified interface:
- **Cloud Providers:** Anthropic, OpenAI, Google Vertex/Gemini, Groq, Mistral, xAI, Cohere, Perplexity, Alibaba.
- **Aggregators & Gateways:** OpenRouter, Coarena, DeepSeek, Hugging Face, Inception Mercury.
- **Local Endpoints:** Ollama, LocalAI, vLLM, or any custom OpenAI-compatible endpoint configured via **Manage OpenCode -> Add OpenAI-Compatible Provider**.

### 6.4 The Model Picker & Catalog Filtering
- **Unified Vendor Routing:** In the chat UI, all OpenCode models are registered under the vendor ID `neutron-opencode`.
- **Provider-Grouped Tabs:** The picker exposes tabs for each serving provider (e.g., *Coarena*, *Anthropic*, *OpenCode (opencode.ai)*), preventing confusion between the routing engine and the model source.
- **Strict Capability Filtering:** Filters out non-chat models. Checkpoints lacking tool-calling capabilities or marked as image/audio/embedding models are automatically excluded from the picker.
- **Reasoning Variant Selector:** If a model supports multiple reasoning tiers (e.g., `Default`, `Low`, `Medium`, `High`), the native picker exposes a configuration dropdown that passes the selected variant to OpenCode (`session.switchModel`).

### 6.5 Tool Execution and Supported Primitives
OpenCode turns adapt tool calls into native interactive elements:
- `bash` / shell: Renders as terminal execution cards showing command syntax, working directory, real-time output (tail capped at 64 KB), and final exit codes.
- `read_file` / `list_files` / `glob` / `grep`: Resource cards displaying relative file paths and line matches.
- `edit_file` / `write_file` / `patch`: File modification cards displaying unified diffs and `+N / -N` insertion/deletion counts.
- `todowrite`: Renders an interactive native checklist tracking multi-step agent plans.
- `task`: Subagent invocation cards detailing background delegations.

### 6.6 Guarded File Restoration
*Source files: `extensions/neutron/opencode-restore.cjs`*
Neutron implements an operational file rollback system:
- Reconstructs exact historical before/after file states using OpenCode diff records.
- Allows rolling back file modifications generated during the **latest complete turn**.
- **Safety Preflights:** Rejects restoration if any targeted file has been edited since the turn completed, contains unsaved buffers, or involves symlink traversal outside the workspace.
- **Atomic Rollback:** If any file in a multi-file restoration fails validation, all writes are aborted, preserving the working tree. (Conversation history is never rewritten).

---

## 7. Workspace Task and Isolation Workflows

### 7.1 Development Tasks (`workspace-tasks.cjs`)
A native task coordination system persisted in workspace state:
- Tracks up to 100 development items categorized by status: `Ready`, `In progress`, `Blocked`, or `Done`.
- Tasks can be generated directly from text selections in code editors (`Neutron: New Development Task from File or Selection`).
- Each task stores file paths, line ranges, owner metadata, and manual links to active OpenCode chat sessions.
- **Zero Silent Autonomy:** Creating, updating, or linking a task never triggers an agent execution automatically. A `"Copy Agent Brief"` command formats the task into a Markdown prompt for manual user submission.

### 7.2 Isolated Git Worktrees (`workspace-worktrees.cjs`)
Allows developers to spawn separate working trees for multi-agent experimentation without disturbing the main checkout:
- Creates detached checkouts from a verified committed `HEAD` into an approved directory outside the active workspace folders.
- Strips inherited `GIT_*` environment variables and injects empty hooks paths (`core.hooksPath`) to prevent untrusted checkout scripts from firing.
- Stores up to 50 worktree records.
- **Strict Cleanliness Removal:** Worktree directories can only be removed via the IDE if `git status --porcelain=v1` confirms zero modified, untracked, or ignored files. Worktrees containing uncommitted artifacts require manual developer cleanup.

---

## 8. Technical Architecture and Performance Considerations

### 8.1 Stack and Dependencies
- **Core Platform:** Code-OSS 1.147.0 (forked from upstream commit `8a14f0cc`).
- **Runtime:** Electron 43.8.9, Node.js 24.22.1, V8 engine.
- **Package Management:** `pnpm` 12.16.0 with frozen lockfiles (`pnpm-lock.yaml`).
- **Native Addons:** Ripgrep (`@vscode/ripgrep-universal`), SQLite3 (`@vscode/sqlite3`), Node-pty (`node-pty` 1.2.0-beta.18).
- **Inference Runtime:** `llama-server` (llama.cpp b12606) packaged per architecture.
- **Agent Protocol:** OpenCode HTTP/SSE v2 API (`@opencode/cli` 2.4.1).

### 8.2 Performance Budgets and Memory Boundaries
*Source files: `neutron/validation/PERFORMANCE.md`, `extensions/neutron/opencode-client.cjs`*
- **Streaming JSON Limit:** All OpenCode JSON responses enforce a hard ceiling of 32 MiB (`MAX_JSON_BYTES = 32 * 1024 * 1024`). Streams exceeding this threshold are aborted before memory allocation.
- **Event Limits:** Server-Sent Events (SSE) enforce a maximum event size of 4 MiB (`MAX_EVENT_CHARS = 4 * 1024 * 1024`).
- **SSE Transport Heartbeats:** OpenCode sends heartbeats every 15 seconds. Neutron enforces an idle timeout of 45 seconds (`EVENT_IDLE_TIMEOUT_MS = 45000`). If dropped, the client attempts reconnection without re-submitting prompts.
- **History Snapshot Cache:** In-memory diff snapshot storage is managed by an LRU cache capped at approximately 4 MiB (256 snapshot sides). Closed sessions release document handles to prevent memory leaks.
- **Concurrent Request Throttling:** Multi-file diff hydration restricts active requests to 4 parallel workers. Background session status polling restricts concurrent reconciliation to at most 8 workers.

---

## 9. Privacy, Trust, and Security Architecture

### 9.1 Network Boundaries
| Subsystem | Destination Host | Protocol | Encryption | User Approval Required |
| :--- | :--- | :--- | :--- | :--- |
| **Quark Local Completion** | `127.0.0.1` (loopback) | HTTP | None (local memory bus) | Enabled by default upon model download |
| **Quark Remote Endpoint** | User-configured origin | HTTPS | TLS 1.2+ mandatory | Explicit modal opt-in (`neutron.quark.allowRemote`) |
| **Hadron Local Chat** | `127.0.0.1` (loopback) | HTTP | None (local memory bus) | Enabled by default upon model download |
| **OpenCode Managed Server**| `127.0.0.1` (loopback) | HTTP | Basic Auth (random token) | Enabled on first session open |
| **OpenCode External Server**| User-configured origin | HTTP (loopback) / HTTPS (remote) | TLS 1.2+ for remote | Explicit configuration and password entry |
| **Extension Marketplace** | `open-vsx.org` | HTTPS | TLS 1.2+ | On-demand user search/install |
| **Model Weight Downloads**| `huggingface.co` | HTTPS | TLS 1.2+ | Explicit confirmation dialog with file size |

### 9.2 Workspace Trust Enforcement
Neutron Foundry strictly ties all AI capabilities to Code-OSS Workspace Trust (`vscode.workspace.isTrusted`):
- **Restricted Mode:** When opening untrusted folders:
  - Quark inline completions are suspended.
  - Hadron Ask, Inline, and Agent modes are disabled.
  - OpenCode agent sessions are paused; no server processes are spawned.
  - Foundry UI surfaces display a `"Paused · Review Trust"` status pill.
- **Sandbox Test Execution:** Quark's test-verification containers refuse execution in untrusted workspaces or if Docker context points to a remote host.

### 9.3 Credential and Secret Isolation
- **Provider API Keys:** API keys for third-party providers (OpenAI, Anthropic, Gemini, etc.) are transmitted directly to OpenCode's credential database (`opencode.db`). Neutron Foundry does not store, log, or serialize these credentials in settings files or workspace state.
- **Server Authentication:** Passwords for external OpenCode servers are stored securely using VS Code's native `SecretStorage` API, partitioned by normalized server origin (`origin = http://127.0.0.1:4096`).
- **Telemetry Disablement:** All Microsoft telemetry pings, error reporting, and experimentation services are removed from `product.json` and extension defaults.

---

## 10. Platform Support, Packaging, and Distribution

### 10.1 Supported Operating Systems and Architectures
Neutron Foundry compiles and packages for the following targets:
- **Windows:** `win32-x64` (Windows 10/11), `win32-arm64` (Windows on ARM)
- **macOS:** `darwin-x64` (Intel Macs), `darwin-arm64` (Apple Silicon M1/M2/M3/M4)
- **Linux:** `linux-x64` (glibc-based distributions, e.g., Ubuntu 22.04/24.04), `linux-arm64`

### 10.2 Build and Packaging Pipeline
*Source files: `neutron/build.mjs`, `neutron/stage-runtime.mjs`, `neutron/llama-assets.json`*
1. **Compilation:** Built using Node.js 24.22.1 (`.nvmrc`) and pnpm 12.16.0.
   ```bash
   pnpm install --frozen-lockfile
   node neutron/build.mjs dev
   node neutron/stage-runtime.mjs
   ```
2. **Runtime Staging (`stage-runtime.mjs`):** Downloads and verifies the SHA-256 hashes of pre-compiled `llama-server` binaries matching the target operating system, extracting them into `extensions/neutron/runtime/<target>/<backend>/`.
3. **Packaging (`node neutron/build.mjs package`):** Produces compressed portable distribution archives (`neutron-foundry-<target>.tar.gz`) stored in `.build/neutron-artifacts/`.
4. **Binary Signing:** Windows packaging scripts integrate with SignTool (`signtool.exe`) to apply digital signatures to executable binaries.

### 10.3 Update Mechanism
- Development default is `update.mode: "none"`.
- The repository includes a portable release-discovery server (`neutron/update-server.mjs`) that inspects GitHub Releases (`/v1/latest/<platform>-<arch>`) and returns verified SHA-256 checksums and tarball download URLs. Background self-updating is disabled by default.

---

## 11. Typical User Workflows and Scenarios

### Scenario A: Fully Offline, Private Code Completion & Next-Edit
1. Developer opens Neutron Foundry on a laptop with no internet connection.
2. The IDE launches in Foundry Dark theme. On status bar, `"Quark: Ready"` indicates the local `Quark-12B` runtime is active on Vulkan/Metal.
3. As the developer types Python or TypeScript, ghost text suggestions appear within 75ms.
4. The developer accepts a multi-line function suggestion using `Tab`.
5. The developer renames a variable in one function; Quark Next Edit detects the change and proposes inline diff replacements across related lines in the file. `Tab` jumps to and accepts the edit.

### Scenario B: Investigating Code and Proposing Edits Locally with Hadron
1. Developer opens a legacy codebase in a trusted workspace.
2. Developer presses `Ctrl+Shift+P` and runs `Chat: Open Chat (Ask)`.
3. Developer asks: `"How does the authentication middleware handle expired tokens?"`.
4. Hadron reads the active file and attached workspace references, explaining the logic without sending data outside the local machine.
5. Developer switches to Hadron Agent mode (`@hadron-agent`) and prompts: `"Refactor token verification to use async/await"`.
6. Hadron scans directory files (`list_files`), inspects source code (`read_file`), and stages an exact replacement diff (`propose_edit`).
7. The developer inspects the changes side-by-side in Monaco's diff viewer and clicks `"Accept"`.

### Scenario C: Complex Multi-File Feature Implementation with OpenCode
1. Developer opens an OpenCode session in the editor area (`Neutron: New OpenCode Session`).
2. Developer selects `Coarena -> gemini-3.8-flash` with `Build` mode.
3. Developer prompts: `"Add a rate-limiting middleware using Redis and update the unit test suite"`.
4. The agent initiates thinking, emitting an animated provider wave on its icon.
5. The agent lists files, writes a new middleware file, runs `npm test` via the terminal tool card, and catches a syntax error.
6. The agent requests permission to edit `package.json`. A native permission carousel appears; the developer clicks `"Allow once"`.
7. The agent completes the turn. A summary card `"Read 3 files · Made 2 edits · Ran 2 commands"` appears, accompanied by a multi-file diff view.
8. The developer reviews the final diffs and commits the changes.

---

## 12. Summary Glossary for External Developers

- **Foundry:** The top-level brand and native workbench layer (Workspace tabs, Local Models dashboard, rail sidebar, theme palettes).
- **Quark:** The low-latency local completion engine (FIM inline ghost text, prompt cache slots, idle warmup, Docker test checking, next-edit prediction).
- **Hadron:** The local conversational model engine (Ask panel chat, inline editor edits, and bounded 3-tool reviewed agent).
- **OpenCode:** The external/shared multi-provider agent engine integrated via loopback HTTP/SSE, providing cloud model routing, MCP tools, permissions, and session tracking.
- **Code-OSS:** The open-source software core of Visual Studio Code from which Neutron Foundry is forked.
- **llama-server:** The lightweight HTTP server binary from llama.cpp used to host Quark and Hadron locally.
- **FIM (Fill-in-the-Middle):** The prompt structure allowing code models to predict missing text between a prefix and suffix.
- **MCP (Model Context Protocol):** Open standard protocol allowing agent engines to discover and invoke external tools and resources.
- **Workspace Trust:** VS Code security boundary preventing arbitrary code execution or AI inference when opening untrusted folders.
