# Browser and Office connections

These are local development integrations, not the private Codex extensions.
The same Manifest V3 extension works in Chrome and Edge. Excel and Word use
separate Office.js task-pane manifests. Each browser profile and open Office
document connects independently with a label you choose.

## Chrome and Edge installation

1. Restart DSH. Open Plugins → Installed plugins → Computer Use (Local).
2. Select **Connect integrations**, then **Copy pairing key**.
3. In the browser profile you want DeepSeek to use, open `chrome://extensions`
   or `edge://extensions`. Enable Developer mode and choose **Load unpacked**.
4. Select the `integrations/browser` folder inside your extracted plugin source.
5. Open the extension popup, select Chrome or Edge, enter a profile label such as
   **My Chrome profile**, paste the pairing key, and Connect this profile.
6. Refresh the DSH settings page. It should list that profile as connected.

The extension needs HTTP/HTTPS site access to observe and interact with pages.
It rejects browser-internal pages and does not automate password/auth pages.
Connections do not switch an existing tab into another profile. Install and pair
the extension separately in each profile you want to use. A closed browser has
no active connection; desktop launch can open it first.

Chrome's extension APIs are documented by [Google](https://developer.chrome.com/docs/extensions/reference/api/scripting),
and Edge supports Chromium extensions via its [extension platform](https://learn.microsoft.com/en-us/microsoft-edge/extensions/).

## Excel and Word installation

Use current Windows Office with the Edge WebView2 add-in runtime. Office must
permit developer add-ins. Word was not returned by the installed-app inventory
during development; install/enable Word before its live acceptance test.

Office task panes need a trusted HTTPS development endpoint. If you do not
already have Microsoft's Office development certificate, run this command and
review its certificate-trust prompt:

```powershell
npx --yes --package office-addin-dev-certs@3.0.1 office-addin-dev-certs install
```

Then, from the plugin directory:

```powershell
npm run prepare:office
```

This second command only copies the localhost certificate and key into the DSH
desktop profile. It does not change certificate trust. Restart DSH, open the
plugin settings, and select Connect integrations. It should show **Office HTTPS
is ready**. The task pane is served at `https://localhost:17342/taskpane.html`.
Do not bypass a certificate error; correct the development certificate instead.

Sideload `excel-manifest.xml` into Excel or `word-manifest.xml` into Word from
this directory, using Microsoft's supported
[Windows sideload procedure](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/create-a-network-shared-folder-catalog-for-task-pane-and-content-add-ins).
For Office on the web, use its
[Upload My Add-in procedure](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-office-add-ins-for-testing).
The manifests request ReadWriteDocument. Open the task pane, enter a document
label and the DSH pairing key, and Connect document. Keep the pane open.

The fixed Excel operations list sheets, read values/text/formulas, and write
bounded ranges of values (up to 10,000 cells). Formula execution and formatting
are not implemented. Formula-like input is written as literal text. Word reads
body text and inserts plain text at the start or end. Rich formatting, comments,
tracked changes, tables, and arbitrary Office.js execution are not implemented.
These APIs use Microsoft's [Excel range](https://learn.microsoft.com/en-us/office/dev/add-ins/excel/excel-add-ins-ranges-set-get-values)
and [Word body](https://learn.microsoft.com/en-us/javascript/api/word/word.body?view=word-js-1.1) APIs.

## Manual acceptance checks

With the My Chrome profile connection active, ask DSH:

> Use computer_use_connections to list connections. Select the Chrome connection
> labelled My Chrome profile. Open https://www.yahoo.com in that connection,
> then observe the page and report its title and URL. Stop if that profile is
> not connected. Do not switch to another browser profile.

For a connected scratch Excel workbook with a sheet named Sheet1:

> List the connected Office documents. In the workbook labelled Scratch Excel,
> write [["DeepSeek test",42]] to Sheet1!A1:B1, then read it back and verify.
> Use the Office connection, not desktop typing.

For a connected scratch Word document:

> In the Word connection labelled Scratch Word, insert "DeepSeek Office test"
> at End, then read the document and verify that text is present.

To test full-computer consent, turn **Allow Full Use Of Computer** on yourself,
then ask DSH to launch Chrome and navigate to Yahoo using desktop controls.
Routine app and launch asks should disappear. In Control Per App, an enabled app
switch authorizes that app and a disabled switch blocks it. Saved legacy grants
do not override those switches.

## Browser targeting and performance (v0.2.0)

### Foreground input update (v0.3.0)

Development acceptance tools are hidden from normal tasks, including profiles
that still have the old developerPreview setting enabled. Exposing the synthetic
fixture tools requires both developerPreview=true and auditFixtures=true. The
default install patch disables developer preview. A fixture pass proves local
control behavior only; it does not establish navigation to a requested real site.

The extension now supplies observation and retained target descriptors only.
Browser navigation and edits use the native desktop driver: foreground the selected
profile window, move the real system pointer, click controls, and type through
Windows keyboard input. Open creates a tab with Ctrl+T and clicks/types its address
bar. Select controls use the visible dropdown and keyboard. Scrolling uses the real
mouse wheel. The native blue border, Escape stop and focus checks remain active.

The paired tab must match exactly one native window of the correct browser.
Page coordinates are checked against the native accessibility viewport, including
zoom/DPI scaling. Ambiguous bindings or unverified focus stop without input;
background APIs are never used as a fallback. The browser must be open and paired;
launch a closed browser using desktop launch_app without a URL argument first.

The earlier v0.2 DOM clicks/fills, API navigation and synthetic page cursor described
below have been replaced by this foreground path. Previous speed measurements do
not establish the speed or visual acceptance of v0.3.

Chrome and Edge use the same unpacked Manifest V3 package. The popup selects its
browser automatically and shows pairing status/errors. Open/navigate and edits
return a fresh page observation by default (set observeAfter=false to opt out).
Loading or navigation failures return a notice; do not repeat an uncertain edit.

Observations return labels, semantic roles, checkbox state, select options and
page-scoped node IDs. Click/fill/select first resolve the retained descriptor for
approval, then validate that the node's identity/label/link has not changed.
Routine searches avoid per-edit questions; purchases, non-search form submissions,
credential/payment fields and other risky labels still require approval. Only
ordinary HTTP/HTTPS links are followed. Visible password fields and authentication
pages require manual use. Hidden login widgets do not disable ordinary shopping.
The native blue indicator remains active, and page actions show a moving blue pointer.

Long polling delivers commands immediately instead of waiting for a 500ms polling
interval. Polls finish within 18 seconds, below Chrome's documented service-worker
fetch-response timeout. Reconnection alarms recover a stopped worker. This is a
development integration, not an exact implementation of Codex's private extension.

## Stop, disconnect, and scope

Physical Escape is monitored by the native indicator during integration tools.
Pending commands stop when the turn stops, access is revoked, an app is disabled,
the integration disconnects, or DSH closes. An already delivered browser/Office
edit can finish before cancellation; edits are not transactional and cannot be
rolled back by Escape. Observe before retrying a timeout or cancellation.

The pairing token stays local: DSH serves on loopback only, validates request
origins, and requires the bearer key. It is not sent to websites or the model.
Disconnect using the extension popup or Office task pane. Close DSH to stop the
local service. Only a connection seen within 20 seconds is reported as live.

The two access modes apply to connected applications as well as desktop and
plugin filesystem tools. Full mode overrides per-app selections and saved app
refusals. Control Per App restores those choices. Password handoffs, redaction,
hard denials, and sensitive-action safeguards remain in both modes. Browser edits
are classified using the extension's resolved target; Office writes retain
explicit action approval. DSH's own tool approval policy and operating-system prompts
are independent; this plugin cannot eliminate them.

## Development verification

`npm test` includes real loopback HTTP pairing/command/cancellation tests and
Office.js contract tests with mock Office objects. The manifests pass Microsoft's
`office-addin-manifest@3.0.1` validator. These checks do not establish live
Chrome/Edge/Excel/Word acceptance or parity with Codex. Installation, live Office
runtime compatibility, and a physical-Escape test of these new paths are pending.
# Visible browser sequences (extension v0.4.0)

`computer_use_connections` now supports `browse` with `{url,value}` and `search`
with `{tabId,value}`. `browse` composes normal guarded open and search operations.
It physically clicks and types in the address bar, opens the site, identifies a
unique semantic search input, physically clicks/replaces text, verifies actual
focus and value through a read-only extension command, then sends native Enter.
Ambiguous search fields or search inputs inside larger edit forms stop.
Permissions, redaction, credential handoffs, sensitive approvals, foreground
checks, cancellation and Escape remain in force between stages. Incomplete
navigation returns the tab for observation; it does not repeat the sequence.

The worker waits for browser navigation events with a bounded timeout; search
discovery waits for DOM changes. There is no DOM input or arbitrary macro API.
Compact observations prioritize editable controls and include observed headings,
search values and relevant specification lines. `completion` reports query entry,
submission and navigation evidence, never automatic product-spec verification.
Reload the unpacked extension in each browser to activate the new worker.

# Published extension setup (v0.5.0)

For local testing before publication, use **Set up Chrome (local install)** or
**Set up Edge (local install)** below the store buttons. Each creates/updates a
browser-specific unpacked package in the DSH profile data folder, gives it a
stable public-key-derived extension ID, registers that exact ID with the pairing
connector, and shows a setup dialog before switching applications. The dialog
explicitly says prepared/not installed, provides Copy folder and Open browser
extensions buttons, numbered loading steps, errors and a Check connection action.
Connection success is tied to the prepared local extension ID, not an unrelated
older copy. Select Load unpacked and the
shown folder once; use Reload afterwards. The button includes a Copy local folder
action. Initial Developer Mode/loading and browser permission approval are manual.
Disable older manually loaded copies to avoid duplicate connections. Local IDs
are separate for Chrome and Edge and do not populate or alter published store IDs.

Plugin settings now have **Set up Chrome** and **Set up Edge** actions. The action
prepares a per-user Native Messaging connector, opens the correct browser's
official store listing, and waits for the browser's normal installation approval.
The extension automatically obtains its local pairing credentials from the
connector on installation/startup. No key, label, Developer Mode, or folder picker
is required in the public flow. Native Messaging does not automate installation
approval or grant app-control permissions; all existing controls still apply.

**Release prerequisites:** publish separate Chrome Web Store and Microsoft Edge
Add-ons listings and put their actual 32-character extension IDs in
`integrations/browser/release.json`. Both fields intentionally ship as null until
publication. Settings show the missing-listing status and disable setup instead
of opening fake links. Unpacked development IDs may differ from published IDs.
The full store-install/automatic-connect path cannot be tested until those
listings exist. Manual development and Office pairing remain under advanced setup.

**Installer:** after deploying the plugin, run `npm run prepare:browser --
"C:\absolute\DSH\profile"` as the target user. This builds the small native host
with the Windows .NET Framework compiler, creates an exact-origin allowlist and
registers its manifest under HKCU NativeMessagingHosts for configured browsers.
The setup button performs the same preparation, so installer integration is
optional. No administrator rights, browser force-install policies or security
setting changes are used. Public distribution should ship a signed, prebuilt
connector and wire this command into the application installer. Multi-profile
DSH installations currently use the profile whose connector was prepared last.

The connector has only a `pair` operation; it accepts the configured browser
extension origin and matching kind, uses bounded native JSON framing, and reads
only the installer-selected token file. Keys never enter a URL, manifest or
settings status response. A user disconnect disables automatic reconnection until
they explicitly connect again. Existing manual connections remain compatible.
Reloading an existing development extension may require browser approval for the
new `nativeMessaging` permission. The installed extensions were not silently
upgraded or given new permissions during implementation.
