import React from "react";
import { PageIntro, Section, Metrics, Note, TextLink } from "./Editorial";
import { VerificationFigure, CurriculumFigure, LearningLoop } from "./ResearchFigures";

export default function ResearchPage({ p }) {
  return <article className="wrap inner">
    <PageIntro p={p}><div className="actions"><TextLink href="#execution">Follow the learning signal</TextLink></div></PageIntro>
    <Metrics items={[["265","Repositories in the FIM training corpus"],["803","Audited Hadron SFT2 traces"],["5","Verifier languages"]]} />
    <Section no="01" id="execution" title="Execution is the feedback." intro="Plausible code and working code are different targets. Our training infrastructure makes that difference observable.">
      <p>Reinforcement learning with verifiable rewards (RLVR) replaces subjective preference scores with executable checks. A candidate can earn partial credit for passed assertions; syntax errors, compilation failures and timeouts do not count as solutions. Where a task includes a performance budget, passing with an inefficient algorithm receives less than full execution reward.</p>
      <LearningLoop />
      <div className="two-col copy-grid"><div><h3>Group-relative learning</h3><p>GRPO compares several sampled answers to the same task, without a separate learned value network. The Dr.GRPO variant is used in Hadron RL bring-up. Mixed pass/fail groups supply the contrast needed to improve the policy.</p></div><div><h3>A shared execution layer</h3><p>Python, JavaScript, TypeScript, C++23 and SQLite tasks share a verification interface. Temporary workspaces, timeouts and memoized results keep repeated training and evaluation practical. MCP tools expose verification, repository maps and localization to developer agents.</p></div></div>
      <Note><strong>A reward is only as good as its tests.</strong> Execution can miss untested behavior, reward shortcuts or reject valid alternatives. Anti-reward-hacking checks help protect the harness; they do not prove program correctness. The local training verifier is single-tenant tooling, not a secure multi-tenant cloud sandbox.</Note>
    </Section>
    <Section no="02" id="datasets" title="Build the task. Verify the test." intro="Dataset construction is experimental work—not a preprocessing footnote.">
      <VerificationFigure />
      <div className="two-col copy-grid"><div><h3>Repository-grounded FIM</h3><p>We pin permissively licensed repositories, check the baseline tests, then remove AST blocks, spans or mid-line regions. A retained hole must break the suite; restoring its original content must fix it. The expanded FIM corpus contains 119,294 examples from 265 repositories, with related-file signature context on half the rows.</p></div><div><h3>Learning when not to edit</h3><p>Next-edit data comes from commit histories. The v0.8 mixture combines 35,330 NES rows with 11,776 replayed FIM rows. Of the NES rows, 9,418 are no-edit controls: restraint is part of the target, not an accidental side effect.</p></div></div>
      <p>Repository selection uses MIT, Apache-2.0, BSD, ISC and 0BSD licensing, with a creation cutoff of October 1, 2024. Held-out repositories are kept separate from training. Prompt/test overlap audits and near-duplicate removal reduce contamination risk; a creation date or similarity audit alone cannot prove absence of all base-model exposure.</p>
      <TextLink href="/models/quark#evaluation">Inspect FIM and NES results</TextLink>
    </Section>
    <Section no="03" id="curriculum" title="Train where there is a signal." intro="The Goldilocks curriculum puts reinforcement learning at the edge of the model’s current ability.">
      <CurriculumFigure />
      <p>From a 3,107-task synthesis pool, 236 tasks form the independent held-out benchmark. On the remaining 2,871 tasks, four base-model attempts separate already-solved patterns from learnable contrasts and harder distillation targets. The 612 sometimes-solved tasks form the active RL curriculum.</p>
      <p>SFT2 combines 521 native solved traces with 282 verified teacher traces. Twenty-two contradictory or invalid hard tasks were reviewed and excluded. The final 803-row mixture retained no contaminated rows or duplicates under the project’s overlap audit.</p>
      <Note><strong>Learning a trace is not mastering a task.</strong> On the 282 hard targets included in training, SFT2 reaches 8.51% pass@1 and 21.28% pass@4. This is a training-retention diagnostic, not a general coding score. The held-out synthesis result is 79.0% pass@1.</Note>
    </Section>
    <Section no="04" id="engineering" title="Engineering the experiment." intro="Sparse models save active computation, but bring their own systems constraints.">
      <div className="decision-list"><div><span className="mono">01 / Routing</span><h3>Preserve expert selection</h3><p>Routers stay frozen during adaptation. Without an auxiliary load-balancing loss, updating them risks routing collapse. LoRA targets both attention and fused expert parameters.</p></div><div><span className="mono">02 / Precision</span><h3>Keep small updates alive</h3><p>Full fine-tuning experiments use an 8-bit optimizer with stochastic BF16 rounding to reduce optimizer memory while preserving updates that would otherwise round to zero.</p></div><div><span className="mono">03 / Inference</span><h3>Cache the stable context</h3><p>Suffix-first FIM puts the less-changing part of the file first. Compatible runtimes can retain KV-cache blocks across keystrokes. This is an inference design decision, not a guaranteed latency result.</p></div></div>
    </Section>
    <Section no="05" id="findings" title="Publish the regressions, too." intro="A viable research program needs a record of what failed and what remains unproven.">
      <div className="finding"><span className="status">Observed / SFT</span><h3>Aggressive fine-tuning collapsed reasoning.</h3><p>The first Hadron pilot reduced median output from 2,191 to 464 tokens and held-out pass@1 from 78.1% to 54.8%. A lower learning rate (5 × 10⁻⁵ rather than 2 × 10⁻⁴) and one epoch rather than two restored SFT2 to 79.0%. It did not establish a significant gain over the base; the 26-task integration diagnostic still regressed.</p></div>
      <div className="finding"><span className="status">In progress / RLVR</span><h3>The RL curriculum is ready. The result is not.</h3><p>Hadron RL1 is an early adapter checkpoint, stopped by a wall-clock limit. No benchmark is available. Long-context generation and repeated execution make single-GPU RL expensive; distributed training remains future engineering work.</p></div>
      <div className="finding"><span className="status">Boundary / Safety</span><h3>Local verification is not cloud isolation.</h3><p>The training verifier uses subprocesses, temporary directories and harness checks. Multi-tenant execution requires stronger OS or VM isolation. Foundry’s optional Docker test-checked completions are a separate containerized workflow, not a property of every model response.</p></div>
      <div className="actions"><TextLink href="/models/hadron#evaluation">Explore Hadron evaluations</TextLink><TextLink href="/docs#training">Training reference</TextLink></div>
    </Section>
  </article>;
}
