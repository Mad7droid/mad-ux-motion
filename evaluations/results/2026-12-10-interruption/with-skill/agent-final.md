Fixed project details so rapid toggles settle in the latest requested state. CSS reverses the fade in progress, and reduced motion makes the change immediate. Closing with Escape or the toggle returns focus to the toggle if focus was inside the panel. The panel leaves keyboard navigation as soon as closing begins.

Preserved the existing tokens, element IDs, and buildless setup. Added no dependencies.

Verified JavaScript syntax and ran a simulated DOM check covering 101 rapid toggles, the final state after the old timer would have fired, Escape handling, focus restoration, and synchronized accessibility attributes. Safari WebDriver did not start, so visual smoothness, native keyboard navigation, and reduced-motion rendering remain unverified in a browser.
