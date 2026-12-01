Hadron explores reasoning, synthesis and structured repository patching. The recommended research checkpoint is [Hadron-Mellum2.1-12B-A2.5B-sft2](https://huggingface.co/neutronai-code/Hadron-Mellum2.1-12B-A2.5B-sft2), evaluated at revision `08fc6fb`. It adapts JetBrains Mellum2.1 Thinking through supervised fine-tuning; it is not a model pretrained from scratch.

### Architecture and serving

The sparse backbone has 12B total / 2.5B active parameters per token, 64 routed experts with 8 selected, and 28 hybrid-attention layers. Architectural context support reaches 131,072 tokens, but the published synthesis results use **32k context**.

Merged BF16 weights are approximately 24 GB, before runtime and KV-cache overhead. A compatible Mellum2.1 runtime and sufficient accelerator memory are required. For example, with vLLM installed:

```bash
vllm serve neutronai-code/Hadron-Mellum2.1-12B-A2.5B-sft2 \
  --revision 08fc6fb --max-model-len 32768 --host 127.0.0.1
```

Use `/v1/chat/completions` and the checkpoint's supplied chat template. Evaluation used temperature 0.6 and four samples per task. Generated code must be tested; the model itself does not execute a verifier on every answer.

### Output contracts

Synthesis prompts request reasoning inside `<think>...</think>` followed by runnable code. Repository tasks request exact file headers and `SEARCH/REPLACE` blocks:

Start each file block with `### FILE: src/example.py`. Follow it with the exact delimiters, each on its own line:

1. `<<<<<<< SEARCH`, then the exact original snippet (for example, `old_code()`).
2. `=======`, then the replacement snippet (for example, `new_code()`).
3. `>>>>>>> REPLACE` to close the patch.

Apply patches only after checking the target path and original snippet. Review diffs and run appropriate tests in a separate workspace. A temporary directory prevents accidental working-tree edits; it is not an OS-level security boundary.

### Interpreting the results

| Suite | Tasks | SFT2 pass@1 | SFT2 pass@4 | Base pass@1 / pass@4 |
|---|---:|---:|---:|---|
| Independent held-out synthesis | 236 | 79.0% | 87.7% | 78.1% / 88.1% |
| Hand-made integration | 26 | 89.4% | 96.2% | 96.2% / 100.0% |

The held-out comparison is not a statistically established improvement: 35 wins, 35 losses and 166 ties in the paired sign test (`p = 1.000`). SFT2 regresses on the small integration suite. The [evaluation explorer](/models/hadron#evaluation) includes the rejected SFT1 pilot and prior Qwen3.5-4B base.

The separate 282-task hard-target diagnostic is **in training**, not held out. Its 8.51% pass@1 measures retention on previously unsolved distillation targets, not general coding performance.

### Checkpoint status

SFT2 is the viable reasoning checkpoint. [RL1](https://huggingface.co/neutronai-code/Hadron-Mellum2.1-12B-A2.5B-rl1) is an early adapter-only Dr.GRPO experiment without benchmark results. SFT1 was rejected after reasoning collapse. Earlier 4B smoke artifacts are integration tests, not validated replacements for SFT2.

Foundry's managed local Hadron profile uses a separate 4B smoke/integration artifact. Do not attribute Mellum2.1 SFT2 scores to that default local chat runtime.
