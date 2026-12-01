import React, { useState } from "react";
import { hf, modelIds } from "../content";
import { PageIntro, Section, TextLink, Code, Metrics, Note } from "./Editorial";
import { Arrow } from "./Shell";
import Benchmark from "./Benchmark";
import { fim, fimMetrics, nes, nesMetrics, hadronMetrics, hadronHeldout, hadronIntegration } from "../benchmarks";

function HadronEvaluation() {
  const [suite, setSuite] = useState("heldout");
  const heldout = suite === "heldout";
  return <>
    <div className="segmented" role="group" aria-label="Hadron evaluation suite">
      <button aria-pressed={heldout} onClick={() => setSuite("heldout")}>Held out synthesis, 236 tasks</button>
      <button aria-pressed={!heldout} onClick={() => setSuite("integration")}>Integration, 26 tasks</button>
    </div>
    <Benchmark
      id="hadron-eval"
      title={heldout ? "Independent held out synthesis" : "Hand-made integration tasks"}
      rows={heldout ? hadronHeldout : hadronIntegration}
      metrics={hadronMetrics.map(([key, label]) => [key, label, heldout ? 236 : 26])}
      methodology={`${heldout ? "The suite contains 236 independent held out tasks. Neither the tasks nor their tests appear in SFT or RL data." : "The diagnostic contains 26 hand-crafted, multi-component tasks across 10 categories. Its small size limits generalization."} Four completions per task, temperature 0.6, 32k context. Execution uses Node 22.7+ and C++23 where applicable. pass@1 is estimated from the four samples. pass@4 reports tasks solved at least once.`}
    >
      <p>{heldout ? "SFT2 and the base are close. The paired sign test records 35 wins, 35 losses, and 166 ties, with p = 1.000. The base remains ahead on pass@4 at 88.1% compared with 87.7%." : "SFT2 regresses against the base by 6.8 percentage points on pass@1 and 3.8 points on pass@4. These 26 tasks do not represent all repository engineering."}</p>
      <p>Evaluated revisions: SFT2 08fc6fb. Mellum2.1 Thinking base 92ddae9. SFT1 rejected pilot c952d10. Qwen3.5-4B prior base 851bf6e.</p>
    </Benchmark>
  </>;
}

function Variants({ quark }) {
  const entries = quark ? [
    [modelIds.quark, "Recommended BF16 checkpoint", "12B total and 2.5B active parameters. Mellum2 based. Supports FIM and next edit prediction. Approximately 24 GB of weights."],
    [modelIds.quark + "-GGUF", "Local Q4_K_M and Q8_0 exports", "Files are 8.07 GB and 12.93 GB. Q4_K_M supports 16 GB system RAM deployments with additional memory available for the runtime and context."],
    ["Quark-1.5B-v0.5", "Lightweight completed release", "Dense 1.5B model from the Qwen2.5-Coder lineage. FIM only. GGUF Q4_K_M is 986 MB."],
    ["Quark-12B-A2.5B-v0.7", "Previous FIM release", "Stable fallback with GGUF exports. This checkpoint has no next edit training."],
  ] : [
    [modelIds.hadron, "Recommended research checkpoint, BF16", "Mellum2.1-12B-A2.5B-Thinking lineage. Merged weights and adapter, approximately 24 GB. Evaluated revision 08fc6fb."],
    ["Hadron-Mellum2.1-12B-A2.5B-rl1", "Experimental adapter", "Early Dr.GRPO bring up checkpoint. No benchmark is available. SFT2 remains the evaluated research checkpoint."],
  ];
  return <div className="variant-list">{entries.map(([id, status, text]) => <div key={id}><span>{status}</span><h3><a href={hf(id)}>{id}<span aria-hidden="true">↗</span></a></h3><p>{text}</p></div>)}</div>;
}

function ArchitectureExample({ quark }) {
  if (quark) return <div className="prompt-anatomy" aria-label="Quark suffix first prompt anatomy">
    <div><span>Repository context</span><code>&lt;filename&gt;src/cart.py</code></div>
    <div><span>Stable suffix</span><code>&lt;fim_suffix&gt;</code></div>
    <div><span>Prefix at the cursor</span><code>&lt;fim_prefix&gt;</code></div>
    <div className="generation-point"><span>Generated region</span><code>&lt;fim_middle&gt;</code></div>
  </div>;
  return <div className="patch-anatomy" aria-label="Hadron repository patch structure">
    <code>### FILE: src/cart.py</code><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; SEARCH</code><code>self.items = []</code><code>=======</code><code>self.products = []</code><code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; REPLACE</code>
  </div>;
}

