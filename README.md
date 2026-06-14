# 🛡️ Selective CORS Unblocker

**Unblock CORS selectively — only on the domains you trust.**

Most CORS unblockers strip every security guard the browser has, leaving you
exposed on all websites. This extension takes a smarter approach: you choose
exactly which domains get permissive CORS headers. Everything else stays locked
down as the browser intended.

## Why This Extension Is Different

| Other extensions | This extension |
|---|---|
| Unblock CORS **on all sites** — exposes your browser | Unblock CORS **only on domains you configure** — safe by default |
| Config disappears on page reload | Domains are **persisted** in Chrome Sync — survive restarts |
| No way to share settings | **Export / Import JSON** — share configs with your team |
| Based on deprecated `webRequest` API | Built on **Manifest V3** `declarativeNetRequest` — performant & future-proof |

Perfect for development teams: configure your CORS domains once, export the
config, and share it with teammates via a simple JSON file. Everyone gets the
same trusted allowlist instantly.

## Key Features

- 🔒 **Selective unblocking** — add only the domains you trust (e.g. `api.dev.internal`)
- 🔁 **Persistent config** — domains survive browser restarts and sync across devices
- 📤 **Export / Import JSON** — share your domain list with your team
- 🌐 **Wildcard support** — `*.example.com` covers all subdomains
- ⏹️ **One-click toggle** — enable/disable without losing your domains
- 🌍 **5 languages** — English, Español, 中文, हिन्दी, Русский
- 🚫 **No ads** — completely free and privacy-respecting

## How to Install

1. Open Chrome and go to `chrome://extensions`
2. Enable **"Developer mode"** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select this folder (`dist/`)
5. The extension is ready — click its icon to configure domains

## Usage

- **Click the extension icon** to enable/disable and see your domain count
- **Right-click → Options** (or click ⚙️ Settings) to add, remove, import, or
  export domains
- Supports wildcards: `*.example.com` covers all subdomains

## Supported Languages

English, Español, 中文, हिन्दी, Русский

---

Built by [Nauraly.com](https://nauraly.com)
