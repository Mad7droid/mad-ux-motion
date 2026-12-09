# Interruption pilot · 10 December 2026

Both first outputs passed the six existing interruption checks: two behaviors in
Chromium, Firefox, and WebKit. This pair showed no difference in the scored
correctness criteria. It does not establish that the skill improves agent results.

| Condition | Browser checks | Agent elapsed | Agent-reported input / cached input / output tokens |
| --- | --- | --- | --- |
| Without skill | 6 passed, 0 failed | 170.22s | 518493 / 495232 / 3454 |
| With skill | 6 passed, 0 failed | 49.65s | 152329 / 138496 / 1766 |

Elapsed time includes the agents' different verification attempts. The baseline
attempted a Swift/WebKit harness; the treatment attempted Safari WebDriver. Both
reported browser verification limits honestly. These different attempts, caching,
fixed run order, one repetition, and unpinned model routing prevent a speed or cost
claim. Token counts are CLI usage counters, not a billing estimate.

## Setup and limits

- Task: the kit's interruption prompt, with the same original HTML/CSS/JavaScript
  hashes and source commit in both manifests. Each agent received the exact TASK.md.
- Harness: codex-cli 0.172.0, fresh ephemeral execution for each condition, 240-second
  wall-time ceiling, workspace-write sandbox, and no agent delegation.
- Model: CLI default. Its exact identifier was not exposed or pinned in this pilot;
  exclude this pair from a strict comparison requiring a verified fixed model.
- Both executions ignored user configuration and execpolicy rules, disabled automatic
  skill instructions and bundled skills, explicitly disabled the installed
  `ux-motion` skill, and set the project-document byte limit to zero. The treatment
  read the copied skill explicitly through TASK.md. These are process-specific
  settings; global account configuration was not changed.
- A preflight prompt audit with the same skill/document overrides showed no injected
  motion instructions or actual skill catalog. The baseline transcript did not read
  a skill. The treatment transcript read the frozen skill snapshot.
- Task directories were outside the checkout. Common developer instructions
  prohibited reading siblings, repository/scorer files, and global skills. This is
  procedural read isolation: workspace-write does not prove filesystem-wide read
  confinement. This pilot is exploratory, not a certified isolated benchmark.
- No generated source was repaired before scoring. The manifest, task prompt,
  results template, and treatment skill snapshot were checked for preservation.
- All browser scoring happened after the agents stopped, using the unchanged
  scorer. Scoring validates state/focus behavior, not perceived smoothness,
  screen-reader behavior, or physical-device touch interaction.

The process-specific settings are described in the
[official configuration reference](https://developers.openai.com/codex/config-reference/).
The installed CLI help was also checked for the exec flags used in this pilot.

## Observations

Both implementations removed JavaScript exit timers, updated hidden/inert/ARIA
state immediately, returned focus before closing, and used CSS discrete display
transitions with a reduced-motion override. Both preserved project token values,
element IDs, and the buildless setup without runtime dependencies.

The treatment used the existing feedback token for a shorter exit and avoided
adding a button press effect. The baseline added a token-based button press effect
and used the same surface timing in both directions. These are code observations,
not evidence of a generally better result.

The independent scorer verified latest-open state after the starter's old cleanup
window, focusability after reopening, and immediate focus return and inert/ARIA
state when closing from inside. Other lifecycle paths and visual reversal quality
were not independently scored in this pilot.

## Evidence

- [Run metadata and hashes](run-metadata.json)
- Without skill: [task](without-skill/TASK.md), [manifest](without-skill/manifest.json),
  [HTML](without-skill/index.html), [CSS](without-skill/styles.css),
  [JavaScript](without-skill/app.js), [agent report](without-skill/agent-final.md),
  [browser checks](without-skill/checks.json)
- With skill: [task](with-skill/TASK.md), [manifest](with-skill/manifest.json),
  [HTML](with-skill/index.html), [CSS](with-skill/styles.css),
  [JavaScript](with-skill/app.js), [agent report](with-skill/agent-final.md),
  [browser checks](with-skill/checks.json)

Unedited JSONL transcripts, full scorer reports, and agent-generated verification
files are retained in the local workspace's `.context/agent-trials/`. Raw transcript
hashes are recorded in the metadata; raw transcripts are not published with this
report. The source snapshots above are the agents' unmodified scored outputs.

## Next experiment

Pin and record a supported model explicitly, strengthen read isolation, vary the
condition order, and repeat across all four tasks. The current interruption check
was solved in both conditions, so it cannot distinguish them in this pilot. Add
harder independently scored scenarios only in a versioned follow-up; preserve this
result and its original scorer rather than revising it after seeing the outcome.
