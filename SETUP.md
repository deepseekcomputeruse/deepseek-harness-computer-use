# Setup

**Public installation is not available yet.** This page describes the planned
release flow; it is not a claim that the store listing or downloadable companion
already exists.

1. Install a compatible Windows version of DeepSeek Harness.
2. Install this project's Computer Use (Local) desktop plugin using the project's
   verified release instructions, once a release is published.
3. In the plugin settings, select **Set up Chrome**. This prepares the per-user
   native connector and opens this extension's Chrome Web Store listing.
4. Approve installation in Chrome. With Harness running, the prepared connector
   pairs the browser profile automatically.
5. Verify the connection, choose full-computer or per-app control in the desktop
   plugin, and test on a page containing no private information.

The intended task flow uses visible desktop input. The browser companion supplies
observations; it does not silently perform page clicks or type through DOM scripts.
Passwords and sensitive interactions may require manual handoff. Physical Escape
is the emergency stop in the desktop plugin. Administrator-only interfaces and
browser-protected pages may remain unavailable.

For local development, installation is performed with Chrome's Load unpacked flow.
That development process is different from the planned store installation.
