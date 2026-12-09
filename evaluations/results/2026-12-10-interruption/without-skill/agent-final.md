Fixed the project-details toggle so rapid clicks can’t leave a reopened panel hidden. The button label, status, and accessibility state update immediately, and CSS handles the transition without a delayed close timer.

Escape closes the panel from inside. Whenever it closes with focus inside, focus returns to the toggle before the panel becomes inert. The CSS respects reduced-motion preferences and reuses the existing motion tokens. All element IDs and the buildless setup were preserved, with no new dependencies.

**Verified:** JavaScript syntax and 101 consecutive toggles in a Node harness, including state updates and focus restoration through Escape and the toggle.

**Limits:** The local WebKit harness timed out. Visual timing, native keyboard navigation, reduced-motion rendering, and screen-reader behavior remain unverified in a browser.
