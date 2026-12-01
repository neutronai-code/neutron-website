import React, { useState } from "react";
import { hf, modelIds } from "../content";
import { PageIntro, Section, TextLink, Code, Metrics, Note } from "./Editorial";
import Benchmark from "./Benchmark";
import { fim, fimMetrics, nes, nesMetrics, hadronMetrics, hadronHeldout, hadronIntegration } from "../benchmarks";

function HadronEvaluation() {
  const [suite, setSuite] = useState("heldout");
  const heldout = suite === "heldout";
  return <>
    <div className="segmented" role="group" aria-label="Hadron evaluation suite">
      <button aria-pressed={heldout} onClick={() => setSuite("heldout")}>Held-out synthesis · 236</button>
      <button aria-pressed={!heldout} onClick={() => setSuite("integration")}>Integration · 26</button>
    </div>
    <Benchmark id="hadron-eval" title={heldout ? "Held-out synthesis" : "Hand-made integration"} rows={heldout ? hadronHeldout : hadronIntegration} metrics={hadronMetrics.map(([key,label]) => [key,label,heldout ? 236 : 26])} methodology={`${heldout ? "236 independent held-out tasks; neither tasks nor tests appear in SFT or RL data." : "26 hand-crafted, multi-component tasks across 10 categories. A small integration diagnostic, not the primary generalization benchmark."} Four completions per task, temperature 0.6, 32k context; execution scored with Node 22.7+ and C++23 where applicable. pass@1 is estimated from the four samples; pass@4 reports tasks solved at least once.`}>
      <p>{heldout ? "SFT2 is close to the base. The difference is not a statistically established improvement. Paired sign test: 35 wins, 35 losses, 166 ties; p = 1.000. The base remains ahead on pass@4 (88.1% vs 87.7%)." : "SFT2 regresses against the base here: −6.8 percentage points pass@1 and −3.8 points pass@4. Results on 26 tasks should not be generalized to all repository engineering."}</p>
      <p>Evaluated revisions: SFT2 08fc6fb; Mellum2.1 Thinking base 92ddae9; SFT1 pilot c952d10; Qwen3.5-4B prior base 851bf6e.</p>
    </Benchmark>
  </>;
}
function Variants({ quark }) {
  const entries = quark ? [
    [modelIds.quark,"Recommended · BF16","12B total / 2.5B active. Mellum2-based; FIM and next-edit prediction. Approximately 24 GB of weights."],
    [modelIds.quark + "-GGUF","Local · Q4_K_M / Q8_0","8.07 GB / 12.93 GB files. Q4_K_M supports 16 GB system-RAM deployments; allow additional runtime and context memory."],
    ["Quark-1.5B-v0.5","Lightweight · completed","Dense 1.5B, Qwen2.5-Coder lineage. FIM model; latest completed 1.5B release. GGUF Q4_K_M: 986 MB."],
    ["Quark-12B-A2.5B-v0.7","Previous · FIM only","Stable fallback, with GGUF available. Not trained for next edits."],
  ] : [
    [modelIds.hadron,"Recommended research checkpoint · BF16","Mellum2.1-12B-A2.5B-Thinking lineage. Merged weights and adapter; approximately 24 GB. Evaluated revision 08fc6fb."],
    ["Hadron-Mellum2.1-12B-A2.5B-rl1","Experimental · adapter only","Early Dr.GRPO bring-up checkpoint. No benchmark yet; not a replacement for SFT2."],
  ];
  return <div className="variant-list">{entries.map(([id,status,text]) => <div key={id}><span className="eyebrow">{status}</span><h3><a href={hf(id)}>{id} ↗</a></h3><p>{text}</p></div>)}</div>;
}
export default function ModelPage({ p }) {
  const quark = p.id === "quark";
  return <article className="wrap inner model-page">
    <PageIntro p={p}><div className="actions"><a className="btn primary" href={hf(modelIds[p.id])}>Model repository ↗</a><TextLink href="#usage">Run {p.title}</TextLink></div></PageIntro>
    <Metrics items={quark ? [["12B / 2.5B","Total / active parameters"],["8 of 64","Routed experts per token"],["60.7%","Repository FIM · 600 holes"]] : [["12B / 2.5B","Total / active parameters"],["79.0%","Held-out synthesis · pass@1"],["236","Independent held-out tasks"]]} />
    <nav className="page-sections" aria-label="Model sections"><a href="#architecture">Architecture</a><a href="#evaluation">Evaluations</a><a href="#adaptation">Training</a><a href="#availability">Checkpoints</a><a href="#usage">Run locally</a></nav>
    <Section id="architecture" title={quark ? "Completion and next edits" : "Reasoning and patch generation"} intro={quark ? "Two editor tasks share one sparse model. Quark uses completion prompts, not conversational chat." : "Hadron uses explicit reasoning and structured output for synthesis and debugging."}>
      <div className="two-col copy-grid"><div><h3>{quark ? "Fill in the middle" : "A sparse reasoning backbone"}</h3><p>{quark ? "Quark sees the code before and after the cursor, plus compact signatures from related files. It generates just the missing middle. Suffix-first formatting lets compatible runtimes reuse stable prompt-cache blocks as you type." : "Hadron SFT2 adapts JetBrains Mellum2.1 Thinking with supervised fine-tuning. The 28-layer hybrid architecture combines sliding-window and full attention, routing each token to 8 of 64 experts."}</p></div><div><h3>{quark ? "Predict the next edit" : "From diagnosis to patch"}</h3><p>{quark ? "The v0.8-nes release adds region rewriting from recent edit history. It can predict a related change or leave a region untouched. In Foundry, model-driven NES is beta and enabled only when hardware calibration meets the required throughput." : "Hadron can emit code after a reasoning block or multi-file SEARCH/REPLACE patches. Our research agent applies candidate patches in a temporary shadow workspace, executes tests and can iterate on failures. Passing tests is evidence, not a correctness guarantee."}</p></div></div>
      <Note>{quark ? "Sparse activation reduces the theoretical active-parameter workload: 14.7B ÷ 2.5B ≈ 5.9× versus dense Qwen2.5-Coder-14B. This is not a measured 5.9× speedup, nor does it reduce the total weights to 2.5B. Prefill, memory bandwidth, hardware and cache state determine actual latency." : "The backbone supports up to 131,072 tokens architecturally. The reported synthesis evaluations use 32k context; this is not a claim that SFT2 was evaluated at 128k. Foundry’s managed local chat profile is a separate 8k runtime configuration."}</Note>
    </Section>
    <Section wide id="evaluation" title="Evaluations" intro="These suites measure specific tasks. Read each result alongside its protocol, baseline and limitations.">
      {quark ? <>
        <Benchmark id="repo-fim" title="Real-repository FIM · BF16 models" rows={fim} metrics={fimMetrics} methodology="600 holes from 10 held-out, permissively licensed repositories: 335 short and 265 long. Completions are spliced into source and the repository’s native tests are run. Approximately 4,000 characters of related AST signatures; greedy decoding, maximum 256 generated tokens."><p>60.7% versus 60.5% is a near tie, not evidence of superiority. JavaScript remains weaker: 41.7% versus the dense 14B baseline’s 47.5%. Holes share repositories; do not treat all 600 as independent projects.</p></Benchmark>
        <Benchmark id="next-edit" title="Next-edit prediction · real commit histories" rows={nes} metrics={nesMetrics} methodology="702 scenarios from 9 held-out repositories: 498 edit targets and 204 no-edit controls. Strict normalized character match, not execution scoring. Greedy decoding; maximum 1,024 tokens; stop at the region-end marker. Language mix: 403 JavaScript, 105 TypeScript, 104 C++, 90 Python."><p>Overall accuracy includes no-edit controls. BF16 exactly solves 143/498 edits (28.7%) and leaves 183/204 controls unchanged (89.7%). A model that never edits already scores 29.1% overall.</p></Benchmark>
        <Note><strong>Quantization has a cost.</strong> On the same 600-hole FIM suite, v0.8-nes Q4_K_M scores 59.2% versus BF16’s 60.7% (−1.5 pp; 15 wins / 24 losses). Its 46.6% NES overall score is not a general improvement over BF16. Exports used llama.cpp b12606.</Note>
      </> : <HadronEvaluation />}
    </Section>
    <Section id="adaptation" title="Training lineage" intro="We specialize existing open weights through task data and supervised adaptation. Reinforcement learning remains an active research direction.">
      {quark ? <><p>The current 12B line starts from JetBrains Mellum2 Base. FIM supervised adaptation leads through v0.6 and v0.7; v0.8-nes adds 35,330 next-edit examples and 11,776 replayed FIM examples. Earlier 1.5B experiments explored execution-verified GRPO, but the current 12B release should not be described as the result of a completed new RL run.</p><p>The 28-layer hybrid-attention backbone selects 8 of 64 experts per token. Its architectural context limit is 131,072 tokens; the FIM benchmark instead specifies a compact repository-context protocol and a 256-token generation cap. Architectural capacity is not an evaluated editor prompt budget.</p></> : <><p>SFT2 trains on 803 audited traces: 521 native solved examples and 282 verified teacher solutions. A lower learning rate and a single epoch avoid the severe reasoning collapse of the SFT1 pilot. SFT2 restores held-out performance near the base; it does not establish broad superiority.</p><p>The next stage investigates Dr.GRPO on 612 sometimes-solved tasks. RL1 is an early adapter checkpoint, without a benchmark result. SFT2’s published scores come from supervised adaptation. They do not demonstrate an improvement from RL.</p></>}
      <TextLink href="/research#curriculum">Follow the training curriculum</TextLink>
    </Section>
    <Section id="availability" title="Available checkpoints" intro="Model cards contain the license and configuration for each artifact. Experimental checkpoints are listed separately from recommended releases."><Variants quark={quark} />
      <p className="fine-print">{quark ? "The 12B full fine-tune and 1.5B suffix-first branch remain research experiments, without a new validated release recommendation." : "The SFT1 pilot was rejected after a reasoning collapse. Earlier 4B smoke weights are integration artifacts, not the evaluated SFT2 model."}</p>
    </Section>
    <Section id="usage" title={quark ? "Run Quark" : "Run Hadron"} intro={quark ? "Use a completion endpoint with the right token order. Quark does not use conversational chat prompting." : "Serve the merged checkpoint with a compatible runtime and use its supplied chat template."}>
      {quark ? <>
        <Code title="Local / llama.cpp · install llama-server first">{"llama-server -hf neutronai-code/Quark-12B-A2.5B-v0.8-nes-GGUF:Q4_K_M \\\n  -c 8192 --host 127.0.0.1 --port 8080"}</Code>
        <Code title="FIM / completion request">{`curl http://127.0.0.1:8080/v1/completions \\\n  -H 'Content-Type: application/json' \\\n  -d '{
    "prompt": "<fim_suffix>\\n<fim_prefix>def is_even(n):\\n    return <fim_middle>",
    "temperature": 0.0,
    "max_tokens": 256,
    "stop": ["<|endoftext|>", "<filename>", "<fim_prefix>", "<fim_suffix>"],
    "skip_special_tokens": false
  }'`}</Code>
        <p>Use <code>/v1/completions</code> or <code>/completion</code>, not llama.cpp’s <code>/infill</code>: the latter constructs prefix-first prompts. NES uses a different edit-history / marked-region format; see the <a href="/docs#quark">prompt reference</a>.</p>
      </> : <>
        <Code title="GPU serving / vLLM · compatible Mellum2.1 installation required">{"vllm serve neutronai-code/Hadron-Mellum2.1-12B-A2.5B-sft2 \\\n  --revision 08fc6fb --max-model-len 32768 --host 127.0.0.1"}</Code>
        <Code title="Chat / synthesis request">{`curl http://127.0.0.1:8000/v1/chat/completions \\\n  -H 'Content-Type: application/json' \\\n  -d '{
    "model": "neutronai-code/Hadron-Mellum2.1-12B-A2.5B-sft2",
    "messages": [
      {"role": "system", "content": "Reason step by step, then return runnable code."},
      {"role": "user", "content": "Write a Python function that merges overlapping intervals."}
    ],
    "temperature": 0.6,
    "max_tokens": 4096
  }'`}</Code>
        <p>BF16 weights require roughly 24 GB before runtime overhead and KV cache. Use a compatible GPU environment; this is not a laptop-memory recommendation. Test generated code in an appropriate isolated environment.</p>
      </>}
      <div className="actions"><TextLink href={"/docs#" + p.id}>Prompt & runtime reference</TextLink><TextLink href="/ide">Explore Foundry IDE</TextLink></div>
    </Section>
    <a className="next" href={quark ? "/models/hadron" : "/models/quark"}><span className="mono">Other model family</span>{quark ? "Hadron" : "Quark"} →</a>
  </article>;
}
