# Deepseek Harness Computer Use

**macOS development:** the `macos-support` branch adds an experimental macOS 14+
backend. See [Mac setup, limitations and hardware acceptance](docs/MACOS.md).
The published v0.1.0 download remains Windows-only. Mac compatibility is not yet
certified; native builds and hardware acceptance are tracked separately.

Free, open-source Windows computer-use plugin and Chrome/Edge browser companion
for DeepSeek Harness. MIT licensed, including the upstream notices in LICENSE
and NOTICE. Maintained by deepseekcomputeruse; based on STARDUSTLC666's
deepseek-computer-use. This is an independent project, not an official DeepSeek,
Google, Microsoft or OpenAI product and not Codex proprietary code.

## Download and install

The initial 0.1.0 release is a **preview**. Download the desktop `.tgz` asset from
https://github.com/deepseekcomputeruse/deepseek-harness-computer-use/releases .
The Chrome extension ZIP is a separate browser companion, not the desktop plugin.

Requirements: Windows 10/11, DeepSeek Harness >=0.2.2-rc.3, Node.js ^22.19.0 or
>=24.0.0, and Windows' .NET Framework C# compiler. The core native helper and
overlay compile locally on first use. No precompiled desktop executable is
included in the source download. The optional capture/audio helpers additionally
need the .NET SDK and their NuGet dependencies; the core uses its capture fallback
when those helpers cannot be built.

Using the `dsh` command installed with Harness (or its full path), run:

```powershell
dsh plugin --profile desktop add "C:\Downloads\dsh-computer-use-local-0.1.0.tgz"
```

Replace the example path with your actual download path. If another computer-use
provider is selected, activate this one from an extracted copy of this release:

```powershell
node scripts/activate.mjs
```

Activation saves the previous provider selection. Restart Harness after installing
or changing providers. To restore that saved selection, use
`node scripts/restore.mjs` from this plugin directory, then restart Harness.
These commands target the current Windows user's default desktop profile.

## Chrome and Edge

While store approval is pending, open Computer Use (Local) settings and choose
**Set up Chrome (local install)** or **Set up Edge (local install)**. Follow the
displayed folder instructions and use the browser's **Load unpacked** control.
The browser must approve installation; the extension cannot install silently.
Once loaded, the prepared per-user native connector pairs the profile automatically.
Keep Harness running. Select the right browser/profile connection for tasks.

The separate browser ZIP can also be extracted and loaded for development, but
automatic pairing requires the desktop connector to allow that exact extension
identity. Prefer the settings button's prepared local folder. Manual pairing is
available in the extension popup when needed. Store setup buttons remain disabled
until real store IDs are configured in `integrations/browser/release.json`.

## Visible control and permissions

The browser companion reads page information and validates targets. The Windows
companion sends visible desktop mouse and keyboard input with a blue activity
border. Full-computer mode overrides saved per-app choices; per-app mode allows
only enabled apps. Full mode does not grant administrator privileges or bypass
protected system interfaces. Physical Escape stops computer control. Passwords
and sensitive actions can require manual handoff or confirmation.

Review the privacy policy before using private pages:
https://deepseekcomputeruse.github.io/deepseek-harness-computer-use/privacy.html
Harness may send task observations to your configured AI provider. The project
software is free; independent AI providers may charge for model use.

## Source and development

Clone this repository or download the source ZIP from Releases. The source
includes the native C# helper/overlay, JavaScript driver and settings UI, browser
extension, Office task panes, build scripts and tests. Runtime credentials and
local user profiles are not distributed.

```powershell
npm install --ignore-scripts
npm run build:settings
npm test
npm run test:native
npm run build
```

Office task panes are experimental in this preview. They require separate
Microsoft Office sideloading and a trusted local development certificate; their
live acceptance coverage is incomplete. See `integrations/README.md`.

Support and bug reports:
https://github.com/deepseekcomputeruse/deepseek-harness-computer-use/issues
Do not include credentials or private page contents in public issues.
