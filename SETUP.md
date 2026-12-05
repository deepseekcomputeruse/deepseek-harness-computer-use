# Setup

The project is free and open source. The first **v0.1.0 preview release** provides
the Windows desktop plugin, browser companion ZIP and complete source code:
[Download the preview](https://github.com/deepseekcomputeruse/deepseek-harness-computer-use/releases/tag/v0.1.0).
Chrome Web Store approval is still pending. Independent AI providers configured
in Harness may charge for model usage.

1. Install a compatible Windows version of DeepSeek Harness.
2. Download `dsh-computer-use-local-0.1.0.tgz` from the preview release. Follow the
   repository README to install it with Harness's `dsh plugin --profile desktop add`
   command and select the local provider. Restart Harness afterwards.
3. While store review is pending, choose **Set up Chrome (local install)** in the
   plugin settings. This prepares the per-user native connector and a local
   extension folder. Use Chrome's **Load unpacked** control to select that folder.
4. The prepared profile connects automatically after loading, with Harness running.
   Once approved store IDs are included in a companion update, **Set up Chrome**
   will open the store listing instead. Chrome approval will still be required.
5. Verify the connection, choose full-computer or per-app control in the desktop
   plugin, and test on a page containing no private information.

The intended task flow uses visible desktop input. The browser companion supplies
observations; it does not silently perform page clicks or type through DOM scripts.
Passwords and sensitive interactions may require manual handoff. Physical Escape
is the emergency stop in the desktop plugin. Administrator-only interfaces and
browser-protected pages may remain unavailable.

For local development, installation is performed with Chrome's Load unpacked flow.
That development process is different from the planned store installation.
