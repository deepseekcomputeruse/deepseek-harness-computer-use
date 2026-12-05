# macOS support: experimental development build

The published v0.1.0 preview remains Windows-only. The `macos-support` branch
adds a macOS 14+ backend and shared Chrome/Edge companion. Do not advertise
verified Mac support or submit the Mac compatibility claim to the browser
stores until the hardware acceptance table below is completed.

## What is implemented

The Swift helper uses macOS Accessibility for observations, ScreenCaptureKit for
window images, and actual CoreGraphics mouse/keyboard events for input. It draws
a square inward-fading blue border and a top status banner on the active desktop.
Browser DOM actions remain observation/target planning only; there is no hidden
click/fill/navigation fallback. App-specific controls, full mode, sensitive-action
approval and manual password handoff remain shared with Windows.

The global event listener distinguishes physical Escape from owned/synthetic
events using source metadata. That classification **must be confirmed on actual
Mac hardware**. Missing permissions or a missing/disabled listener block input.
The helper releases its owned keys/buttons on cancellation, failure and EOF;
Escape exits with code 130 and the shared bridge blocks further input in that turn.
An expired indicator lease also blocks input.

## Developer installation

Requirements: macOS 14 or newer, Intel or Apple silicon, supported DeepSeek Harness
and Node versions from package.json, and Apple Command Line Tools (`xcode-select
--install`, run by the owner). The helper builds locally with an ad-hoc signature.
Grant Accessibility, Screen & System Audio Recording (screen only is used), and
Input Monitoring to **DeepSeek Computer Use** in System Settings > Privacy &
Security. Depending on how Harness launches its companion, macOS may attribute
permissions to the host; diagnose the displayed identity rather than promising
a specific permission row. Restart after granting permissions. Never disable
Gatekeeper, SIP or TCC, and never grant permissions through automation.

Use this development branch rather than the published Windows v0.1.0 archive:

```sh
git clone --branch macos-support https://github.com/deepseekcomputeruse/deepseek-harness-computer-use.git
cd deepseek-harness-computer-use
npm run build:settings
npm test
npm run test:mac
dsh plugin --profile desktop add "$PWD"
node scripts/activate.mjs
```

Restart Harness, then use the Set up Chrome (local install) / Set up Edge
(local install) buttons. Native
messaging manifests are written only into the current user's browser support
directories. Browser extension installation still needs browser approval.

Development builds are source-hashed. A rebuild may require renewed permission
approval. Before a consumer Mac release, provide a Developer ID signed/notarized
helper with a stable update identity and verify fresh-install and update behavior.
This is not yet a zero-configuration consumer Mac installer.

Audio recording, cropped/multiple/transient-window screenshots, modifier clicks
and modifier drags, accessibility secondary actions, and showing windows without
activation are not implemented on Mac. Unsupported operations return an
explicit error; the helper does not pretend they succeeded. Ordinary clicks,
typing, keys, scrolls and left-button drags have native implementations awaiting
real desktop acceptance. Browser profiles must already be selected/paired; CLI
arguments to app launches are refused in the Mac preview.

## Testing without owning a Mac

1. Run `npm test` on Windows for shared targeting, app controls, browser setup,
   cancellation and sensitive-action checks.
2. GitHub Actions builds and tests on Intel and Apple silicon macOS runners.
   `npm run test:mac` compiles the actual helper and native messaging host,
   checks pure safety rules, JSON transport, pairing and missing-permission
   refusal. CI never grants permissions or takes over a runner desktop.
3. Ask a Mac-owning tester to run the acceptance checks below, or use a borrowed
   Mac. A rented interactive Mac is another option; approve cost before renting.
   Remote keyboard events may be synthesized, so remote Escape alone does not
   prove a locally pressed physical key works.

CI compilation is not proof of a working GUI, visual parity or physical Escape.
A Windows PC cannot complete these Mac-specific acceptance checks.

| Check on a real Mac | Required result | Status |
| --- | --- | --- |
| Fresh install without permissions | Clear permission error; no input | Pending |
| Chrome and Edge, selected paired profile | Browser comes forward; address click, URL typing and search visible | Pending |
| Newegg 2TB NVMe PCIe 3.0 search | Real search results visible; verify product specs; no purchase | Pending |
| Blue border/top banner | Square corners, inward gradient, no corner gaps; does not intercept clicks | Pending |
| Local physical Escape during move/type/hold/drag | Immediate stop, held input released, no later input in same turn | Pending |
| Plugin-issued Escape for a web popup | Popup closes; does not count as physical stop | Pending |
| Physical mouse/keyboard interruption | Current sequence stops safely | Pending |
| Chrome on / Edge off | All Edge desktop and connection actions blocked | Pending |
| Full mode, ordinary app/folder | Accessible; password and sensitive-action handoffs remain | Pending |
| Revoked permissions / disabled listener / locked session | Fails closed before input | Pending |
| Window moved/covered, stale DOM target, Retina, second screen | Correct targeting or refusal; no wrong-window input | Pending |
| Intel + Apple silicon, macOS 14 + current macOS | Record model/OS/build and acceptance results | Pending |
| Signed/notarized fresh install + update | Stable identity, correct prompts, no security bypass | Pending |
