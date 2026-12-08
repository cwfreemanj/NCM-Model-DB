# Vox Atlas — Wix connection patch 1.0.1

This patch addresses a confirmed weakness in the original bridge: connection messages were sent only once and could be sent before the HTML component finished loading. Wix documents that page-to-component messages can be discarded before the component's load event. The original bridge also silently rejected messages from an unexpected sender or origin.

These defects can leave the widget in LOCAL STUDIO without a JavaScript exception. The screenshots establish that the connection acknowledgment is missing, but do not establish which defect or deployment condition caused it on the live page. This patch adds load-aware retries and diagnostics to distinguish those cases. It has not been verified against the owner's signed-in live Wix session.

## Install the normal patch

1. In the GitHub repository connected to Railway, replace `public/core/bridge.js` with the file at that same path in this ZIP. Let Railway deploy that commit.
2. In Wix, replace the Vox Assistant page's **Page Code** with `wix/page-code/vox-page.js` from this ZIP. Preserve unrelated page logic if you have added any. The selected HTML component remains `#voxHtml` and its URL remains the Railway root URL.
3. Publish Wix, then reload the published Vox Assistant page after Railway's deployment completes. In DevTools Console choose **top**, enable Info and Warning messages, and filter for `Vox`. Keep “Selected context only” off so iframe logs are visible too. Browser console control labels can vary.
4. Allow up to 30 seconds for automatic connection retries. Look for `[Vox widget] Wix connection ready.` and the WIX CONNECTED badge. Send a short test prompt only after this appears.

Expected messages can arrive in a different order:

```
[Vox widget] Bridge loaded.
[Vox page] Page ready.
[Vox page] Listening to #voxHtml.
[Vox widget] Sending connection hello after iframe load.
[Vox page] Widget hello received; sending ready.
[Vox widget] Wix connection ready.
```

No backend replacements or secret changes are required. The exact parent window and permitted origins in `public/config.js` remain enforced. Only connection hello messages are retried; generation, publishing and other actions are sent once. A pending click allows up to 12 seconds for the handshake before returning an accurate connection error. Automatic startup retries are bounded at 30 attempts and can be restarted by another action.

## If it still does not connect

Use the optional test file to isolate the Wix page from backend imports:

1. Keep a copy of the normal page code.
2. Temporarily paste `wix/diagnostics/vox-page-handshake-only.js` into the Vox Assistant **Page Code**, and publish.
3. Reload the live page. Filter Console for `Vox`. The temporary page should log `[Vox test] Page ready. No backend imports are used.` and then the received hello.
4. Click Create with Vox once. The expected result is **“Connection test passed: the widget reached Wix and received this reply.”** This test intentionally creates no model and calls neither OpenAI nor the backend. It can display WIX CONNECTED because iframe messaging is connected, while creation and publishing remain disabled by the test page.
5. Restore `wix/page-code/vox-page.js` and publish after the test. Do not leave the diagnostic page installed for normal operation.

| Last observed stage | What it establishes / next investigation |
| --- | --- |
| No `[Vox widget] Bridge loaded.` | The new widget script did not execute, is cached, or iframe logs are filtered. Check the deployment and console context. |
| Widget loads, but no `[Vox page] Page ready.` | Normal page code did not reach its ready handler. Run the temporary import-free test to distinguish page execution from backend/module imports. This does not prove that an element ID is wrong. |
| Temporary page does not log `[Vox test] Page ready.` | Even the import-free code is not reaching its ready handler on the published page, or its console messages are filtered. Inspect Wix publishing/build output and which page executes the code. |
| Page listens, but no received hello | The widget-to-page leg is not reaching that component listener. Compare the widget's logged embedded state, referrer origin and permitted origins with the actual published page. |
| Page received hello, but widget is not ready | The return leg is failing. Look for `[Vox widget] Ignored ...` diagnostics showing the rejected origin or sender. Do not change origin checks to `*`. |
| Temporary round trip works; normal page fails | Iframe transport works. Inspect normal page imports/module initialization, then restore normal code. |
| Wix connection ready, followed by sign-in or backend error | The handshake works. Diagnose the new error at the member/backend/API stage. |

Share only the `Vox` diagnostic lines and any import/build error text. No secret values, API keys, session cookies, member IDs or full prompt text are logged by this patch.

## Rendering

This connection patch leaves all model files, lighting, previews, animations, saves and exports unchanged. The separate color difference came from static PNG fallback previews in the cloud browser versus the live WebGL renderer on the owner's device.

## Validation and scope

- All 25 existing and added project tests passed locally.
- Added tests cover late iframe load, delayed Wix startup, lost initial messages, bounded retries, sender/origin checks, single action delivery, response correlation, errors/timeouts, standalone mode and the import-free test.
- No live OpenAI request or deployment was performed by this patch.
- This ZIP is an overlay, not a full widget distribution. It includes the two replacement files, the optional diagnostic page, its test and this guide.

Official Wix loading guidance: https://dev.wix.com/docs/velo/velo-only-apis/$w/html-component/post-message
