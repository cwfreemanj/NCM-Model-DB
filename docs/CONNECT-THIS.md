# Connect Vox Atlas to GitHub, Railway and Wix

The model library, starter editor and downloads are ready locally. Live Vox generation and community publication need these connections. All files are supplied; no live site or existing game service has been changed.

## 1. GitHub and Railway

1. Put the package contents in a new repository, or an isolated `vox-atlas/` folder in your existing repository.
2. Create a **new Railway service** from that repository. If using a subfolder, set its Root Directory to that folder. Railway uses the included Dockerfile and `railway.toml`.
3. Attach a persistent Railway volume at `/data`. Set `DATA_DIR=/data` and run **one service replica**, since this release uses local SQLite. Keep the whole volume, including SQLite WAL files, and take Railway volume backups for recovery.
4. Generate a public HTTPS service domain. Use its root URL, such as `https://your-vox-service.up.railway.app`, without an `/api` suffix.
5. Add these Railway variables:

| Railway variable | Value |
| --- | --- |
| `OPENAI_API_KEY` | Your OpenAI API project key with available usage |
| `OPENAI_MODEL` | `gpt-5-mini` by default; configurable to a Responses model supporting strict JSON schemas |
| `VOX_SHARED_SECRET` | A newly generated random secret of at least 32 characters |
| `DATA_DIR` | `/data` |
| `VOX_ADMIN_MEMBERS` | Your Wix **member ID**, or comma-separated member IDs, allowed to review submissions |
| `VOX_DAILY_LIMIT` | Optional; generation attempts per member/day, default `20` |
| `VOX_GLOBAL_DAILY_LIMIT` | Optional; total generation attempts/day, default `200` |

A random shared secret is a value you create; there is no pre-existing NCA secret to look up. Generate one locally with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Use that same value for the corresponding Wix secret. Do not put either secret into the HTML or `public/config.js`.

Check `/health`: it should return `{"ok":true,"service":"gfp-vox-atlas","version":"1.0.0"}`. Open the root URL to inspect the collection.

## 2. Wix backend

1. Enable Velo and make sure your site has its existing Wix Members sign-in flow.
2. Add `wix/backend/vox.web.js` as **`backend/vox.web.js`**. It is a modern web module (`.web.js`), not a `.jsw` file.
3. Add exactly these two secrets in Wix Secrets Manager:

| Wix secret | Value |
| --- | --- |
| `VOX_RAILWAY_URL` | The new service's **HTTPS root URL** |
| `VOX_SHARED_SECRET` | Exactly the random value set in Railway |

The module unwraps the Secrets v2 response's `.value` string before signing or using the URL, including explicit validation. Errors are returned as safe result objects so a missing secret does not collapse into a generic unhandled service exception.

No Wix CMS collections are needed. SQLite records and generation jobs are stored by Railway.

## 3. Wix page and HTML component

1. Add an **Embed HTML / HTML component** to the Wix page and name it **`#voxHtml`**.
2. Set that component's website URL directly to your new Railway root URL. This avoids copying megabytes of model data into Wix's code editor. Give it 100% available width and roughly 950–1100 px height on desktop; adjust the outer Wix section height for mobile as needed. The widget itself scrolls and rearranges for narrow widths.
3. Paste `wix/page-code/vox-page.js` into the page code. Change `#voxHtml` there if you selected a different ID.
4. In `public/config.js`, set `parentOrigins` to the exact HTTPS origins that may host the Wix page. `https://www.getfirstpage.com` and `https://getfirstpage.com` are already supplied. An origin has no path. Add a Wix preview origin explicitly if you need to test there.
5. Publish and test on your actual Wix page while signed in. Member-dependent APIs can behave differently in Wix Preview.

The page relay only exposes the declared actions. The iframe cannot choose a member ID: the backend reads it from Wix, then signs the exact body with a timestamp and single-use nonce.

The included `wix/embed.html` wrapper is for a generic website iframe. For the signed Wix bridge, use the HTML component's direct URL setting as above; an extra nested iframe prevents the widget from communicating directly with its Wix parent.

## 4. Try live Vox

1. Open Studio on the connected Wix page and sign in with your existing Wix member login.
2. Ask Vox for **a mailbox with an animated flag**.
3. The Wix web method starts a Railway job and returns immediately. The widget polls the job every three seconds through the same signed member bridge; the OpenAI call does not have to finish inside a Wix request.
4. The validated recipe builds in Studio. Select individual pieces, change a dimension or color, scrub the motion, and export JSON/GLB.

API errors, refusals, incomplete output and invalid coordinates leave the current model intact. A previous model remains in Undo after a successful generation. Browser drafts retain a preceding copy in IndexedDB. Keep important creations as downloaded JSON as well.

## 5. Publish and review

- A signed-in creator selects Publish, a sharing license and the rights confirmation. The record starts **pending**.
- The configured owner opens **Community → My submissions → Review pending submissions**.
- Preview a pending model, inspect its JSON/GLB if needed, then Approve or Reject. Approved models appear in Community for everyone. Only the owner/admin can preview another creator's pending submission.
- Creators can withdraw their own submissions. The public feed stops exposing withdrawn models.

Only Wix member IDs in `VOX_ADMIN_MEMBERS` can call the review endpoints. A Wix site owner still needs their actual **member ID** in this list; an email address or contact ID is not interchangeable with it.

## What to provide for a live connection

- Target **GitHub repository URL** and preferred folder/branch.
- The **new Vox Railway service URL**, with the persistent volume and variables configured.
- The **Wix page** and its **HTML component ID** (default `#voxHtml`).
- Your chosen owner/reviewer **Wix member ID**.

Set `OPENAI_API_KEY` and both copies of the shared secret directly in Railway/Wix rather than sending them in chat.

## Optional single-file edition

`standalone/Vox-Atlas.html` embeds the complete catalog, compressed model JSON, static thumbnails and its scripts. Open it directly in a modern browser for local browsing, editing and downloads. Live Vox and community actions still need the signed Wix/Railway connection. For the Wix production embed, use the hosted `public/` widget rather than pasting the 4 MB offline file into Wix. The standalone file uses the browser’s gzip DecompressionStream and does not require network access for its built-in collection.
