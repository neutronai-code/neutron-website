Quark is a completion and region-rewriting family, **not a conversational assistant**. The recommended release is [Quark-12B-A2.5B-v0.8-nes](https://huggingface.co/neutronai-code/Quark-12B-A2.5B-v0.8-nes). Its Mellum2 backbone has 12B total parameters and activates 2.5B per token (8 of 64 experts).

### Local inference

Install a compatible `llama-server` from [llama.cpp](https://github.com/ggml-org/llama.cpp). The published GGUF exports used build b12606. Downloading the Q4_K_M weights requires about 8.07 GB of disk; runtime and KV cache need additional memory. Q8_0 is 12.93 GB. Hardware and cache state affect latency.

```bash
llama-server -hf neutronai-code/Quark-12B-A2.5B-v0.8-nes-GGUF:Q4_K_M \
  -c 8192 --host 127.0.0.1 --port 8080
```

For GPU serving with a compatible vLLM installation:

```bash
vllm serve neutronai-code/Quark-12B-A2.5B-v0.8-nes \
  --max-model-len 8192 --host 127.0.0.1
```

### FIM prompt format

The **12B** model expects suffix-first formatting. Related-file context can be prepended as compact filename and signature blocks. Use `/v1/completions` or `/completion`, **not** llama.cpp's `/infill` endpoint, which constructs prefix-first prompts.

```text
<filename>src/example.py
<fim_suffix>

print(is_even(4))
<fim_prefix>
def is_even(n: int) -> bool:
    return <fim_middle>
```

Use greedy decoding (`temperature: 0.0`), up to 256 generated tokens for the reported FIM protocol, `skip_special_tokens: false`, and stop strings `<|endoftext|>`, `<filename>`, `<fim_prefix>` and `<fim_suffix>`. The dense 1.5B Qwen-line models use their own prefix-first token format; do not apply the 12B prompt blindly to them.

### Next-edit format

NES uses recent diff history and a marked rewrite region. The following markers are plain text, not special tokenizer tokens:

```text
<filename>src/cart.py
<|edit_history|>
--- src/cart.py
@@ line 12 @@
-        self.items = []
+        self.products = []
<|excerpt|>
    def clear(self):
<|region_start|>
        self.<|cursor|>items = []
<|region_end|>
    def count(self):
<|rewrite|>
<|region_start|>
```

Stop at `<|region_end|>` or `<|endoftext|>`, with greedy decoding and a 1,024-token cap. The model rewrites the region. Identical output means no edit should be proposed.

### Evaluation and alternatives

The [interactive evaluation](/models/quark#evaluation) separates execution-scored FIM from normalized-character-match NES. The 600-hole FIM benchmark uses 10 held-out repositories; NES uses 702 commit scenarios from 9 held-out repositories. These are different tasks and scores must not be combined.

For smaller deployments, [Quark-1.5B-v0.5](https://huggingface.co/neutronai-code/Quark-1.5B-v0.5) is the latest completed dense 1.5B release; its [GGUF version](https://huggingface.co/neutronai-code/Quark-1.5B-v0.5-GGUF) includes a 986 MB Q4_K_M artifact. It is a FIM model, not a substitute for v0.8 NES capability. Consult each model card for licensing and runtime compatibility.
