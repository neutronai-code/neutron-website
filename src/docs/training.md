Our research connects dataset construction, supervised fine-tuning and reinforcement learning with verifiable rewards (RLVR). The shared training engine supports FIM-SFT, reasoning SFT, DPO, GRPO, FIM-GRPO and repository-test GRPO. Not every checkpoint has undergone every stage.

### Dataset construction

Repository FIM examples are mined from pinned, permissively licensed projects. The baseline must pass; removing the target must fail; restoring the original must pass again. This filters holes that are untested or flaky. The expanded FIM corpus contains 119,294 rows from 265 repositories.

Next-edit data uses commit-history changes plus no-edit controls. The v0.8 mixture contains 35,330 NES rows and 11,776 FIM replay rows. Evaluation repositories are held out from training.

Hadron's 3,107-task pool is split into 236 held-out tasks and 2,871 training tasks. Four base attempts identify 612 sometimes-solved tasks for RL. SFT2 combines 521 native traces and 282 verified teacher traces; 22 contradictory or invalid hard tasks were excluded. Automated overlap auditing retained 803 clean rows with no detected contamination or duplication. Audits reduce risk, not all possible forms of leakage.

### Learning from execution

The verifier supports Python, JavaScript, TypeScript, C++23 and SQLite. Rewards distinguish all-assertion passes, partial credit, syntax/compile errors and timeouts; some tasks additionally shape reward by algorithmic runtime budgets. Formatting rewards are distinct from execution success.

GRPO compares multiple sampled solutions for the same task. Dr.GRPO supplies relative policy updates without a separate learned critic. The Goldilocks curriculum prioritizes tasks with mixed success, where group comparisons can provide a learning signal. Hadron RL1 remains bring-up work without a validated benchmark gain.

### Inference and agent interfaces

The research runtime can route a request to a lightweight draft model, test its output, then escalate a failed request to a larger model. This is **request-level cascading**, not token-level speculative decoding.

Repository agents work in temporary shadow directories, localize failures, propose multi-file patches and rerun tests before optional application. A stdio JSON-RPC MCP interface provides verification, repository mapping, file localization, test-verified bug mining and contamination auditing.

### Safety boundary

The local research verifier uses subprocesses, temporary directories, timeouts and harness defenses. It is **not a secure multi-tenant execution service**. Running arbitrary untrusted code requires stronger container or VM isolation. Do not expose the verifier directly to untrusted network clients.

See the [research narrative and original diagrams](/research) for the data gates, curriculum, engineering trade-offs and experimental limitations.
