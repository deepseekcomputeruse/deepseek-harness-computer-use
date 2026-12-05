# Privacy information — pre-release draft

Publisher account: **deepseekcomputeruse**.

This is the pre-release data-handling description for **Deepseek Harness Computer
Use**. The final privacy policy, effective date and dedicated contact address
will be finalized before Chrome Web Store submission. This page is not yet the
final store privacy-policy URL.

## Information handled

During requested tasks, the extension can provide the local Windows companion
with tab titles and URLs, visible page text, links, control names and positions,
checkbox/selection state and ordinary form-field values. Depending on the page,
that content may contain personal information, communications, financial or
health information. The reader refuses pages with visible password inputs and
recognized authentication URLs; these checks do not guarantee detection of all
sensitive information. Passwords and other secrets should be entered manually.

The extension stores a profile label, local pairing credential and automatic
connection preference in Chrome's local extension storage. Session connection
identifiers and the latest connection error are stored in Chrome session storage.
Chrome Sync storage is not used.

## Use and transfer

Pairing uses Chrome native messaging. Task commands and results use an
authenticated HTTP loopback service on 127.0.0.1 on the same computer. The
extension contains no advertising or analytics service and does not directly
send page data to a publisher-operated cloud service.

Harness may retain observations in task histories and include them in requests
to the user's configured AI provider. Provider processing and retention depend
on that service and the user's settings. Local extension communication does not
mean that all task information stays on the computer.

Data is used to provide requested browser assistance. The extension does not use
Google API data for advertising, creditworthiness, data brokerage or unrelated
purposes. Its use of information received from Google APIs follows the Chrome
Web Store User Data Policy, including the Limited Use requirements.

## Retention and control

The extension does not intentionally maintain a persistent page-history database.
Disconnect removes its stored connection and disables automatic reconnection.
Removing the extension removes its Chrome-managed storage. Those actions do not
delete Harness conversation/tool histories, copies already sent to a model
provider, or the installed desktop companion and connector registration. Manage
those records and installations separately in Harness and with the provider.

## Questions

See [Support](SUPPORT.md). GitHub issues are public; do not include personal data
or secrets. A dedicated privacy contact remains a release prerequisite.
