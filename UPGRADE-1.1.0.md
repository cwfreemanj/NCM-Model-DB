# Upgrade Vox Atlas to 1.1.0

This is the complete widget/service package with philosophical themes, individual model palettes, expandable category galleries, improved preview color handling and the Wix connection patch.

## GitHub and Railway

1. Unzip the download. Copy the **contents** of `Vox-Atlas/` over the matching files in your existing Vox repository (`cwfreemanj/NCM-Model-DB`). Keep the existing repository root layout; do not add another nested Vox-Atlas folder under it unless that is already your configured Railway root directory.
2. Commit the changed source files and let Railway deploy. Keep your existing variables and persistent Railway volume. The ZIP contains no live `.env`, member database or SQLite data files; keep your existing runtime data. Dependencies are unchanged and no database migration is needed.
3. The service's `/health` response now identifies version `1.1.0`. Reload the published widget after Railway completes deployment.

The hosted front end is the `public/` folder. The new `public/core/palettes.js`, `palette-thumbnails.js` and `display-colors.js` are required alongside the updated app, renderer, bridge, HTML and stylesheet. Upload the complete folder together to avoid mixing versions.

## Wix

1. Replace the Vox Assistant page's **Page Code** with `wix/page-code/vox-page.js`. Preserve unrelated page logic if you added any. The HTML component remains `#voxHtml`, and its URL remains your existing Railway root URL.
2. Publish Wix and reload the live page. No secret changes and no new collections are required. The backend module is included for completeness but unchanged from 1.0.0.
3. The connection patch waits for iframe load, retries hello messages and logs stages under `[Vox widget]` and `[Vox page]`. The badge should become **WIX CONNECTED** when the handshake succeeds.

The screenshots established that the old widget had no connection acknowledgment. The old code had a load-timing weakness that this update addresses. This is not a claim that the owner's live connection has been verified. If it still reports LOCAL STUDIO, follow `docs/WIX-CONNECTION-PATCH-1.0.1.md`, including the optional import-free page test. That test makes no backend or OpenAI requests and must be replaced with the normal page code after testing.

## Use the new controls

- **Gallery theme:** the “Palettes of the Order” selector changes the interface and every model following the gallery palette. Eight original themes and the source option are included. Each theme has a short philosophical statement and color swatches.
- **Individual palette:** open a model's preview window, then use **Model palette**. Choose a theme, Source palette, or Follow gallery. Individual choices survive global theme changes and are remembered on that browser/device.
- **Downloads and Studio:** model JSON/GLB exports contain the effective selected palette. “Edit in Studio” opens an editable themed copy. Changing the gallery theme does not overwrite colors in an existing Studio draft.
- **Expandable galleries:** click a category heading to open or close its responsive grid. Open sections are remembered. Search and category filters expand matching results so they are immediately visible.
- **Original colors:** choose Source palette globally, or on one model. Use Reset model palettes to return individual choices to gallery inheritance.

The standalone file is under `standalone/Vox-Atlas.html`. It is for local browsing/editing/downloads; use the hosted `public/` widget as the Wix production embed.

## Verification

All 32 automated tests pass. Browser checks confirm theme/override controls, category expansion, persistence, JSON/GLB downloads and themed Studio import. GPU shading and live animation cannot be visually verified in the cloud browser because its WebGL context is disabled. The owner should review the richer live model colors on their WebGL-capable device. Geometry, rigs and motion data remain intact.
