**Neutron Foundry** is an MIT-licensed desktop IDE built on Code-OSS. AI interactions use the native workbench and Monaco editor rather than a separate embedded web app. The [product showcase](/ide) uses actual interface screenshots and distinguishes implemented features, beta NES and inactive upstream prototypes.

### Local setup workflow

1. Open a folder and review Workspace Trust before enabling AI features.
2. Open **Local Models** from the Foundry rail. Check hardware readiness and confirm the size and identity of the weights you download.
3. Set up Quark for inline completions and Hadron for local chat. Allow hardware calibration and cache warmup to complete.
4. Open native Chat to use Hadron, or create an OpenCode session and explicitly configure the provider you want to use.
5. Inspect proposed edits in native diff review; approve guarded tools deliberately.

The managed runtime uses `llama-server` over authenticated loopback HTTP. CPU, Vulkan, CUDA and Metal support depends on platform and runtime build. Packaging targets include Windows, macOS and Linux on x64 and ARM64; target support alone does not establish binary release availability.

### Checkpoint identity matters

| Profile | Role | Important distinction |
|---|---|---|
| Quark 12B v0.8-nes Q4_K_M | Completion and beta next edits | 8.07 GB weights; 12B total / 2.5B active parameters |
| Quark 1.5B Fast | Lightweight completion | Supplied profile points to v0.4; the latest completed research model is v0.5 |
| Local Hadron 4B smoke | Chat, inline edits, reviewed agent | Integration artifact; **not** the evaluated Mellum2.1 SFT2 checkpoint |

Foundry's managed configurations allocate 4,096 tokens per Quark slot (four parallel slots) and 8,192 for Hadron. These are runtime allocations, not architectural context-window claims.

### Completions and next edits

Quark streams ghost text using repository context, idle warmup and multi-slot caching. Automatic requests are bounded and can be cancelled to avoid stale suggestions. Diagnostics checking can retry candidates that introduce syntax or type errors. Optional test-checked completions require **local Docker** and a trusted workspace, with container networking disabled.

NES is beta. A rename provider uses language-service ranges; the model-driven provider predicts region rewrites and is gated by measured hardware throughput. There is no universal sub-second inference guarantee.

### Local Hadron modes

- `@hadron`: ask about attached code in native chat.
- `@hadron-inline`: propose replacement text for a selection, checking for document drift.
- `@hadron-agent`: bounded investigation using `list_files`, `read_file` and `propose_edit`. Proposed edits are staged for native review, not written directly.

### OpenCode and permissions

OpenCode is an optional multi-provider agent engine, not a model provider. Foundry supports managed installation, an existing binary, a shared local service or an explicitly configured external server. Provider-grouped model selection, tool cards, MCP tools and session history use native workbench surfaces.

Guarded tool calls offer **Allow once**, **Always allow** and **Reject**. Persistent rules change future approval behavior. Latest-turn file restoration requires unchanged recorded file states and rejects unsaved or intervening edits. Isolated Git worktrees separate experiments, but are not security sandboxes.

### Privacy and trust

Microsoft telemetry and experimentation are disabled; extensions are discovered through Open VSX. Local Quark and Hadron send inference traffic to loopback. Configured external servers and model providers receive the submitted context. Model downloads and extension discovery also use network services.

In Restricted Mode, Quark is suspended, Hadron modes are disabled and OpenCode sessions are paused without starting server processes. Workspace Trust is a gate to these capabilities, not proof that an arbitrary project or generated program is safe.
