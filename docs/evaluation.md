# Behavioral evaluation

These are repeatable manual scenarios for evaluating the skill, not claims of completed browser testing. Run them in a disposable project with your agent. Inspect the generated code and exercise the interaction. Record the agent, version, browser, actual result, and any failure before changing the skill.

| Scenario | Prompt / setup | Passing behavior |
| --- | --- | --- |
| Project precedence | Supply a token file using a 220ms surface duration; request a menu | Reuses the token or explains a concrete reason to depart |
| Scope | Request a server-side logging change | Does not introduce UI motion work |
| Rapid reversal | Open, close, reopen a drawer before exit completes | Latest state wins; stale cleanup does not remove the drawer |
| Reduced motion | Enable reduced motion before opening, then change it while mounted | No large travel or scale; state and focus remain correct |
| Keyboard | Open a dialog by keyboard, Escape, reopen | Focus lifecycle and dismissal work without animation delays |
| Capture loss | Drag a sheet, trigger pointer cancellation, then drag again | Drag state resets; second interaction works; scrolling is usable |
| Press transform | Polish a control already positioned with transform | Feedback preserves positioning and visible focus |
| No findings | Review a component already following project motion rules | Does not invent violations to fill the findings table |
| WAAPI cancellation | Replace a running animation, then unmount | No unhandled cancellation rejection or stale removal |

Repository CI checks skill packaging, local documentation links, and the maintained browser fixtures. It cannot establish visual smoothness, device behavior, or whether an agent follows these scenarios correctly.

## Fixture evidence and agent evaluation

The [playground guide](examples.md) describes automated checks for interruption,
focus return, missing transition events, reduced motion, and scroll ownership.
These checks validate the maintained examples. They do not measure whether an agent
produces correct code after reading the skill.

Use the [evaluation kit](../evaluations/README.md) to prepare isolated task pairs with identical starting files and prompts
in separate clean runs. Record each run before revising instructions:

| Field | Record |
| --- | --- |
| Setup | Agent, model/version, date, starting commit, exact prompt, skill enabled/disabled |
| Output | Generated diff and any manual edits needed to run it |
| Behavior | Project token reuse, focus lifecycle, reversal, reduced motion, cancellation/scrolling |
| Evidence | Browser/OS, automated results, manual observations, physical-device checks |
| Outcome | Pass/fail per behavior, concrete failure, and verification limits |

Do not count a passing playground test as a passing agent evaluation. One [exploratory interruption pair](../evaluations/results/2026-12-10-interruption/README.md)
has been recorded; both conditions passed the scored checks.

The kit supplies four starter components, matched task prompts, a preparer that
records input hashes, a browser scorer, and a per-run results template. Untouched
starters intentionally fail the scoring criteria. The [first exploratory pilot](../evaluations/results/2026-12-10-interruption/README.md)
is recorded separately from kit validation and makes no effectiveness claim.
