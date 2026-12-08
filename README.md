# Vox Atlas 1.1.0 — Get First Page LLC

A compact HTML model library and starter voxel studio styled around Get First Page, the Aurealium Order, and Neon Codex Massive. This is a separate widget/service; it does not modify the live game or its multiplayer server.

## Included

- **134 actual models:** 26 characters (24 native champions plus Lexa and Ethon), 58 enemies/bosses, 24 buildings, 23 props, and 3 original-layout dungeon/hub arrival-court scene excerpts.
- **449 motion clips**, sampled from native game poses or taken from the latest Book III workshop. Model windows include real kit descriptions and motion previews.
- Expandable category galleries with responsive grids, remembered open/closed sections, search, orbit/zoom controls, material wireframe view, individual JSON downloads and animated **GLB** exports.
- **Eight philosophical themes plus Source palette**: coordinated interface colors, global gallery palettes and independent per-model palette choices in the preview window. Chosen colors travel into JSON/GLB downloads and editable Studio copies.
- Load-aware Wix connection retries and stage diagnostics, plus an import-free round-trip test page. The live site still needs verification after installation.
- A starter studio: primitive pieces, a rig/part outliner, position/rotation/dimension and material editing, Undo/Redo, motion scrubbing, custom pose keys and browser draft saving.
- **Vox:** a secure OpenAI Responses API integration that produces validated shape recipes, rig nodes, colors/materials, and optional motion tracks. Railway jobs prevent the Wix request from waiting for the entire generation.
- Community submissions, explicit sharing licenses, owner review/preview, publication, public model downloads and owner-scoped withdrawal. SQLite data stays on a Railway volume; Wix supplies verified member identity.
- Local transparent PNG previews for fast placeholders and browsers without WebGL. Interactive 3D/motion viewing requires WebGL. JSON/GLB export and data editing remain available without it.

## Upgrade from 1.0.0

Read [UPGRADE-1.1.0.md](UPGRADE-1.1.0.md) before replacing files. Keep the existing Railway variables and persistent volume. Replace the repository files, let Railway redeploy, and update/publish the supplied Wix page relay. No new secrets or database migration are needed.

Read [docs/THEMES-AND-GALLERIES.md](docs/THEMES-AND-GALLERIES.md) for theme meanings, individual palette choices and export behavior.

## Run locally

Use **Node 24 or newer** (the server uses built-in SQLite).

```bash
npm ci
npm start
```

Open `http://localhost:8080`. Browsing, local editing and downloads work immediately. Vox and member publishing require the Wix/Railway connection below. The editable mailbox is a clearly labelled local sample, not a simulated AI response.

`public/index.html` is the widget entry. Keep it with its JavaScript, styles, vendor and asset folders. Serving it over HTTP avoids the local-file restrictions on module imports. The supplied `standalone/Vox-Atlas.html` contains the complete collection and works independently for inspection/editing/downloads in a modern browser. It is roughly 4 MB because all 134 assets and previews are embedded and model JSON is compressed. The hosted version loads those assets only as needed and is preferred for Wix. Rebuild the single file with `npm run build:standalone`.

## Connect to your stack

Read [docs/CONNECT-THIS.md](docs/CONNECT-THIS.md). The package contains a Dockerfile, Railway configuration, lockfile and `.gitignore` for a new GitHub repository or a subfolder in an existing one.

| Component | Purpose |
| --- | --- |
| GitHub | Stores this widget's source; Railway deploys from it |
| Railway service | Serves the HTML/assets, runs Vox jobs and the community API |
| Railway persistent volume | Stores `vox.sqlite`, WAL files, generation jobs and community submissions |
| Wix page + HTML component | Displays the widget and relays member actions |
| Wix backend web module | Resolves member identity, reads secrets and signs Railway requests |
| OpenAI API project key | Generates live model recipes; stored only on Railway |

**No Wix CMS collection is required.** No cash-shop secret, orders collection or changes to the game Railway service are required. Use a separate Vox Railway service, keeping the game's existing deployment intact.

## Key files

- `public/index.html`, `styles.css`, `app.js`: widget interface.
- `public/core/`: renderer, recipe schema/builder, browser drafts and Wix messaging.
- `public/assets/catalog.json`: model metadata and individual model/thumbnail paths.
- `server/`: HTTP API, signed requests, background AI jobs and persistent SQLite records.
- `wix/backend/vox.web.js`: Velo web module.
- `wix/page-code/vox-page.js`: Wix page relay for an HTML component named `#voxHtml`.
- `docs/VOX-PROTOCOL.md`: coordinate, material, rig and animation contract.
- `docs/ASSET-SOURCES.md`: exact source packages, native animation extraction and export limitations.
- `tests/`: validation, storage/auth/API, Wix bridge and GLB export checks.

## Model conventions

Y points up; +Z is forward. Shape positions are local centres in metres. Recipe rotations and recorded rotation values use **degrees**; Three.js uses radians/quaternions internally. Rig nodes are named transform groups rather than skinned-mesh skeletons. Exported GLB files contain these transform hierarchies and their motion clips.

Mesh geometry, physical materials, emissive colors and motion clips are portable. Game-only particles, full combat scripts, shader effects, cloth simulation and runtime post-processing are not included. Dungeon entries are named arrival-court scene excerpts, not complete playable game levels. Lighting in a destination engine affects gloss and apparent color.

## Validation

```bash
npm test
node scripts/extract-assets.cjs --validate-only
```

See `docs/VALIDATION.md` for what was tested and the remaining live Wix/OpenAI/WebGL checks. No live API billing call was made during development.

## Rights

Three.js and its exporter retain their MIT notice. NCM and Book III creations remain creator-owned; no third-party open-source license is assigned to them by this package. Set your desired public usage terms for the built-in collection before distribution. Community submitters choose CC BY 4.0 or CC0 and affirm that they can share the submitted work. Published models display that selected license.