export default function ModelPage({ p }) {
  const quark = p.id === "quark";
  return <article className="wrap inner model-page">
    <PageIntro p={p}><div className="actions"><a className="btn primary" href={hf(modelIds[p.id])}>Model repository<span aria-hidden="true">↗</span></a><TextLink href="#usage">Run {p.title}</TextLink></div></PageIntro>
    <Metrics items={quark ? [["12B / 2.5B", "Total and active parameters"], ["8 of 64", "Routed experts per token"], ["60.7%", "Repository FIM, 600 holes"]] : [["12B / 2.5B", "Total and active parameters"], ["79.0%", "Held out synthesis, pass@1"], ["236", "Independent held out tasks"]]} />

    <Section id="architecture" className="architecture-section" title={quark ? "One sparse model, two editor interfaces." : "From a problem to a verifiable code change."} intro={quark ? "Quark shares a completion backbone across fill in the middle and next edit tasks. It does not use conversational chat prompting." : "Hadron SFT2 adapts a reasoning backbone for code synthesis and exact repository patch formats."}>
      <div className="architecture-layout">
        <ArchitectureExample quark={quark} />
        <div className="architecture-copy"><h3>{quark ? "Code before and after the cursor" : "A sparse reasoning backbone"}</h3><p>{quark ? "The model receives the prefix, suffix, and compact signatures from related files. Suffix first formatting lets compatible runtimes reuse stable prompt cache blocks as the prefix changes. Next edit requests add recent edit history and mark the region that may be rewritten." : "JetBrains Mellum2.1 Thinking provides 28 hybrid attention layers. Each token routes to 8 of 64 experts. A response can contain a reasoning block followed by runnable code or multi-file SEARCH/REPLACE instructions."}</p><h3>{quark ? "A region can remain unchanged" : "Tests remain outside the model"}</h3><p>{quark ? "The v0.8-nes release includes no edit controls, allowing the model to reproduce a region when no change is warranted. Foundry gates model driven next edits with hardware calibration. The current integration is beta." : "The research agent applies candidate patches in a temporary workspace, executes tests, and can inspect failures. Passing tests is evidence about the checked behavior, not a correctness guarantee."}</p></div>
      </div>
      <Note>{quark ? "Sparse activation gives a theoretical active parameter ratio of 14.7B ÷ 2.5B, approximately 5.9× versus dense Qwen2.5-Coder-14B. This is not a measured 5.9× speedup. The model still carries 12B parameters of weights. Prefill, memory bandwidth, hardware, and cache state determine latency." : "The backbone supports up to 131,072 tokens architecturally. Published synthesis evaluations use 32k context. They do not establish performance at 128k. Foundry's managed local chat profile is a separate 8k runtime configuration."}</Note>
    </Section>

    <Section id="evaluation" className="evaluation-section" title="Evaluation conditions and results." intro="Each score belongs to a specific task, checkpoint, and protocol. Select a measure to inspect the breakdown, or open the complete data table.">
      {quark ? <>
        <Benchmark id="repo-fim" title="Real repository FIM, BF16 models" rows={fim} metrics={fimMetrics} methodology="600 holes from 10 held out, permissively licensed repositories. 335 short holes and 265 long holes. Completions are spliced into source and the repository's native tests are run. Prompts contain approximately 4,000 characters of related AST signatures. Greedy decoding with a maximum of 256 generated tokens."><p>Quark scores 60.7% and the dense 14B baseline scores 60.5%. This difference is a near tie. JavaScript remains weaker at 41.7% compared with the baseline's 47.5%. Holes share repositories, so the 600 cases are not independent projects.</p></Benchmark>
        <Benchmark id="next-edit" title="Next edit prediction from real commit histories" rows={nes} metrics={nesMetrics} methodology="702 scenarios from 9 held out repositories. 498 edit targets and 204 no edit controls. Scoring uses strict normalized character match rather than execution. Greedy decoding with a maximum of 1,024 tokens. The language mix is 403 JavaScript, 105 TypeScript, 104 C++, and 90 Python."><p>Overall accuracy includes no edit controls. BF16 exactly solves 143 of 498 edits, or 28.7%, and leaves 183 of 204 controls unchanged, or 89.7%. A model that never edits scores 29.1% overall.</p></Benchmark>
        <Note><strong>Quantization changes the result.</strong> On the same 600 hole FIM suite, v0.8-nes Q4_K_M scores 59.2% compared with 60.7% for BF16. The difference is 1.5 percentage points, with 15 wins and 24 losses. Its 46.6% NES overall score is not evidence of a general improvement over BF16. Exports used llama.cpp b12606.</Note>
      </> : <HadronEvaluation />}
    </Section>

    <Section id="adaptation" className="adaptation-section" title="What adaptation changed." intro="The contribution is the data, training objective, and evaluation applied to an existing open weight foundation.">
      <div className="adaptation-ledger">
        {quark ? <><div><h3>FIM lineage</h3><p>The 12B line starts from JetBrains Mellum2 Base. Supervised FIM adaptation continues through v0.6 and v0.7.</p></div><div><h3>Next edit mixture</h3><p>Version 0.8-nes adds 35,330 next edit examples and 11,776 replayed FIM examples.</p></div><div><h3>Current evidence</h3><p>Earlier 1.5B experiments used execution verified GRPO. The current 12B release is not claimed as the result of a newly completed RL run.</p></div></> : <><div><h3>Audited traces</h3><p>SFT2 trains on 803 traces. 521 are native solved examples and 282 are verified teacher solutions.</p></div><div><h3>Pilot correction</h3><p>A lower learning rate and one epoch address the reasoning collapse observed in the rejected SFT1 pilot. SFT2 restores held out performance near the base.</p></div><div><h3>Reinforcement learning</h3><p>The next experiment applies Dr.GRPO to 612 sometimes solved tasks. RL1 is an early adapter checkpoint without a benchmark. Published SFT2 scores come from supervised adaptation.</p></div></>}
      </div>
      <TextLink href="/research#curriculum">Inspect the training curriculum</TextLink>
    </Section>

    <Section id="availability" className="availability-section" title="Checkpoints and intended uses." intro="Read the model card for the artifact license and configuration. Checkpoint identity matters when reproducing a result.">
      <Variants quark={quark} />
      <p className="fine-print">{quark ? "The 12B full fine tune and 1.5B suffix first branch remain research experiments. Neither establishes a new validated release recommendation." : "The SFT1 pilot was rejected after reasoning collapse. Earlier 4B smoke weights are integration artifacts, not the evaluated SFT2 model."}</p>
    </Section>

    <Section id="usage" className="usage-section" title="Serve the model with the expected input format." intro={quark ? "Use a completion endpoint and preserve the token order shown below." : "Serve the merged checkpoint with a compatible runtime and its supplied chat template."}>
      {quark ? <>
        <Code title="Local llama.cpp server. Install llama-server first.">{"llama-server -hf neutronai-code/Quark-12B-A2.5B-v0.8-nes-GGUF:Q4_K_M \\\n  -c 8192 --host 127.0.0.1 --port 8080"}</Code>
        <Code title="FIM completion request">{`curl http://127.0.0.1:8080/v1/completions \\\n  -H 'Content-Type: application/json' \\\n  -d '{
    "prompt": "<fim_suffix>\\n<fim_prefix>def is_even(n):\\n    return <fim_middle>",
    "temperature": 0.0,
    "max_tokens": 256,
    "stop": ["<|endoftext|>", "<filename>", "<fim_prefix>", "<fim_suffix>"],
    "skip_special_tokens": false
  }'`}</Code>
        <p>Use <code>/v1/completions</code> or <code>/completion</code>. Avoid llama.cpp's <code>/infill</code> endpoint because it constructs prefix first prompts. Next edits use a separate edit history and marked region format documented in the <a href="/docs#quark">prompt reference</a>.</p>
      </> : <>
        <Code title="GPU serving with vLLM. A compatible Mellum2.1 installation is required.">{"vllm serve neutronai-code/Hadron-Mellum2.1-12B-A2.5B-sft2 \\\n  --revision 08fc6fb --max-model-len 32768 --host 127.0.0.1"}</Code>
        <Code title="Chat synthesis request">{`curl http://127.0.0.1:8000/v1/chat/completions \\\n  -H 'Content-Type: application/json' \\\n  -d '{
    "model": "neutronai-code/Hadron-Mellum2.1-12B-A2.5B-sft2",
    "messages": [
      {"role": "system", "content": "Reason step by step, then return runnable code."},
      {"role": "user", "content": "Write a Python function that merges overlapping intervals."}
    ],
    "temperature": 0.6,
    "max_tokens": 4096
  }'`}</Code>
        <p>BF16 weights require roughly 24 GB before runtime overhead and KV cache. Use a compatible GPU environment. Test generated code in an appropriate isolated environment.</p>
      </>}
      <div className="actions"><TextLink href={"/docs#" + p.id}>Prompt and runtime reference</TextLink><TextLink href="/ide">Use models in Foundry</TextLink></div>
    </Section>
    <a className="next" href={quark ? "/models/hadron" : "/models/quark"}><span>Next model family</span><strong>{quark ? "Hadron" : "Quark"}</strong><Arrow /></a>
  </article>;
}
