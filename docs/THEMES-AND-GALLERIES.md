# Palettes of the Order

Eight original theme interpretations bring Aurealium philosophy into the Neon Codex model library. These are artistic interpretations for this widget, rather than new canonical teachings or changes to the source game.

| Theme | Visual language | Philosophical direction |
| --- | --- | --- |
| Illuminus · First Light | Ivory, sovereign gold, electric sky | Clarity before certainty; understanding opens a path. |
| Nocturva · The Threshold | Obsidian, violet, spectral silver | Make room for uncertainty and inquiry. |
| Flaritivan · Ember Oath | Charcoal, copper, red ember | Responsible conviction gives passion a useful voice. |
| Aquiatas · Equitable Tide | Deep water, pearl, turquoise | Fairness responds to circumstance through stewardship. |
| Enduritas · Living Accord | Pine, jade, quiet gold | Restoration, attunement and sustainable effort are strengths. |
| Endurilictivas · New Growth | Moss, new leaves, coral seed-light | Renewal preserves the lessons of memory. |
| Corinthian · Twin Accord | Chivalric ivory, plum, gold, cyan, cinder | Opposing strengths remain distinct within a shared form. |
| Ethopraxia · Deeds & Principles | Archive parchment, testimony plum, mint light | Character develops where principles meet practice. |

**Source palette** keeps each model's native colors and uses the original GFP archive frame.

## Gallery and model controls

The persistent gallery selector coordinates interface backgrounds, borders, text accents, buttons, preview stages and model palettes. Library and community models follow it unless the visitor chooses an individual override.

In a model's preview window, **Model palette** offers:

- **Follow gallery:** follows future gallery theme changes.
- **Source palette:** pins this model to its native colors while the interface and other models remain themed.
- **A named theme:** pins this model to that palette until changed or reset.

The selected palette updates all live instances of that model, including its card, featured view and preview window. Palette changes affect material color and existing emissive accents while retaining opacity, metalness, roughness, geometry, transforms, rigs and animations. Originally black emissive channels remain black; a palette does not make every surface glow.

Preferences are browser-local and use dedicated localStorage keys. They do not replace Studio drafts, change the shared source catalog, update another visitor's preferences or alter the game. They are not synchronized across devices or accounts. If storage is unavailable, choices work for the current visit.

## Export and edit

JSON and GLB downloads bake in the selected model palette. JSON adds palette name/philosophy metadata. Source exports preserve the source document. File names include the selected theme ID for named variants.

**Edit in Studio** creates an editable themed copy. An existing draft is saved before replacement. Once in Studio, colors belong to that working copy: later gallery theme changes affect the interface and gallery previews without recoloring the draft. Exporting the draft preserves its current edits.

The shader color conversion for r128 previews is temporary during a GPU draw; the editor retains the original display-space color values. Preview lighting is gentler than in 1.0.0 to retain saturated color and darker shadows. Gloss and emissive material properties remain available. Appearance still depends on the renderer and lighting of the destination tool.

## Expandable categories

Champions, enemies/bosses, buildings, dungeons/worlds and world pieces each have a native expandable section with a responsive grid. Sections can be toggled by pointer or keyboard, and open/closed choices are remembered. Search and a selected category automatically expose matching models.

The live renderer still uses one shared canvas and loads full model data as previews enter view. Collapsed/offscreen previews stop rendering; static fallback images are recolored locally when necessary and their cache is bounded. No extra theme assets or server/database entries are required.

## Devices without WebGL

The static PNG fallback uses local color-role remapping to reflect the selected palette. It is an approximation of the live material palette applied to an already shaded image; shadows, metallic highlights and surface lighting will not match the GPU preview pixel for pixel. It remains labelled as a static preview. Downloads and editable model material values use the actual palette transform.
