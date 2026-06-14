# Installing the Extension

This guide covers how to install browser extensions from source (unpacked mode) across Chromium-based browsers.

If you run into trouble, reach out at [Nauraly](https://nauraly.com).

## What "unpacked" means

When you install an extension from the Chrome Web Store, you get a packaged `.crx` file. An unpacked extension is just a folder on your computer with a `manifest.json` at the root. Browsers let you load these folders directly, which is how you test extensions during development or run ones that are not published in any store.

## Browsers that support unpacked extensions

Any browser built on Chromium can load unpacked extensions. The process is nearly identical across all of them.

| Browser | Notes |
|---|---|
| Google Chrome | The reference. Everything starts here. |
| Brave | Shields might block extension requests by default. You may need to adjust site-specific shields. |
| Microsoft Edge | Works exactly like Chrome. Some settings menus are named differently. |
| Opera | Extensions page is under `opera://extensions`. |
| Vivaldi | Same process. Vivaldi also has a built-in ad blocker that can interfere. |
| Chromium (ungoogled) | Developer mode works, but some APIs tied to Google services will not. |
| Arc | Based on Chromium. Extensions page at `arc://extensions`. |
| Kiwi (Android) | One of the few Android browsers that supports desktop-style extensions. Developer mode is available. |

Firefox and Safari are not Chromium-based. Extensions built for Manifest V3 Chrome extensions often work in Firefox with minor changes, but the installation process is different and not covered here.

## Loading an unpacked extension

1. Open your browser's extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
   - Opera: `opera://extensions`
   - Vivaldi: `vivaldi://extensions`
   - Arc: `arc://extensions`

2. Turn on **Developer mode**. The toggle is in the top right on Chrome, Brave, and Edge. Opera and Vivaldi put it on the left sidebar.

3. Click **Load unpacked** (or **Load unpacked extension**).

4. Browse to the folder that contains the `manifest.json` file and select it.

5. The extension should appear in your extensions list. If it has errors, the browser will show them with a red badge and error details you can expand.

## Keeping the extension up to date

Unpacked extensions do not auto-update. If you pull new code or rebuild, click the refresh icon on the extension card in the extensions page. Some browsers let you set up a watch folder for automatic reloading, but that depends on the extension tooling you are using.

## Common issues

**"Manifest version 2 is deprecated"**: If you see this, the extension uses Manifest V2, which most browsers are phasing out. The extension needs to be updated to Manifest V3.

**"Could not load background script"**: The file path in the manifest does not match the actual file. Check the `background.service_worker` field in `manifest.json`.

**"Cannot load extension with file or directory name"**: The folder name or path contains characters the browser does not allow. Rename the folder to something simple and try again.

**Extension loads but does nothing**: Open the background page inspector. In Chrome, go to `chrome://extensions`, find the extension, and click "service worker" to open DevTools for the background script. Console errors will tell you what is failing.

**Brave Shields blocking requests**: Brave blocks some network requests by default. If your extension makes fetch calls that fail silently, open Brave Shields on the site you are testing and lower the shield settings, or add the site to the shields exception list.

## Installing from the Chrome Web Store

If the extension is published, you can install it from the Chrome Web Store on Chrome, Brave, Edge, Opera, and Vivaldi. All of them support installing extensions directly from `https://chromewebstore.google.com`. Just search for the extension name and click "Add to Chrome" (or the equivalent button for your browser).

## Uninstalling

Go to the extensions page, find the extension card, and click **Remove**. For unpacked extensions you can also just delete the folder, but the browser will show an error until you remove it from the list.

---

Still stuck? Open a ticket or send a message at [nauraly.com/contact](https://nauraly.com/contact).
