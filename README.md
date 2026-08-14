# iframe

A single-page, client-only tool for testing how a page behaves when it is embedded in an `<iframe>`.

Paste a URL, pick the attributes a third-party embedder would use — `allow`, `sandbox`,
`credentialless`, `referrerpolicy` — and see the result at any viewport size. Share the resulting
link with a colleague and they get the exact same setup.

## What it does

- **Explicit remount.** Attribute edits set a dirty flag; hitting **Apply** destroys the `<iframe>`
  element and builds a new one from scratch, so nothing carries over between tests. Size and zoom
  apply live, since those need no remount.
- **`allow` browser.** ~96 Permissions Policy directives in a scrollable, grouped list, each
  documented with the API it gates and — where MDN has compat data — the Chrome/Firefox/Safari
  version that honours it. A filter narrows by name, API or purpose, so `passkey`, `webcam` or
  `dark mode` all find the right entry. Clicking toggles the directive in the `allow` string, with
  a choice of allowlist value (`'src'`, `*`, `'self'`, `'none'` or a specific origin).
- **`sandbox` browser.** Same treatment for the sandbox tokens.
- **Viewport control.** Device breakpoints, a width/height swap, drag-to-resize from the frame's
  corner, fill-width, and 25–100% zoom for previewing large viewports on a small screen.
- **Shareable links.** The whole setup lives in the query string, with the target URL left
  unescaped and last so it stays readable: `?w=375&h=667&url=https://example.com?a=1&b=2`.
- **`srcdoc` mode** for testing a raw HTML embed snippet, and **Copy embed code** for the matching
  `<iframe>` tag.
- **A companion probe page.** The **Testing page** button loads `manablade.com/iframe-testing`: 76
  buttons, each calling one browser API and printing the raw result. Flip a directive off, hit
  Apply, press the button again, and read the error — the browser names the blocking directive in
  the message. It also reports the frame's context and, on Chromium,
  `document.featurePolicy.allowedFeatures()`, which lists exactly what the current `allow` string
  granted.

### The probe page

`pages/testing.tsx` is the source for that page, but it is **not** served from this app — a probe
embedded from its own origin proves nothing about cross-origin permission delegation, so it is
deployed to a different domain and `TESTING_PAGE_URL` in `src/MainView.tsx` points at it.

The file is deliberately self-contained: no imports beyond `react`/`next`, no project CSS, only
Tailwind utilities, and every colour set explicitly so the host's global styles cannot change how
it renders. Copying it into any Next.js + Tailwind `pages/` directory is all the deployment it
needs. Probes marked _prompts_ open a permission dialog or picker and are skipped by "Run all";
the one marked _disruptive_ navigates the top-level page.

## What it deliberately does not do

- **No COEP/COOP testing.** That needs response headers, and this is a static site.
- **No "this site blocks framing" verdict.** A cross-origin frame that was refused by
  `X-Frame-Options` or `CSP: frame-ancestors` is indistinguishable from one that loaded: the load
  event fires either way, every property access throws `SecurityError` either way, and resource
  timing entries are identical. The status line says what is actually known and points at the
  console, which does name the offending header.

## Development

```bash
bun install
bun dev            # portless iframe next dev (Next 16, Turbopack)
bun run build      # static export (output: 'export')
bun run all        # format:check + lint + typecheck + warden — run before considering work done
```

## Deployment

Same shape as tex7. The `Dockerfile` builds the static export with Bun and serves `out/` from
nginx-brotli; `nginx.conf` handles gzip/brotli, asset caching and `try_files` so `/testing`
resolves to `testing.html`. `./deploy.sh` builds `verekia/iframe` for arm64, ships the image to
midgar over ssh and brings the `iframe` service up with compose — so the host needs an `iframe`
entry in its compose file.

```bash
./deploy.sh
```

## Architecture

Next.js Pages Router, but really a client-only React app: `pages/index.tsx` dynamically imports
`MainView` with `ssr: false`.

- **`src/MainView.tsx`** — the control bar and all app state. Holds `draft` vs `applied` attributes
  (their difference is the dirty flag), the live viewport, and the mount key.
- **`src/IframeStage.tsx`** — builds the `<iframe>` imperatively so the remount is a real teardown,
  and because `credentialless` is not in the `HTMLIFrameElement` interface. Also owns the
  drag-to-resize `ResizeObserver` and the zoom transform.
- **`src/allow-features.ts`** — the documented Permissions Policy registry plus the `allow` string
  parse/toggle helpers.
- **`src/sandbox-tokens.ts`** — the same for `sandbox`.
- **`src/browser-support.ts`** — per-directive support, generated from `@mdn/browser-compat-data`.
  It reads `html.elements.iframe.allow` / `.sandbox`, **not**
  `http.headers.Permissions-Policy`: the latter tracks the response header, which neither Firefox
  nor Safari ships, so every directive would read as unsupported there despite both honouring the
  attribute. Regenerate by re-running the extraction against a newer BCD release.
- **`src/config.ts`** — config types, defaults, the query-string codec, and localStorage
  persistence.
- **`src/Dialog.tsx`**, **`src/AllowDialog.tsx`**, **`src/SandboxDialog.tsx`** — the picker dialogs.
- **`global.css`** — Tailwind v4 + component styles.

### Query-string codec

The `url` and `srcdoc` keys are _greedy_: they are always written last, and parsing takes the entire
remainder of the query as their value. That is what lets an embedded URL keep its own `?a=1&b=2`
without escaping. Only `#` and spaces are escaped in `url`; other keys use a light codec that
escapes just `%`, `&`, `#` and space, so `allow=camera; microphone` stays readable in the address
bar.
