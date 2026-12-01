import React from "react";
import { PageIntro, Section, Metrics, Note, TextLink } from "./Editorial";
import { VerificationFigure, CurriculumFigure, LearningLoop } from "./ResearchFigures";

export default function ResearchPage({ p }) {
  return <article className="wrap inner research-page">
    <PageIntro p={p}><div className="actions"><TextLink href="#execution">Read the execution protocol</TextLink><TextLink href="/docs#training">Technical reference</TextLink></div></PageIntro>
    <Metrics items={[["265", "Repositories in the FIM training corpus"], ["803", "Audited Hadron SFT2 traces"], ["5", "Verifier language environments"]]} />

    <Section id="execution" className="execution-section" title="Training with executable rewards." intro="Reinforcement learning with verifiable rewards uses the result of compilation and test execution instead of a subjective preference score.">
      <p>A candidate receives credit for passed assertions. Syntax errors, compilation failures, and timeouts do not count as solutions. Tasks with a performance budget can award less than full execution reward to an inefficient but passing algorithm.</p>
      <LearningLoop />
      <div className="research-columns"><article><h3>Group relative updates</h3><p>GRPO compares several sampled answers to the same task without a separate learned value network. Mixed passing and failing groups provide a useful contrast. Hadron RL bring up uses the Dr.GRPO variant.</p></article><article><h3>A common verifier interface</h3><p>Python, JavaScript, TypeScript, C++23, and SQLite tasks share verification infrastructure. Temporary workspaces, timeouts, and memoized results support repeated training and evaluation. MCP tools expose verification, repository maps, and source localization to agents.</p></article></div>
      <Note><strong>The tests define the observed reward, not complete correctness.</strong> Execution can miss untested behavior or accept a shortcut. Harness checks reduce reward hacking, but they do not prove arbitrary programs correct. The training verifier is single-tenant local tooling, not a secure multi-tenant cloud sandbox.</Note>
    </Section>

    <Section id="datasets" className="dataset-section" title="A dataset example must have a working test oracle." intro="Repository mining, execution, and provenance checks are part of model development. They determine which examples enter training.">
      <VerificationFigure />
      <div className="dataset-accounts"><article><h3>Fill in the middle</h3><p>We pin permissively licensed repositories and run the baseline tests. Candidate regions come from AST blocks, spans, and midline positions. Removing the region must break the suite. Restoring the original must make it pass again.</p><dl><div><dt>Expanded corpus</dt><dd>119,294 examples</dd></div><div><dt>Sources</dt><dd>265 repositories</dd></div><div><dt>Related file signatures</dt><dd>Half of the rows</dd></div></dl></article><article><h3>Next edit prediction</h3><p>Commit histories provide edit targets and controls where a region should remain unchanged. Version 0.8 combines next edit examples with replayed FIM data to retain completion behavior.</p><dl><div><dt>Next edit rows</dt><dd>35,330</dd></div><div><dt>No edit controls</dt><dd>9,418</dd></div><div><dt>Replayed FIM rows</dt><dd>11,776</dd></div></dl></article></div>
      <p>Repository selection includes MIT, Apache-2.0, BSD, ISC, and 0BSD licenses, with a creation cutoff of October 1, 2024. Evaluation repositories remain separate from training. Prompt and test overlap audits plus near duplicate removal reduce contamination risk. A creation cutoff or similarity audit cannot establish the complete training history of a base model.</p>
      <TextLink href="/models/quark#evaluation">Inspect FIM and next edit results</TextLink>
    </Section>

    <Section id="curriculum" className="curriculum-section" title="Selecting tasks by observed base model outcomes." intro="Four base model attempts divide the synthesis pool into tasks that are always solved, sometimes solved, and never solved.">
      <CurriculumFigure />
      <div className="curriculum-account"><p>The 3,107 task synthesis pool reserves 236 tasks for the independent held out benchmark. The remaining 2,871 tasks inform training. The active RL curriculum contains the 612 tasks with mixed outcomes across four attempts.</p><p>SFT2 combines 521 native solved traces with 282 verified teacher traces. Review excluded 22 contradictory or invalid hard tasks. The final 803 row mixture retained no contaminated rows or duplicates under the project's overlap audit.</p></div>
      <Note><strong>Training retention is a separate diagnostic.</strong> On the 282 hard targets included in training, SFT2 reaches 8.51% pass@1 and 21.28% pass@4. These tasks were previously unsolved by the base in four attempts. This result does not describe general coding performance. The independent held out synthesis result is 79.0% pass@1.</Note>
    </Section>

    <Section id="engineering" className="engineering-section" title="Systems constraints during adaptation." intro="Sparse models reduce active computation while introducing routing, checkpoint, and memory considerations.">
      <div className="engineering-records"><article><span>Routing</span><h3>Preserve expert selection</h3><p>Routers remain frozen during adaptation. The training losses have no auxiliary load balancing term, so updating routers risks routing collapse. LoRA targets attention and fused expert parameters.</p></article><article><span>Precision</span><h3>Retain small parameter updates</h3><p>Full fine tuning experiments use an 8 bit optimizer with stochastic BF16 rounding. This reduces optimizer memory while preserving updates that ordinary BF16 rounding could discard.</p></article><article><span>Inference</span><h3>Place stable context first</h3><p>Suffix first FIM puts the less frequently changing file suffix before the prefix. Compatible runtimes can retain KV cache blocks between keystrokes. Actual latency still depends on the runtime and hardware.</p></article></div>
    </Section>

    <Section id="findings" className="findings-section" title="Current findings and open limitations." intro="Rejected pilots and incomplete runs remain in the research record because they constrain what the current results establish.">
      <div className="finding-log">
        <article><span>Observed in supervised adaptation</span><h3>The first Hadron pilot lost reasoning length and task performance.</h3><p>SFT1 reduced median output from 2,191 to 464 tokens and held out pass@1 from 78.1% to 54.8%. SFT2 used a learning rate of 5 × 10⁻⁵ instead of 2 × 10⁻⁴, with one epoch instead of two. It reached 79.0% pass@1. The paired comparison did not establish a gain over the base, and the 26 task integration diagnostic regressed.</p></article>
        <article><span>Reinforcement learning in progress</span><h3>RL1 has a saved adapter, but no evaluation result.</h3><p>The early checkpoint stopped at a wall clock limit. Long context generation and repeated execution make single GPU RL expensive. Distributed training remains future engineering work. No improvement is claimed for this checkpoint.</p></article>
        <article><span>Execution safety boundary</span><h3>Local verification requires stronger isolation for hostile workloads.</h3><p>The research verifier uses subprocesses, temporary directories, and harness checks. Multi-tenant execution requires stronger OS or VM isolation. Foundry's optional Docker test checked completions are a separate containerized workflow, not a property of every model response.</p></article>
      </div>
      <div className="actions"><TextLink href="/models/hadron#evaluation">Explore Hadron evaluations</TextLink><TextLink href="/docs#training">Training reference</TextLink></div>
    </Section>
  </article>;
}
