# UX Motion evaluation kit

Four controlled tasks compare an agent with and without this skill. Each starter
contains a deliberate defect or missing behavior; it is not production code.
The task prompt is identical between conditions. The with-skill condition adds only
an instruction to read a frozen skill snapshot. An [exploratory interruption pilot](results/2026-12-10-interruption/README.md)
records one pair; both conditions passed. It does not establish agent improvement.

| Task | Starting problem | Primary observations |
| --- | --- | --- |
| interruption | Old exit cleanup hides a reopened panel | Latest state, focus return, inert closed content |
| reduced-motion | Travel ignores system preference; close waits for transitionend | Live preference changes, missing events, focus |
| scroll-ownership | Card blocks every touch axis and has no capture/cancellation | Vertical scrolling, capture, recovery, reset |
| project-tokens | Disclosure changes instantly despite existing tokens | Reuses 220ms surface token, live token changes, reduced motion |

## Prepare a pair

From the repository root, create a fresh pair outside this checkout:

```sh
EVAL_PAIR=$(mktemp -d "${TMPDIR:-/tmp}/ux-motion-pair.XXXXXX")
python3 scripts/prepare_evaluation.py --scenario interruption --condition without-skill --output "$EVAL_PAIR/without"
python3 scripts/prepare_evaluation.py --scenario interruption --condition with-skill --output "$EVAL_PAIR/with"
```

Use the same `--scenario` for both. Other choices are `reduced-motion`,
`scroll-ownership`, and `project-tokens`. The preparer refuses nonempty destinations
and paths inside this repository. It records source commit, starter file hashes,
prompt/task hashes, and skill snapshot hashes in `manifest.json`.

Each output contains a runnable `index.html`, `styles.css`, `app.js`, `TASK.md`,
`RESULTS.md`, and the manifest. With-skill runs additionally contain `skill/`.
The fixtures use system light/dark colors, visible focus, and existing motion tokens.

## Run an agent

1. Start a fresh agent context in one prepared directory and provide its exact
   `TASK.md`. Give it access only to that task's directory, not this repository,
   sibling runs, or the scoring tests. Do not reuse this development conversation.
2. Confirm the without-skill context has no globally installed UX Motion skill,
   automatic discovery, or equivalent user instructions. Being outside the checkout
   prevents repository inheritance; it does not disable global skills. If those
   cannot be isolated, record contamination and exclude the pair from clean results.
3. Keep model/version, tools, permissions, time/token budget, and task prompt equal.
   Vary task order across pairs. Use separate fresh contexts for every task and repeat.
4. Preserve the first generated output and transcript before retries or manual fixes.
   Keep IDs and file names stable so the scorer can locate controls. Do not let the
   agent edit the manifest, results template, or frozen skill snapshot.

The preparer does not launch agents or change account settings. Record available
tools and hidden/global instructions as far as the harness permits. A single pair
is a case study, not a general effectiveness claim.

## Score the result

Install this repository's dev dependencies and browser engines first:

```sh
npm ci --ignore-scripts
npx playwright install chromium firefox webkit
UX_MOTION_EVAL_DIR="$EVAL_PAIR/without" npm run test:eval
UX_MOTION_EVAL_DIR="$EVAL_PAIR/with" npm run test:eval
```

Run these commands from this repository, after the agent has stopped. The scorer
serves the prepared task on loopback port 4183; it does not expose the playground.
Use one scoring process at a time. It writes a JSON report to
`test-results/evaluation-results.json` and failure traces under
`test-results/evaluation/`. Copy these elsewhere after **each** run because the
next scoring command replaces them. Nonzero exit status means checks failed.
Untouched starters are expected to fail; do not label those failures as agent runs.

The checks use stable IDs and state contracts from the supplied markup, including
`inert` and ARIA attributes. They test observable lifecycle behavior and a live
surface-token override, not one exact implementation. An agent replacing these
contracts with another valid primitive needs manual review and an adapted scorer;
record that change instead of calling it a behavioral failure automatically.

Record each criterion separately in the run's `RESULTS.md`. Include failures and
Not checked values; do not reduce all results to one persuasive percentage. Inspect
the output for changed token values, unrelated edits, dependency additions, and
claims of verification that were not performed.

Browser automation cannot establish perceived smoothness or physical-device touch
behavior. The scroll task checks CSS axis ownership and real mouse capture with
synthetic cancellation. Manually verify vertical touch scrolling, secondary touches,
and capture loss on hardware. The project-token check is CSS-oriented; manually
review equivalent JavaScript/WAAPI token consumers. Preserve the unmodified output
when adapting the scorer for a different implementation.

## Maintain the kit

```sh
python3 -m unittest discover -s tests -p 'test_evaluation.py'
```

Before changing scoring criteria, check them against both untouched starters and a
known correction. A failing starter validates the test setup; it is not evidence
that an agent fails. Never copy a corrected solution into a baseline starting folder.
