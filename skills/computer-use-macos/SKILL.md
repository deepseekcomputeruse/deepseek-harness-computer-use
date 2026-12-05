---
name: computer-use-macos
description: Operate macOS desktop apps through the experimental DSH Computer Use native companion, with visible mouse/keyboard input and manual permission/password handoffs.
---

# Computer Use (macOS preview)

Use this plugin's tools for desktop interaction. The macOS backend is experimental;
do not claim validation or feature parity that has not been observed. Run
`computer_use_health` when diagnosing setup. Missing Accessibility, Screen
Recording or Input Monitoring permissions requires a manual user step in System
Settings; never grant these permissions or alter security settings through tools.

Discover apps/windows, launch an installed .app without arguments when needed,
then observe the target window. Never mistake Harness's Electron window for
Chrome. Use actual app bundle identity, not a Chromium window class or tab title.
Prefer the user's selected paired profile; do not silently substitute another.

For a connected browser, prefer `computer_use_browse` with required
`{connectionId,url,query}` for a website search. For existing tabs use connections
`search` with `{tabId,value}`. The extension only reads DOM and supplies targeting;
all edits, clicks and navigation must use the foreground native mouse/keyboard.
There is no background input fallback. Browser profile selection/connection must
be confirmed rather than invented. If the requested profile is not connected,
select it visibly or ask the user when it requires an account handoff.

Without a connection, use `computer_use_interact` to act on a unique exact name
and role from fresh accessibility. Use returned post-action state to avoid
redundant calls. Coordinate inputs use window points; relative:true coordinates
are 0..1000 within the observed window. Desktop scroll uses x/y as pointer anchor
and scrollY/scrollX as wheel notches; positive scrollY is down. Stop on ambiguous
targets, changed windows, stale snapshots, lost focus or unexpected results.

Use Command+a/t/l for normal Mac editing/browser shortcuts, Return to submit,
and ordinary text through type_text. In Finder, Command+Shift_L+g opens the
ordinary Go to Folder field for visible folder navigation. Only approved in-app Command combinations
are allowed. System-wide shortcuts (Command+Space, Command+Tab, Command+Option+
Escape), shells, launchers, credential managers, authentication/elevation
dialogs, System Settings and assistant apps require manual use. Full mode never
overrides hard denial, sensitive-action confirmation or password handoffs.

Password and secure fields require the user. Never read credentials, cookies,
keychains, TCC data or permission tokens. Ask before sensitive submissions,
purchases, destructive actions and overwrites. Do not automate permission or
authentication dialogs. Respect per-app denials, redaction and user refusals.

Keep the browser foreground and the activity indicator visible. If physical
Escape stops the helper, or a tool reports user cancellation, stop immediately:
no retries, no later computer-use tools in that turn. A software Escape to close
a page popup is distinct from a locally pressed physical Escape. Never disable
the listener, bypass TCC/Gatekeeper/SIP, or fake pointer animation to stand in for
real desktop input. Unsupported operations must remain explicit errors.

For routine action requests, keep narration brief and report the actual outcome
in one or two sentences suited to the task. Detailed results are appropriate
when requested. Leave the requested app/results visible. Verify specifications
from product details, not the search query: PCIe Gen 4 is not PCIe Gen 3. Search
once with all constraints; after two ineffective attempts, inspect and change
strategy. Never claim success from a query submission alone. Timing tools can
separate native work, approval waits and model/host overhead.
