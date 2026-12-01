# MODELS_CONTEXT.md: Technical Architecture, Model Lineage, and Evaluation Context for NeutronAI

*Authoritative technical briefing document compiled for engineering teams, documentation authors, and frontend AI agents building public-facing websites, docs, and interfaces for NeutronAI.*  
*Scope: Repository `neutron-ai` (`Second Sun`), Commit HEAD `873009a`, and verified public artifacts under Hugging Face organization `neutronai-code`.*

---

## Table of Contents

1. [Executive Overview & Lab Philosophy](#1-executive-overview--lab-philosophy)
2. [Terminology & Naming Glossary](#2-terminology--naming-glossary)
3. [System Architecture & Visual Flows](#3-system-architecture--visual-flows)
4. [Model Families, Lineage, and Public Repository Inventory](#4-model-families-lineage-and-public-repository-inventory)
5. [Benchmark Suites & Empirically Verified Results](#5-benchmark-suites--empirically-verified-results)
6. [Training Methodologies, Hyperparameters & Infrastructure Decisions](#6-training-methodologies-hyperparameters--infrastructure-decisions)
7. [Dataset Engineering, Provenance & Data Hygiene](#7-dataset-engineering-provenance--data-hygiene)
8. [Execution Verifier, Sandbox Safety & Anti-Hacking Measures](#8-execution-verifier-sandbox-safety--anti-hacking-measures)
9. [Inference Runtimes, Prompt Formats & Integration Interfaces](#9-inference-runtimes-prompt-formats--integration-interfaces)
10. [Current State, Active Experiments & Technical Roadmap](#10-current-state-active-experiments--technical-roadmap)
11. [Strict Caveats, Mock Artifacts & Non-Claims for Documentation](#11-strict-caveats-mock-artifacts--non-claims-for-documentation)

---

## 1. Executive Overview & Lab Philosophy

### 1.1 What NeutronAI Is
**NeutronAI** is an open coding-model research and development lab specializing in execution-verified reinforcement learning with verifiable rewards (RLVR), supervised fine-tuning (SFT), and lightweight inference-optimized architectures for software engineering. Rather than training opaque, general-purpose conversational LLMs, NeutronAI trains specialized open-weight models tailored to the exact ergonomics of code editors and developer agent workflows:

1. **Quark**: Extremely low-latency, mixture-of-experts (MoE) editor completion models engineered for inline tab completion (Fill-in-the-Middle / FIM) and multi-location next-edit prediction (NES).
2. **Hadron**: High-capacity reasoning, synthesis, debugging, and repository-level SWE agent models engineered to operate with chain-of-thought `<think>` blocks, pass dense algorithmic test suites, and generate surgical multi-file `SEARCH/REPLACE` patches.

NeutronAI is packaged as `neutron-ai` (`0.9.0`), requiring Python `>=3.12,<3.14`, with a dependency-free core runtime and modular optional dependencies for training (`unsloth`, `vllm`, `trl`, `torchao`, `peft`, `datasets`) (`pyproject.toml:1-9`).

### 1.2 Core Architectural & Research Philosophy

* **Execution Correctness Over Lexical Similarity**: The industry standard of evaluating coding models on BLEU, CodeBLEU, or exact token match against an author's original code measures memorization rather than functionality. NeutronAI evaluates code completions by splicing generated tokens directly into real, pinned open-source git repositories and executing the repository's native automated test suites (`pytest`, `vitest`, `ctest`, etc.) (`cards/Quark-12B-A2.5B-v0.8-nes.md:54-60`).
* **MoE Parameter Efficiency**: Developers run completion models locally on laptops or workstations alongside heavy IDEs, language servers, and compilers. NeutronAI bases its flagship models on sparse Mixture-of-Experts architectures (principally JetBrains Mellum2 / Mellum2.1), providing 12B total parameters for broad language syntax and domain coverage while activating only **2.5B parameters per token** (8 of 64 routed experts). This achieves completion latency and memory bandwidth demands comparable to a compact 2.5B dense model while matching or outperforming dense 14B models (`cards/Quark-12B-A2.5B-v0.8-nes.md:29-35`).
* **Strict Open-Source Provenance & Clean Cutoff**: Training datasets are mined from verified permissively licensed GitHub repositories (MIT, Apache-2.0, BSD, ISC, 0BSD) created on or after **October 1, 2024**. This ensures modern framework idioms (Node 22+, Python 3.12+, modern C++23) and guarantees zero temporal pretraining overlap with older base models (`QUARK_REPOS_BRIEF_V04.md:30-52`).
* **Contamination Immunity & Rigorous Holdouts**: Evaluation benchmarks are derived from strictly isolated repositories and tasks never shown during SFT or RL. Training pipelines enforce continuous automated n-gram Jaccard deduplication and token-leak auditing (`audit.py:51-86`).
* **Prompt Caching & Suffix-First Formatting**: Tab completion in editors is bottlenecked by prefix changes. By reversing canonical prompt order to place the stable file suffix before the moving prefix (`<fim_suffix>S<fim_prefix>P<fim_middle>`), editor inference engines (such as `llama.cpp` and `vLLM`) can reuse prompt KV-cache blocks across successive keystrokes (`cards/Quark-12B-A2.5B-v0.8-nes.md:81-102`).

---

## 2. Terminology & Naming Glossary

* **Quark**: The editor-centric model family. Sub-variants denote parameter scale (`1.5B`, `12B-A2.5B`), iteration (`v0.6`, `v0.7`, `v0.8`), and feature extensions (`nes` for Next-Edit Suggestions, `spm` for Suffix-Prefix-Middle).
* **Hadron**: The reasoning, code-synthesis, and repository-patching model family. Features explicit `<think>...</think>` internal derivation tokens before emitting runnable code or patch diffs.
* **FIM (Fill-in-the-Middle)**: Generating code to fill a missing hole between existing prefix and suffix text.
* **NES (Next-Edit Suggestion)**: Predicting the next logical code change across a codebase given recent diff hunks and a cursor excerpt, based on patterns pioneered by Zed Zeta. If no change is warranted, the model reproduces the marked region identically ("quiet" / no-op).
* **RLVR (Reinforcement Learning with Verifiable Rewards)**: Training models by sampling multiple completions and computing objective mathematical, syntactical, or execution-test reward functions rather than using subjective human preference models (RLHF).
* **Dr.GRPO**: DeepSeek-style Group Relative Policy Optimization (`loss_type="dr_grpo"` in TRL), comparing groups of $N$ generations against each other without training a separate critic/value network (`train.py:605-632`).
* **Goldilocks Curriculum**: Sorting training tasks by $|baseline\_pass\_rate - 0.5|$. Tasks where a model passes 50% of trials provide maximal gradient variance for RL, whereas tasks passed 100% or 0% provide zero advantage signal (`train.py:74-77`).
* **Self-Repair DPO**: Direct Preference Optimization where the rejected sample is the model's initial failing attempt and the chosen sample is its test-verified repair after receiving error diagnostics (`repair.py:135-177`).
* **Shadow Workspace**: A temporary filesystem replica where autonomous coding agents apply candidate `SEARCH/REPLACE` patches and execute test suites, preventing corruption of the developer's working directory until validation passes (`agent.py:104-179`).
* **Repo-FIM**: FIM completion where the prompt prepends compact AST signatures (`<filename>...`) of imported or importing files to resolve external symbols without exceeding context budgets (`repo_fim.py:1-40`).
* **Speculative Cascade**: Request-level routing in `serve.py` where a lightweight draft model (Quark) attempts a completion; if sandbox execution passes, the result is returned immediately, skipping escalation to the heavy model (Hadron) (`serve.py:1-16`).

---

## 3. System Architecture & Visual Flows

### 3.1 Real-Repository FIM Mining & Test Verification Pipeline

```mermaid
flowchart TD
    A[Curated GitHub Repositories\nPermissive License, Created >= 2024-10-01] --> B[Clone Pinned Commits & Deepen History]
    B --> C[Execute Baseline Test Suite in Target Runtime]
    C -->|Tests Fail| D[Discard Repository / Broken Suite]
    C -->|Tests Pass| E[Scan AST for Function/Block Nodes]
    E --> F[Cut Candidate Hole: AST, Midline, Span, Empty]
    F --> G[Insert Stub into Source & Rerun Tests]
    G -->|Tests Still Pass| H[Discard Untested Hole: No Test Coverage]
    G -->|Tests Fail| I[Verify Oracle: Restore Original Middle & Rerun Tests]
    I -->|Oracle Fails| J[Discard Flaky/Invalid Hole]
    I -->|Oracle Passes| K[Keep Hole Tuple: Repo, Path, Prefix, Middle, Suffix]
    K --> L[Generate Repo Context via ctx_gather.py]
    L --> M[Assemble Suffix-First FIM Row]
```

### 3.2 Hadron Execution-Verified RLVR & Distillation Curriculum

```mermaid
flowchart TD
    A[Task Pool: 3,107 Verification Tasks\nPy, JS, TS, C++23, SQL, Stdio, Repo] --> B[7% Stable SHA-1 Hash Split]
    B --> C[Held-Out Benchmark: 236 Tasks\ntasks_holdout.jsonl]
    B --> D[Training Pool: 2,871 Tasks\ntasks_generated.jsonl]
    D --> E[Base Model Inference: Mellum2.1-Thinking\n4 Generations @ Temp 0.6, 32k Context]
    E --> F[Execute All Answers in sandbox.verify]
    F --> G{Base Pass Rate\nOver 4 Tries}
    G -->|Always: 4/4 Passes\n1,955 Tasks| H[Omit from Active Curriculum\nModel Already Knows Pattern]
    G -->|Sometimes: 1-3 Passes\n612 Tasks| I[Active RL Curriculum\nrl_tasks_Mellum2.1-Thinking-32k.jsonl]
    G -->|Never: 0/4 Passes\n304 Tasks| J[Distillation Targets\ndistill_targets_Mellum2.1-Thinking-32k.jsonl]
    J --> K[22 Tasks Reviewed & Skipped\nContradictory / Impossible Tests]
    J --> L[282 Tasks Solved by Teacher Model\nVerified via distill_agent.py]
    L --> M[282 Clean Teacher Traces]
    E --> N[Harvest 521 Native Solved Traces\nShortest Verified with <think>]
    M --> O[Mix 521 Native + 282 Teacher Traces\n803 Total Rows: sft_hadron_mix_clean.jsonl]
    O --> P[Train Hadron SFT2\n1 Epoch @ LR 5e-5]
    P --> Q[Merged SFT2 Model Checkpoint]
    Q --> R[Train Hadron RL1 via Dr.GRPO\n612 Tasks @ LR 5e-6, Temp 0.6, 32k Ctx]
```

### 3.3 Inference Cascade & Autonomous SWE Agent Serving

```mermaid
flowchart TD
    Client[IDE / Developer / Agent Request\nPOST /v1/chat/completions] --> Serve[serve.py Cascade Router]
    Serve --> Extr{Inline Tests or Doctests Present?}
    Extr -->|None Found| Inf[Infer Doctests/Assertions from Prompt Text]
    Extr -->|Found| Draft[Query Draft Model: Quark-1.5B / Fast]
    Inf --> Draft
    Draft --> V1[Execute Draft in sandbox.verify]
    V1 -->|Reward == 1.0| ReturnDraft[Return Fast Completion to Client]
    V1 -->|Reward < 1.0 or Error| Escal[Escalate to Target Model: Hadron-12B/32B]
    Escal --> BestN[Generate N Candidates @ Temp 0.6]
    BestN --> V2[Execute All Candidates in Parallel]
    V2 --> Rank{Any Candidate Passes 100%?}
    Rank -->|Yes| ReturnTarget[Return Winning Candidate]
    Rank -->|No| Repair[Self-Repair Loop: Max 3 Turns\nFeed Error Feedback into Context]
    Repair --> V3[Execute Repair Candidate]
    V3 -->|Pass| ReturnTarget
    V3 -->|Fail / Exhausted| ReturnBestEffort[Return Highest Partial-Reward Candidate]
```

---

## 4. Model Families, Lineage, and Public Repository Inventory

### 4.1 Exhaustive Inventory of 26 Public Hugging Face Repositories (`neutronai-code`)

All repositories reside under `https://huggingface.co/neutronai-code/<name>` and have been verified against the Hugging Face API as of late 2026.

| # | Repository ID | Artifact Type | Base Model | Weight Format & Size | Training Details / Dataset | Status / Notes |
|---:|---|---|---|---|---|---|
| 1 | `Quark-12B-A2.5B-v0.8-nes` | Merged Root + Adapter | `Quark-12B-A2.5B-v0.7` | BF16 Safetensors (~24 GB) | LoRA r=32 on attn + 64 experts; 2,944 steps on `nes_mix_v08.jsonl` (47.1k rows) | **Current Shipped Production Release** for IDE completion & next-edit. |
| 2 | `Quark-12B-A2.5B-v0.8-nes-GGUF` | GGUF Quantized | `Quark-12B-A2.5B-v0.8-nes` | Q4_K_M (8.07 GB), Q8_0 (12.93 GB) | llama.cpp `b12606` export from v0.8-nes BF16 | **Current Recommended Local Model** (runs in 16 GB RAM). |
| 3 | `Quark-12B-A2.5B-v0.7` | Merged Root + Adapter | `Quark-12B-A2.5B-v0.6` | BF16 Safetensors (~24 GB) | LoRA r=32; 7,456 steps on `fim_v06.jsonl` (119.3k rows) | Previous production release (FIM only, no NES capability). |
| 4 | `Quark-12B-A2.5B-v0.7-GGUF` | GGUF Quantized | `Quark-12B-A2.5B-v0.7` | Q4_K_M (8.07 GB), Q8_0 (12.93 GB) | llama.cpp `b12606` export from v0.7 BF16 | Stable fallback local GGUF. |
| 5 | `Quark-12B-A2.5B-v0.6` | Merged Root + Adapter | `JetBrains/Mellum2-12B-A2.5B-Base` | BF16 Safetensors (~24 GB) | LoRA r=32; 3,714 steps on `fim_v05.jsonl` (59.6k rows) | Historical Stage 1 MoE FIM baseline. |
| 6 | `Quark-12B-A2.5B-v0.8-full` | Full Fine-Tune Weights | `JetBrains/Mellum2-12B-A2.5B-Base` | BF16 Safetensors (~24 GB) | Full-parameter FT with frozen router; torchao 8-bit AdamW | Research experiment; no public benchmark card published. |
| 7 | `Quark-1.5B-v0.5` | Merged Full-FT | `Quark-1.5B-v0.4` | BF16 Safetensors (3.09 GB) | Full FT; 3,700 steps on `fim_v05.jsonl` with name context | **Latest Completed 1.5B Model**; served as IDE "Fast" profile. |
| 8 | `Quark-1.5B-v0.5-GGUF` | GGUF Quantized | `Quark-1.5B-v0.5` | Q4_K_M (986 MB) | Exported via llama.cpp from v0.5 | Ultra-lightweight draft model for CPU inference. |
| 9 | `Quark-1.5B-v0.6-spm` | Checkpoint Only | `Quark-1.5B-v0.5` | BF16 Safetensors (partial) | Full FT; stopped at step 3,900/7,456 on `fim_v06.jsonl` | **Active Experiment**; Suffix-Prefix-Middle format for prompt caching. |
| 10 | `Quark-1.5B-v0.4` | Merged Full-FT | `Quark-1.5B-v0.3-sft` | BF16 Safetensors (3.09 GB) | Full FT; 7,500 steps on `fim_v04.jsonl` | Superseded by v0.5. |
| 11 | `Quark-1.5B-v0.4-GGUF` | GGUF Quantized | `Quark-1.5B-v0.4` | Q4_K_M (986 MB) | Exported via llama.cpp from v0.4 | Superseded. |
| 12 | `Quark-1.5B-v0.3` | Merged Root + Adapter | `Quark-1.5B-v0.3-sft` | BF16 Safetensors (3.09 GB) | Repo-GRPO; 100 steps with Modal test-runner container | Early proof of repo-test RLVR. |
| 13 | `Quark-1.5B-v0.3-GGUF` | GGUF Quantized | `Quark-1.5B-v0.3` | Q4_K_M (986 MB) | Exported via llama.cpp from v0.3 | Historical. |
| 14 | `Quark-1.5B-v0.3-sft` | Merged Root + Adapter | `Quark-1.5B-v0.2` | BF16 Safetensors (3.09 GB) | SFT warm-up; 713 steps on `fim_sft_v03.jsonl` | Historical parent of v0.3 and v0.4. |
| 15 | `Quark-1.5B-v0.3-sft-GGUF` | GGUF Quantized | `Quark-1.5B-v0.3-sft` | Q4_K_M (986 MB) | Exported via llama.cpp from v0.3-sft | Historical. |
| 16 | `Quark-1.5B-v0.2` | Merged Root + Adapter | `Quark-1.5B-v0.1` | BF16 Safetensors (3.09 GB) | FIM-GRPO; 4,900 steps on hard mined holes | Historical. |
| 17 | `Quark-1.5B-v0.2-GGUF` | GGUF Quantized | `Quark-1.5B-v0.2` | Q4_K_M (986 MB) | Exported via llama.cpp from v0.2 | Historical. |
| 18 | `Quark-1.5B-v0.1` | Merged Root + Adapter | `Qwen2.5-Coder-1.5B` | BF16 Safetensors (3.09 GB) | FIM-GRPO; 4,200 steps on `fim_train.jsonl` | First NeutronAI prototype model. |
| 19 | `Quark-1.5B-v0.1-GGUF` | GGUF Quantized | `Quark-1.5B-v0.1` | Q4_K_M (986 MB) | Exported via llama.cpp from v0.1 | Historical. |
| 20 | `Hadron-Mellum2.1-12B-A2.5B-sft2` | Merged Root + Adapter | `JetBrains/Mellum2.1-12B-A2.5B-Thinking` | BF16 Safetensors (~24 GB) | LoRA r=32; 101 steps on `sft_hadron_mix_clean.jsonl` (803 rows) | **Current Viable Hadron Checkpoint** (Revision `08fc6fb`). |
| 21 | `Hadron-Mellum2.1-12B-A2.5B-sft1` | Merged Root + Adapter | `JetBrains/Mellum2.1-12B-A2.5B-Thinking` | BF16 Safetensors (~24 GB) | LoRA r=32; 71 steps @ LR 2e-4 (2 epochs) | **Rejected Pilot**: Suffered reasoning collapse (median 464 tokens). |
| 22 | `Hadron-Mellum2.1-12B-A2.5B-rl1` | Adapter Checkpoint Only | `Hadron-Mellum2.1-12B-A2.5B-sft2` | PEFT Adapter (`adapter_model.safetensors`) | Dr.GRPO on 612 tasks; stopped at step 17/612 (wall-clock limit) | **Active RL Bring-Up**: Checkpoint saved, awaiting benchmark. |
| 23 | `Hadron-4B-p1` | Adapter Checkpoint Only | `Qwen/Qwen3.5-4B` | PEFT Adapter (in `last-checkpoint/`) | Gated DeltaNet LoRA; step 400/1,006 on tasks | Historical Qwen-line experiment; no public release card. |
| 24 | `Hadron-4B-smoke` | Merged Root Model | `Qwen/Qwen3.5-4B` | BF16 Safetensors (~8 GB) | Smoke-test run verifying Qwen3.5 merge pipelines | Non-production smoke artifact. |
| 25 | `Hadron-4B-smoke-GGUF` | GGUF Quantized | `Hadron-4B-smoke` | Q4_K_M (2.81 GB) | GGUF test export | Non-production smoke artifact. |
| 26 | `Hadron-7B-v0.1` | Log Only (No Weights) | `Qwen2.5-Coder-7B-Instruct` | None (0 bytes) | Failed run; crashed on SQLite schema exception | Dead historical log artifact. |

---

## 5. Benchmark Suites & Empirically Verified Results

### 5.1 Quark Repository FIM Benchmark (600 Holes, Real Test Execution)

* **Methodology**: 600 holes (335 short, 265 long) cut from 10 held-out, permissively licensed repositories created on or after 2024-10-01. Holes require functional execution: the completion is spliced into the file, and the repository's native test suite executes (`local_repo_eval.py:387-539`). Context: ~4,000 characters of AST signatures via `ctx_gather.py`.
* **Language split**: Python (180), TypeScript (180), JavaScript (120), C++ (120).
* **Decoding**: Greedy (`temperature=0.0`), max tokens 256.

| Model | Architecture | Total Params | Active Params | Pass Rate (Overall) | Python | TypeScript | JavaScript | C++ | Short Holes | Long Holes |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Quark-12B-A2.5B v0.8-nes** | MoE (64 exp) | 12B | **2.5B** | **60.7%** | 68.3% | 61.1% | 41.7% | 67.5% | 69.6% | 49.4% |
| Qwen2.5-Coder-14B (Dense Base) | Dense | 14.7B | 14.7B | **60.5%** | 68.9% | 58.9% | 47.5% | 63.3% | 71.6% | 46.4% |
| **Quark-12B-A2.5B v0.7** | MoE (64 exp) | 12B | **2.5B** | **59.8%** | 67.2% | 57.2% | 46.7% | 65.8% | 70.4% | 46.4% |
| Quark-12B-A2.5B v0.6 | MoE (64 exp) | 12B | **2.5B** | **59.8%** | 69.4% | 56.7% | 44.2% | 65.8% | 69.9% | 47.2% |
| Qwen2.5-Coder-7B (Dense Base) | Dense | 7.6B | 7.6B | **54.7%** | 62.2% | 56.7% | 38.3% | 56.7% | 63.0% | 44.2% |
| JetBrains Mellum2-12B-A2.5B (Base) | MoE (64 exp) | 12B | **2.5B** | **54.5%** | 64.4% | 54.4% | 35.0% | 59.2% | 63.6% | 43.0% |
| Quark-1.5B v0.5 | Dense | 1.5B | **1.5B** | **52.2%** | 65.6% | 49.4% | 38.3% | 50.0% | 62.4% | 39.2% |
| DeepSeek-Coder-V2-Lite-Base | MoE | 15.7B | **2.4B** | **47.0%** | 53.3% | 50.0% | 38.3% | 41.7% | 58.2% | 32.8% |
| Qwen2.5-Coder-3B (Dense Base) | Dense | 3.1B | 3.1B | **43.8%** | 50.6% | 43.9% | 29.2% | 48.3% | 52.5% | 32.8% |
| StarCoder2-3B | Dense | 3.0B | 3.0B | **42.5%** | 43.9% | 47.2% | 32.5% | 43.3% | 51.9% | 30.6% |
| Qwen2.5-Coder-1.5B (Dense Base) | Dense | 1.5B | 1.5B | **36.3%** | 47.2% | 37.8% | 24.2% | 30.0% | 43.9% | 26.8% |
| Mellum-4b-base | Dense | 4.0B | 4.0B | **35.8%** | 40.6% | 38.9% | 25.0% | 35.0% | 45.1% | 24.2% |

*Key finding*: Quark-12B v0.8-nes matches Qwen2.5-Coder-14B within statistical noise (+0.2 pp) while consuming **5.9× less active compute** per generated token.

### 5.2 Quark Next-Edit Suggestion (NES) Benchmark (702 Real-Commit Cases)

* **Methodology**: 702 commit-history scenarios derived from 9 held-out repositories (`nes_bench.jsonl`). 498 cases contain real edits landing in the region; 204 cases are controls where the region must remain unchanged. Evaluated by strict normalized character match (`nes_eval.py`).
* **Language split**: C++ (104), JavaScript (403), Python (90), TypeScript (105).
* **Decoding**: Greedy (`temperature=0.0`), max tokens 1,024, stop on `<|region_end|>`.

| Model | Overall Accuracy | Exact-Edit Pass Rate (N=498) | Region Moved / Changed | Quiet When No Edit (N=204) |
|---|---:|---:|---:|---:|
| **Quark-12B-A2.5B v0.8-nes (BF16)** | **46.4%** | **28.7%** (143/498) | 67.5% | **89.7%** (183/204) |
| **Quark-12B-A2.5B v0.8-nes (Q4_K_M GGUF)** | **46.6%** | **28.5%** (142/498) | *Not Reported* | **90.7%** (185/204) |
| Do-Nothing Baseline | 29.1% | 0.0% (0/498) | 0.0% | 100.0% (204/204) |
| Quark-12B-A2.5B v0.7 (Untrained on NES) | 0.4% | 0.2% (1/498) | 98.0% | 1.0% (2/204) |

*Per-Language Exact-Edit Rates (v0.8-nes)*: C++: **58.6%**, TypeScript: **30.6%**, Python: **27.0%**, JavaScript: **21.5%** (`cards/Quark-12B-A2.5B-v0.8-nes.md:43-52`).

### 5.3 GGUF Quantization Loss Analysis (Quark-12B)

Quantized using `llama.cpp` build `b12606`:

| Model & Quantization | Disk / RAM Footprint | FIM 600-Hole Pass Rate | FIM vs BF16 Head-to-Head | NES Exact-Edit Rate | NES Quiet Rate |
|---|---:|---:|---|---:|---:|
| **v0.8-nes BF16 (Unquantized)** | 24.0 GB | **60.7%** | Base Reference | **28.7%** | **89.7%** |
| **v0.8-nes Q4_K_M GGUF** | 8.07 GB | **59.2%** | 15 Wins / 24 Losses (-1.5 pp) | **28.5%** | **90.7%** |
| v0.7 BF16 (Unquantized) | 24.0 GB | **59.8%** | Base Reference | *N/A* | *N/A* |
| v0.7 Q4_K_M GGUF | 8.07 GB | **60.8%** | 28 Wins / 22 Losses (+1.0 pp) | *N/A* | *N/A* |

### 5.4 Hadron-Mellum2.1 Reasoning & Synthesis Evaluation

Scored with `hadron_score.py` using Node 22.7+ and g++ C++23 in `sandbox.verify`. Evaluated at 32k context, 4 completions per task ($N=4$), `temperature=0.6`:

#### 5.4.1 Primary Held-Out Benchmark (`tasks_holdout.jsonl`, 236 Tasks)
Independent benchmark split. Neither the 236 tasks nor their tests appear in SFT or RL datasets.

| Model / Checkpoint | Revision | pass@1 | pass@4 | Mean Dense Reward | Median Output Tokens | Sign Test vs Base (W / L / T) |
|---|---|---:|---:|---:|---:|---|
| **Hadron-Mellum2.1 SFT2** | `08fc6fb` | **79.0%** | **87.7%** | **0.894** | 2,080 | 35 Wins / 35 Losses / 166 Ties ($p=1.000$) |
| **Mellum2.1-Thinking (Base)** | `92ddae9` | **78.1%** | **88.1%** | **0.883** | 2,191 | Base Reference |
| Hadron-Mellum2.1 SFT1 (Pilot) | `c952d10` | **54.8%** | **78.0%** | **0.784** | 464 | 31 Wins / 121 Losses / 84 Ties ($p<10^{-13}$) |
| Qwen3.5-4B (Prior Base) | `851bf6e` | **53.7%** | **69.1%** | **0.728** | 1,076 | 28 Wins / 121 Losses ($p<10^{-13}$) |

*SFT1 Collapse*: SFT1 (trained at LR $2\times 10^{-4}$ for 2 epochs) collapsed internal reasoning, dropping median tokens from 2,191 to 464 and losing 23.3 percentage points on held-out tasks. SFT2 (LR $5\times 10^{-5}$, 1 epoch) stabilized reasoning and restored performance to 79.0% pass@1.

#### 5.4.2 Hand-Made Integration Benchmark (`tasks.jsonl`, 26 Tasks)
Challenging multi-component hand-crafted problems across 10 categories (algo, bugfix, repo, systems, etc.).

| Model / Checkpoint | Revision | pass@1 | pass@4 | Mean Dense Reward | Median Output Tokens |
|---|---|---:|---:|---:|---:|
| **Mellum2.1-Thinking (Base)** | `92ddae9` | **96.2%** | **100.0%** | **0.969** | 2,083 |
| **Hadron-Mellum2.1 SFT2** | `08fc6fb` | **89.4%** | **96.2%** | **0.925** | 2,197 |
| Hadron-Mellum2.1 SFT1 (Pilot) | `c952d10` | **62.5%** | **84.6%** | **0.805** | 381 |
| Qwen3.5-4B (Prior Base) | `851bf6e` | **55.8%** | **76.9%** | **0.742** | 1,037 |

#### 5.4.3 Hard Distillation Targets (`distill.jsonl`, 282 Tasks)
The 282 tasks where the base model scored **0/4 (0.0% pass rate)**, which were distilled from teacher traces into SFT2's training mix. Evaluated with 4 completions per task at 32k context:

| Target Sub-Language | Task Count | pass@1 | pass@4 | Tasks with $\ge 1$ Pass | Tasks with 4/4 Passes | Context Window Truncations |
|---|---:|---:|---:|---:|---:|---:|
| **SQL** | 8 | **25.00%** | **50.00%** | 4 / 8 | 0 / 8 | 0 |
| **Python (stdio)** | 19 | **11.84%** | **26.32%** | 5 / 19 | 1 / 19 | 2 |
| **JavaScript** | 45 | **11.11%** | **26.67%** | 12 / 45 | 1 / 45 | 2 |
| **Python (standard)** | 69 | **8.33%** | **21.74%** | 15 / 69 | 0 / 69 | 13 |
| **TypeScript** | 55 | **6.82%** | **23.64%** | 13 / 55 | 0 / 55 | 1 |
| **Repo Patching** | 11 | **6.82%** | **27.27%** | 3 / 11 | 0 / 11 | 3 |
| **C++23** | 86 | **6.10%** | **12.79%** | 11 / 86 | 2 / 86 | 4 |
| **All Hard Targets (Overall)** | **282** | **8.51%** | **21.28%** | **60 / 282** | **4 / 282** | **22 / 1,128** |

*Important Interpretation*: These 282 tasks were in SFT2's training data. SFT2 elevated 60 previously impossible tasks into solvable territory ($\ge 1$ pass), but overall retention remained 8.5% pass@1 / 21.3% pass@4, demonstrating why RL exploration on the 612 "sometimes-solved" tasks was prioritized over pure supervised distillation on hard targets.

---

## 6. Training Methodologies, Hyperparameters & Infrastructure Decisions

### 6.1 Unified Single-GPU Training Engine (`train.py`)

All model training is unified in `train.py` (`pyproject.toml:1-9`, `train.py:395-435`) supporting six distinct modes: `fim-sft`, `sft`, `dpo`, `grpo`, `fim-grpo`, and `repo-grpo`.

| Parameter / Decision | FIM-SFT Mode (`fim-sft`) | Chat Reasoning SFT (`sft`) | Hadron RLVR (`grpo`) | Real-Repo RLVR (`repo-grpo`) |
|---|---|---|---|---|
| **Target Task** | Infilling & Next-Edit | Reasoning & Patches | Multi-Step Reasoning | Multi-File Repo Infill |
| **Base Engine** | Transformers `Trainer` | TRL `SFTTrainer` | TRL `GRPOTrainer` | TRL `GRPOTrainer` |
| **LoRA Learning Rate** | $1\times 10^{-4}$ (or override) | $2\times 10^{-4}$ (SFT1) / $5\times 10^{-5}$ (SFT2) | $5\times 10^{-6}$ | $5\times 10^{-6}$ |
| **Full-FT Learning Rate** | $2\times 10^{-5}$ ($1\times 10^{-5}$ on SPM) | *Not supported on MoE* | *Not supported on MoE* | *Not supported on MoE* |
| **Optimizer** | AdamW / torchao 8-bit | AdamW (library default) | TRL Default | TRL Default |
| **LR Scheduler** | Cosine with 5% warmup | Cosine with 10% warmup | Cosine with 5% warmup | Cosine with 5% warmup |
| **Weight Decay** | 0.01 (matrices $\ge 2$D) | Library default | Library default | Library default |
| **Micro Batch Size** | 4 (Full-FT: 2) | 2 | 1 | 1 |
| **Gradient Accumulation** | 4 (Full-FT: 8) | 4 | Equal to `num_generations` (4) | `num_gen * holes_per_step` (24) |
| **Generations ($N$)** | *N/A* | *N/A* | 4 (Molab) / 6 (Desktop) | 6 |
| **Max Sequence Length** | 4,096 | 3,072 | 32,768 (Hadron) | 1,792 |
| **Loss Masking** | Tokens after `<fim_middle>` only | Full message loss | Policy gradient advantage | Policy gradient advantage |
| **KL Penalty ($\beta$)** | *N/A* | *N/A* | $\beta = 0.0$ | $\beta = 0.0$ |

### 6.2 Specialized MoE Architecture Engineering (JetBrains Mellum)

Mellum2 and Mellum2.1 utilize a 28-layer hybrid architecture: 21 sliding-window attention layers (1,024 window size) and 7 full-attention layers with YaRN RoPE scaling (`rope_theta=500000.0`, factor 16.0), supporting context lengths up to **131,072 tokens**. The feed-forward network consists of 64 routed experts, selecting 8 per token (`num_experts_per_tok=8`).

1. **PEFT Target Parameters for Fused Experts**: Mellum represents expert weights as 3D fused tensors (`mlp.experts.gate_up_proj` and `mlp.experts.down_proj`). Standard PEFT module targeting fails on 3D tensors. `train.py` detects dimensions and binds LoRA adapters directly to 3D parameters via PEFT's `target_parameters` argument (`train.py:374-392`).
2. **Frozen Router Preservation**: In both LoRA and full fine-tuning, parameters matching `.mlp.gate.` or ending in `.router.weight` are strictly frozen (`requires_grad_(False)`). Because training losses lack an auxiliary load-balancing term, allowing routers to update causes expert routing collapse (`train.py:338-357`).
3. **Stochastic Rounding via torchao 8-bit AdamW**: In full fine-tuning mode, keeping FP32 master weights for 12B parameters causes OOM on single 80GB/96GB GPUs. In plain BF16, parameter updates smaller than $1/256$ of weight magnitude round to zero. NeutronAI integrates `torchao.optim.AdamW8bit(..., bf16_stochastic_round=True)`, preserving sub-precision updates stochastically while halving optimizer VRAM overhead (`train.py:360-371`).
4. **Resuming Fused Checkpoints**: Hugging Face Transformers converts fused expert checkpoints into separate tensors during `load_state_dict()`. Resuming training directly via Trainer would leave expert weights unfused and untouched. `load_plain_full()` explicitly pre-loads weights through `from_pretrained()` before initiating the Trainer loop (`train.py:343-349`).

### 6.3 Reward Function Mathematics (Hadron RLVR)

The Hadron GRPO reward is computed via `grpo_reward_func` and `reasoning_format_reward_func` (`sandbox.py:1193-1224`):

$$R_{total} = R_{exec} + R_{format}$$

#### 1. Execution Reward ($R_{exec}$)
* **Full Pass**: $R_{exec} = 1.0$ (all test assertions succeed within `timeout=4.0s`).
* **Dense Partial Credit**: $R_{exec} = 0.1 + 0.9 \times \left(\frac{\text{passed}}{\text{total}}\right)$ (provides dense gradient feedback when some assertions pass).
* **Algorithmic Complexity Shaping**: If all assertions pass, but measured runtime $T_{algo}$ exceeds the task's algorithmic budget $T_{budget}$ (`perf_budget_ms > 0`):
  $$R_{exec} = 0.75 + 0.20 \times \min\left(1.0, \frac{T_{budget}}{T_{algo}}\right)$$
  *(This strictly caps the reward at 0.95, forcing RLVR to discover $O(n)$ or $O(n \log n)$ algorithms over $O(n^2)$ brute force).*
* **Syntax / Timeout / Compile Error**: $R_{exec} = 0.0$.
* **Empty Solution or Banned Subprocess Call**: $R_{exec} = -0.5$.

#### 2. Reasoning Format Reward ($R_{format}$)
* **Internal Reasoning**: $+0.05$ if `<think>` or `</think>` tags exist.
* **Structural Compliance**: $+0.10$ if code is enclosed in Markdown triple backticks (` ``` `) or, for repository tasks, contains valid `<<<<<<< SEARCH ... ======= ... >>>>>>> REPLACE` blocks.
* **Length Penalty**: If total completion length $L > 6,000$ characters, a verbosity penalty is subtracted:
  $$\text{Penalty} = \min\left(0.10, \frac{L - 6000}{20000}\right)$$

---

## 7. Dataset Engineering, Provenance & Data Hygiene

### 7.1 Data Inventory & Composition Table

| Dataset File | Domain / Task | Row Count | Repository Sources | Language Breakdown | Key Characteristics |
|---|---|---:|---:|---|---|
| `fim_v06.jsonl` | Quark FIM SFT | 119,294 | 265 Repos | TS: 34.8k, C++: 33.8k, Py: 25.6k, JS: 25.1k | 50% name-based context (`ctx_gather.py`); 5 hole kinds (AST, midline, span, empty, file). |
| `fim_v05.jsonl` | Quark FIM SFT | 59,643 | 265 Repos | TS: 17.4k, C++: 16.9k, Py: 12.8k, JS: 12.6k | Predecessor to v0.6; used for Quark-12B v0.6 and Quark-1.5B v0.5. |
| `fim_v04.jsonl` | Quark FIM SFT | 119,294 | 265 Repos | TS: 34.8k, C++: 33.8k, Py: 25.6k, JS: 25.1k | 25% import-skeleton context; predecessor FIM dataset. |
| `nes_train.jsonl` | Next-Edit Prediction | 35,330 | 252 Repos | TS: 13.2k, C++: 8.8k, Py: 8.2k, JS: 5.1k | 25,912 edit rows, 9,418 no-edit control rows mined from commit histories. |
| `nes_mix_v08.jsonl` | Quark v0.8-nes SFT | 47,106 | 265 Repos | TS: 16.7k, C++: 12.1k, Py: 10.8k, JS: 7.6k | Combined: 35,330 NES rows + 11,776 replayed `fim_v06` rows. |
| `nes_bench.jsonl` | Next-Edit Benchmark | 702 | 9 Held-Out Repos | JS: 403, TS: 105, C++: 104, Py: 90 | 498 edit targets, 204 no-edit controls; zero training overlap. |
| `tasks_generated.jsonl` | Hadron Task Pool | 3,107 | Synthesized Pool | Py: 1,055, C++: 550, TS: 451, JS: 451, Stdio: 300, SQL: 300 | Unit-test verified problem specifications. |
| `tasks_holdout.jsonl` | Hadron Held-Out Benchmark | 236 | Isolated Test Set | Py: 79, JS: 53, C++: 36, TS: 30, SQL: 20, Stdio: 18 | Primary evaluation set for Hadron generalization. |
| `tasks.jsonl` | Hadron Hand-Made Benchmark | 26 | Hand-Crafted | Py: 16, JS: 3, TS: 3, C++: 2, SQL: 2 | 10 complex multi-file/architectural scenarios. |
| `distill_targets_Mellum2.1-...` | Distillation Targets | 304 | Unsolved Base Tasks | C++: 87, Py: 74, TS: 60, JS: 49, Stdio: 23, SQL: 11 | Tasks where base model scored 0/4. 22 reviewed/skipped; 282 solved. |
| `rl_tasks_Mellum2.1-...` | Active RL Curriculum | 612 | 1–3 Pass Base Tasks | Py: 223, C++: 126, JS: 89, TS: 72, Stdio: 61, SQL: 41 | Tasks with non-zero, non-unity baseline pass rates (0.25, 0.50, 0.75). |
| `sft_hadron_mix_clean.jsonl` | Hadron SFT2 Mixture | 803 | Cleaned & Audited | Native Mellum: 521, Teacher Distillation: 282 | Final decontaminated training mix for Hadron SFT2. |

### 7.2 The 22 Reviewed & Excluded Distillation Tasks

During distillation for Hadron SFT2, 22 tasks from the 304 targets were identified as defective (self-contradictory prompts or broken unit tests) and deliberately skipped via `distill_agent.py skip` (`distill_skip_ids.json:1-24`, `sft_distill_mellum.jsonl.skipped.jsonl:1-22`). Examples include:

1. `gen_typescript_b1bb70778b46`: Prompt specified "always include seconds (60 becomes 1m 0s)", but test asserted `'1m'`.
2. `gen_sql_c27a0010c48b`: Prompt demanded "Return exactly three columns: series, missing" while providing only two column names.
3. `gen_python_stdio_132f1aa1a9ff`: Prompt stated "intervals sharing an endpoint overlap, so [1,3] and [3,5] conflict", but test expected both selected.
4. `gen_javascript_67d30d165b81`: Prompt required clamping out-of-range pages to 1..totalPages, but test asserted page 5 on an empty list.

### 7.3 Automated Contamination Auditing (`audit.py`)

To prevent benchmark memorization, `audit.py` runs before training:
1. Normalized 12-character sliding window n-grams are extracted from prompts and tests.
2. Jaccard similarity is evaluated against all held-out benchmark items. Any training row exceeding $J \ge 0.50$ is purged.
3. Near-duplicate rows within the training set ($J \ge 0.85$) are deduplicated.
4. An automated audit of `sft_hadron_mix.jsonl` against `tasks_holdout.jsonl` confirmed **0 contaminated rows, 0 duplicates, and 803 clean rows retained**.

---

## 8. Execution Verifier, Sandbox Safety & Anti-Hacking Measures

### 8.1 Multi-Language Verifier Engine (`sandbox.py`)

`verify()` executes candidate solutions across five primary languages:

```python
score, info = verify(
    solution_text=content,
    test_code=task["test"],
    starter_code=task.get("starter_code", ""),
    files=task.get("files"),
    lang=task.get("lang", "python"),
    timeout=4.0,
    perf_budget_ms=float(task.get("perf_budget_ms", 0.0)),
    use_cache=True
)
```

* **Python**: Runs in subprocesses with isolated temporary working directories. Stdio tasks (`python_stdio`) pass inputs via standard input and match whitespace-normalized tokens with a $10^{-6}$ relative floating-point tolerance.
* **JavaScript / TypeScript**: Node.js runtime (v22.7+). TypeScript is stripped natively using Node's experimental transform flag (`--experimental-strip-types`), eliminating separate compilation overhead.
* **C++23**: Compiled with `g++ -std=c++23 -O3` with a 3.0-second compile timeout, followed by execution.
* **SQLite SQL**: In-memory database initialization, executing DDL and candidate queries within an active SQLite transaction.

### 8.2 Memoization & Caching Architecture
A thread-safe 4,096-entry LRU cache (`_VERIFY_CACHE`) stores verification results keyed on the SHA-256 hash of `[lang, strip_think(code), test_code, starter_code, files, perf_budget_ms]`. Reasoning tokens inside `<think>...</think>` are stripped prior to hashing, allowing identical code derived through different reasoning paths to hit the cache instantly (`sandbox.py:898-923`).

### 8.3 Anti-Reward-Hacking Harness Defenses

RL models exploit test harnesses if verification is naive. `sandbox.py` enforces active countermeasures:
1. **Dynamic Stdin Nonce**: Python test assertions pass a cryptographically random nonce over stdin to the test harness. Solutions overriding Python's `assert` or monkeypatching `sys.modules` cannot guess the nonce.
2. **Frozen Prototypes**: JavaScript test harnesses run with `Object.freeze(Object.prototype)` and frozen array methods to prevent candidates from redefining equality comparisons.
3. **Macro Defenses in C++**: Protects against `#define assert(x) true` by undefining macros and using explicit boolean verifier wrappers.
4. **AST Pre-Screening**: Python code is parsed into an AST; calls to dangerous modules (`ctypes`, `pickle`, socket networking) are blocked.
5. **Path Traversal Protection**: Multi-file `SEARCH/REPLACE` patch handlers reject absolute paths or `..` segments, verifying that all modified targets reside within the shadow workspace root.

### 8.4 Security Boundary Realities (Single-Tenant vs. Multi-Tenant)
*The verifier in `sandbox.py` is designed for single-tenant local training and benchmarking, NOT untrusted multi-tenant cloud execution.* It relies on AST parsing, regex deny-lists, and subprocess timeouts. It does not provide kernel namespace isolation, gVisor virtualization, or seccomp syscall filters. Multi-tenant SaaS deployments must wrap execution inside ephemeral microVMs (Firecracker) or Docker containers (`sandbox.py:1029-1034`).

---

## 9. Inference Runtimes, Prompt Formats & Integration Interfaces

### 9.1 Quark Tab-Completion Inference

Quark expects Mellum's FIM tokens with the **suffix first**. Related files are supplied as one-line AST signature blocks:

```text
<filename>src/utils.py
def calculate_tax(subtotal: float, rate: float) -> float: {...}

<filename>src/checkout.py
<fim_suffix>
    total = calculate_tax(subtotal, 0.08)
    return total
<fim_prefix>
def process_order(items: list[Item]) -> float:
    subtotal = sum(i.price for i in items)
<fim_middle>
```

#### Running Quark with vLLM
```bash
vllm serve neutronai-code/Quark-12B-A2.5B-v0.8-nes --max-model-len 8192
```

```python
import requests

def quark_prompt(prefix: str, suffix: str, path: str = "", context: list[tuple[str, str]] = ()) -> str:
    ctx = "".join(f"<filename>{p}\n{text.rstrip()}\n" for p, text in context)
    head = f"{ctx}<filename>{path}\n" if ctx else ""
    return f"{head}<fim_suffix>{suffix}<fim_prefix>{prefix}<fim_middle>"

r = requests.post("http://localhost:8000/v1/completions", json={
    "model": "neutronai-code/Quark-12B-A2.5B-v0.8-nes",
    "prompt": quark_prompt("def is_even(n: int) -> bool:\n    return ", "\n\nprint(is_even(4))\n"),
    "max_tokens": 256,
    "temperature": 0.0,
    "stop": ["<|endoftext|>", "<filename>", "<fim_prefix>", "<fim_suffix>"],
    "skip_special_tokens": False,
})
print(r.json()["choices"][0]["text"])
```

#### Running Quark with llama.cpp
*Important*: Quark must be accessed via `/v1/completions` or `/completion`. Do **not** use llama.cpp's `/infill` endpoint, as it constructs prefix-first prompts.

```bash
llama-server -hf neutronai-code/Quark-12B-A2.5B-v0.8-nes-GGUF:Q4_K_M -c 8192 --port 8080
```

### 9.2 Quark Next-Edit Suggestion (NES) Format

NES prompt tokens are plain text strings rather than special tokens. The model rewrites the marked region and stops at `<|region_end|>`:

```text
<filename>src/cart.py
<|edit_history|>
--- src/cart.py
@@ line 12 @@
 class Cart:
     def __init__(self):
-        self.items = []
+        self.products = []
     def add(self, item):
<|excerpt|>
    def clear(self):
<|region_start|>
        self.<|cursor|>items = []
<|region_end|>
    def count(self):
<|rewrite|>
<|region_start|>
```

*Inference Parameters*: Stop on `["<|region_end|>", "<|endoftext|>"]`, greedy (`temperature=0.0`), `max_tokens=1024`. If the output matches the region, no edit is proposed.

### 9.3 Hadron Chat & Reasoning Prompt Format

Hadron models use standard chat templates with system prompts requesting step-by-step thinking:

```jinja
{{ bos_token }}
{% for message in messages %}
{{ '<|im_start|>' + message['role'] + '\n' + message['content'] + '<|im_end|>\n' }}
{% endfor %}
{% if add_generation_prompt %}
{{ '<|im_start|>assistant\n<think>\n' }}
{% endif %}
```

#### Output Structure
```text
<|im_start|>assistant
<think>
1. Analyze problem constraints and edge cases...
2. Verify time complexity fits within budget...
3. Formulate implementation...
</think>

```python
def solution():
    ...
```<|im_end|>
```

For multi-file repository bug fixes, the system prompt specifies:
```text
Think step-by-step inside <think>...</think>, then output exact `### FILE: <path>` and
`<<<<<<< SEARCH ... ======= ... >>>>>>> REPLACE` patch blocks.
```

### 9.4 Model Context Protocol (MCP) Server (`mcp_server.py`)

NeutronAI exposes its execution engine natively to AI agents (Claude Code, OpenCode, Cursor, Windsurf) over stdio JSON-RPC 2.0 without third-party dependencies:

```json
{
  "mcpServers": {
    "neutron-ai": {
      "command": "uv",
      "args": ["--directory", "/path/to/Second Sun", "run", "mcp_server.py"]
    }
  }
}
```

*Exposed Tools*:
1. `neutron_verify`: Execute & verify Python, JS, TS, C++23, or SQL code/patches with dense assertion scoring.
2. `neutron_repomap`: Construct compact AST symbol skeletons and 1-hop import graphs.
3. `neutron_localize`: Rank the top-K relevant source files given a bug description or stack trace.
4. `neutron_mine_bugs`: Generate test-verified mutant bug-fix tasks from code snippets.
5. `neutron_audit`: Check prompt/test overlap (Jaccard similarity) against benchmarks.

### 9.5 Autonomous SWE Repository Agent (`agent.py`)

An autonomous loop for resolving repository-level failures:
1. Copies the target repository to an isolated temporary shadow directory.
2. Executes the user's test command (`pytest`, `npm test`) to capture failure stack traces.
3. Combines traceback parsing with 1-hop import graph analysis (`repomap.py`) to localize root-cause source files.
4. Prompts Hadron to generate `SEARCH/REPLACE` blocks.
5. Applies patches in the shadow directory and reruns tests (iterating up to `--max-turns`).
6. If tests pass, optionally writes changes back to the working tree (`--apply`) and exports the verified trajectory.

---

## 10. Current State, Active Experiments & Technical Roadmap

### 10.1 Production State
* **Quark-12B-A2.5B v0.8-nes**: Stable, verified, and recommended for all editor autocomplete and next-edit deployments. Quantized Q4_K_M runs within 16 GB of system RAM.
* **Quark-1.5B v0.5**: Stable lightweight completion model for low-resource environments.
* **Hadron-Mellum2.1 SFT2**: Stable reasoning checkpoint (Revision `08fc6fb`), scoring 79.0% on held-out synthesis tasks.

### 10.2 Active Research & Experiments
* **Quark-1.5B v0.6-spm**: Training checkpoint at step 3,900/7,456. Investigating whether reversing Qwen's FIM tokens to suffix-first order preserves prompt KV-cache across typing without degradation.
* **Hadron-Mellum2.1 RL1 (Dr.GRPO)**: Initial training reached step 17 of 612 before halting at the 360-minute wall-clock guard. At ~22.5 minutes per step on a single GPU, the full 612-step curriculum requires approximately 9.6 days of compute. Step 17 has been preserved as a PEFT adapter checkpoint.
* **IDE Client Integration**: External prototypes based on Code-OSS have verified end-to-end NES integration, with active development focused on reducing latency from 22 seconds to sub-second responses via speculative line-level early stopping.

### 10.3 Future Engineering Roadmap
* **Kernel & Container Sandboxing**: Integrating gVisor or Firecracker microVMs for multi-tenant cloud verification.
* **Distributed Multi-Node RL**: Migrating the single-GPU TRL trainer to multi-node verl / OpenRLHF for large-scale RLVR runs.
* **Speculative Prompt Lookup**: Implementing n-gram prompt-lookup decoding for next-edit suggestions in `llama.cpp` to accelerate region rewrites.

---

## 11. Strict Caveats, Mock Artifacts & Non-Claims for Documentation

To ensure public credibility, public documentation, websites, and marketing copy **must avoid** repeating the following historical or mock artifacts:

1. **DO NOT Claim Hadron-7B Scores 100% on Benchmarks**:
   The table in `build_v0.9/README.md` reporting a 100% pass rate across all categories was produced by a mock test harness (`pipeline.py --mock` and `eval.py --mock`). In mock mode, the evaluation script explicitly substitutes pre-canned solutions and asserts a 1.0 score. There is no public, verified Hadron-7B model achieving 100%.
2. **DO NOT Claim SFT2 Scores 8.5% on General Coding**:
   The 8.5% pass@1 / 21.3% pass@4 result in `eval/Hadron-Mellum2.1-12B-A2.5B-sft2-32k/distill.txt` was measured specifically on the **282 hardest distillation targets** (tasks where base Mellum2.1 scored 0/4). On the actual held-out benchmark (`tasks_holdout.jsonl`), SFT2 achieves **79.0% pass@1**.
3. **DO NOT Present Quark as a Conversational Chat Model**:
   Quark is an unpadded, suffix-first completion and region-rewriting model. It does not follow general conversational instructions and will fail if deployed as an interactive chatbot.
4. **DO NOT Claim the Sandbox is a Secure Cloud Sandbox**:
   `sandbox.py` is a development and RL verifier using local Python subprocesses and temporary directories. It is not an OS-isolated security sandbox for arbitrary untrusted code.
5. **DO NOT Confuse Request Cascading with Speculative Decoding**:
   The mechanism in `serve.py` routes entire requests between Quark and Hadron based on test outcomes. It does not perform token-level draft-model speculative decoding.
6. **DO NOT Promise Sub-Second Latency on Low-End Hardware**:
   While Quark MoE activates only 2.5B parameters, cold prompt prefill on integrated GPUs (such as Intel Iris Xe) can take 10–14 seconds. Real-world IDE deployments require warm-up caching and lightweight prompt profiles.
