# NCM library asset sources

The included library contains actual procedural meshes from the supplied Neon Codex Massive game and the latest supplied Book III workshop. It does not use replacement concept art or simplified character stand-ins.

## Sources

- **Neon Codex Massive v1.1.7**, supplied game package. The extraction script loads the package's own real-client fixture, model factories, character kits, original poses, scene database and terrain generator. DOM, audio and GPU execution are replaced only at the extraction boundary. No game multiplayer or save backend is included in the widget runtime.
- **Neon Codex Book III Asset Pack**, catalog revision 5. All eleven supplied editable models and all their supplied animation clips are included. These remain Book III workshop concepts; this widget does not install them into the live game or claim their champion kits are live.
- **Three.js r128**, the exact library already embedded in the supplied game, is retained locally in `public/vendor/three.min.js`. Its original MIT license is beside it. The widget needs no Three.js CDN request.

## Inventory

| Category | Count | Contents |
| --- | ---: | --- |
| Characters | 26 | All 24 native playable champions, plus Lexa Pactwright and Ethon |
| Enemies | 58 | All 52 non-training native creature/boss factories, plus the six Book III creatures/boss |
| Buildings | 24 | Twenty-one native architecture assets and the three Book III arena structures |
| Dungeons | 3 | Authored arrival-court excerpts from Hub Town, Sanctum of the Aurealia and The Shattered Halo |
| Props | 23 | Native trees, crystals, furniture, lights, treasure and dungeon objects |

There are **134 independent assets**, **449 exported animation clips** and **6,952 mesh parts**. The small catalog is approximately 150 KB uncompressed. All model JSON together is approximately 8.30 MB uncompressed / 1.40 MB when individually gzip-compressed; a browser requests only the assets needed for its current view. Hosting compression settings determine actual transfer size.

The dungeon entries are explicitly labelled **arrival-court scene excerpts**. They preserve the source terrain heights, palette and object transforms inside a bounded section of each original map. They are model dioramas for preview/export, not complete playable dungeons. Each asset records the source map, original dimensions, excerpt extent and included native placements.

## Exported model and animation data

Every model is a self-contained `vox-atlas-asset` JSON envelope with:

- Identity, category, description, author, provenance, source tags and rights information.
- Standard Three.js Object3D JSON in `object`, with the transform hierarchy, primitive/mesh geometry and materials.
- Standard Three.AnimationClip records in `object.animations`; `ObjectLoader.parse(asset.object)` attaches them to `root.animations`.
- Catalog clip names, mesh counts, vertex counts, model bounds and height.
- Original champion stats and normalized ability name, description, cooldown, mana and clip references. The two Book III champions also retain their full supplied specification under `abilityKit`.

Native champion clips are sampled from the game's own idle/walk poses, character-specific attack clips and every available ability clip at 18 samples per second. Transform targets retain their UUIDs. Native enemy exports include the source `walkAnim` motion and available procedural ambient/flight transforms. Native enemies' combat state-machine attacks, damage, collision, spells and projectiles are not standalone animation clips and are not presented as such.

Book III's supplied per-joint position/quaternion/scale keyframes are converted into Three.js transform tracks without changing their keyframe times or values. Their full sets of supplied clips are retained, including ability-specific clips.

For preview fitting, put the model inside a separate wrapper group. Do not center or scale the model's own root, because some supplied animation clips intentionally animate that root.

## Portable rendering limits

Mesh color, emissive channels, geometry, physical material roughness/metalness/clearcoat and named transform hierarchies are retained. Game-only particle systems, sprite halos, inverted outline hulls, procedural shader effects, runtime cloth simulation, canvas lettering textures, gameplay logic and scene lighting are excluded from portable models. The library preview supplies its own studio lighting. A downloaded model's appearance will also depend on the receiving renderer and its environment lighting.

Three original Alita ornament meshes were constructed with numeric color values in the source material slot. Extraction normalizes those values into actual same-color StandardMaterials so they can render and serialize safely.

## Ownership and download terms

These are the user's supplied NCM assets, attributed to **NCM / Get First Page LLC**. This package does not invent a third-party redistribution license for them. The owner should set the intended public download and reuse terms before opening the library to the public. Three.js remains covered by its separate MIT license. Community assets retain their submitted creator attribution and configured license metadata.

## Regenerate and validate

From the widget root:

```sh
node scripts/extract-assets.cjs /absolute/path/Neon-Codex-Massive /absolute/path/Book-III-Asset-Pack
node scripts/extract-assets.cjs --validate-only
```

Generation requires the supplied game's `nca_server/test/fixtures/real-client.js` and `nca_server/client/hub_showcase.html`, plus the supplied Book III `book3.json`, `champion-kits.json` and Three.js license. It does not require npm packages or an API key.

Validation parses every emitted model from its saved bytes with ObjectLoader, resolves every animation track target, samples every clip with AnimationMixer, checks finite geometry/transforms/materials and checks the expected champion/Book III/scene coverage. There are no external texture references. The per-asset extraction report is available under `public/assets/asset-report.json`.

## Static fallback thumbnails

Every catalog entry also has a transparent **400×400 PNG** in `public/assets/thumbs/` and a `thumbnail` path in both the catalog and canonical asset envelope. Prime Corinth has a separate 700×700 `featuredThumbnail`. These are clearly static previews for cards, downloads and devices without WebGL; they are not a substitute software 3D viewer.

The images are produced from the exact saved ObjectLoader geometry and hierarchy. The generator applies the supplied idle clip, fits complete animated bounds inside an orthographic front three-quarter camera, projects the actual triangles, shades them from their material color/emissive/roughness/metalness values, depth-sorts them and rasterizes the polygons with Pillow. No model shapes are inferred or generated. Game-only excluded effects remain excluded. Indexed PNG palettes preserve alpha and keep transfer sizes modest.

The **135 PNGs total 1,048,290 bytes**. All are below 20 KB; the 134 standard card images together total 1,028,356 bytes. The transparency, dimensions, nonempty silhouettes, matching catalog paths and canonical byte counts were validated for every entry.

Regenerate thumbnails after model extraction:

```sh
node scripts/thumbnail-assets.cjs
```

The thumbnail generator requires Python with Pillow. It uses no browser, WebGL, API key or network request. For a single asset, pass its catalog ID, for example `node scripts/thumbnail-assets.cjs book3-aequivar`.
