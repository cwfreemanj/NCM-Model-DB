# Vox's data contract

The assistant returns **model data**, never code to execute. The strict schema is exported as `RECIPE_SCHEMA` in `public/core/schema.js`. `server/vox.mjs` sends it as a strict `text.format` JSON schema to OpenAI's Responses API. The same validator checks the result on the server and in the browser before building meshes.

## Coordinate convention

- Y is up; +Z is the front of a model.
- `position: [x, y, z]` is a local centre relative to the named parent bone.
- `size: [width, height, depth]` is in metres. A box needs **three dimensions**; a separate fourth value is not needed for placement.
- `rotation: [x, y, z]` uses XYZ Euler **degrees**.
- Bone `scale` and animated scale values are multipliers; default `[1,1,1]`.
- Base/feet should rest at Y=0. Named rig groups pivot at their own origins, so a mailbox flag rotates about the flag bone rather than the centre of the whole mailbox.

Example piece:

```json
{
  "id": "mailbox_body",
  "name": "Mailbox body",
  "shape": "box",
  "parent": "root",
  "position": [0, 2.14, 0],
  "rotation": [0, 0, 0],
  "size": [1.45, 0.88, 1.9],
  "material": "ivory"
}
```

A material has an ID, six-digit `color` and `emissive` hex values, glow intensity 0–4, roughness and metalness 0–1, and a procedural finish: `solid`, `stone`, `rune`, or `metal`. Vox builds box, cylinder, sphere, cone, wedge and torus pieces. The `.recipe.json` mailbox example includes a complete schema-valid model.

## Rig and motion

Bones are named transform groups with a parent ID or null. Pieces belong to an existing bone. IDs must be unique and rigs must be acyclic. Animation tracks target an existing bone/piece, use `position`, `rotation`, or `scale`, and contain distinct time/value keys. The builder turns recipe rotations into quaternion tracks in Three.js and GLB.

The AI schema limits generation to 96 pieces, 64 bones and eight short motions per answer. The editor validator permits up to 512 pieces, 256 bones and 16 motions for further manual work. Position, size, material, array and animation bounds are validated. These are widget/model payload budgets, not a limit imposed on the NCM game's map sizes.

## Secure flow

`HTML iframe → Wix page relay → members-only Wix web method → signed Railway request → OpenAI API → validated recipe → Studio`

Railway returns a job ID immediately. Each status check verifies the same signed-in member. The browser never receives the OpenAI key or shared signing secret. HMAC signatures bind `timestamp + nonce + exact JSON body`, reject stale/replayed requests, and use constant-time comparison. Member IDs come from Wix's backend member context.

Generation attempts are limited per member and globally per UTC day. One generation runs per member at a time. No user-provided JavaScript, remote textures or shader source is evaluated. Community model imports accept bounded geometry, standard materials and numeric transform animation data only.

## Interoperability and next steps

A native NCM/Book III asset uses standard Three.js Object JSON. A Vox model includes its editable recipe; its GLB export includes geometry, named transform hierarchy, materials and animation clips. These can be imported into a compatible engine or animator. Live game AI, ability damage, game particle shaders and post-effects are not part of the model file.

The protocol provides a foundation for later voice/chat refinement, multiplayer editing, richer voxel tools and direct adapters into the NCM in-game Design Studio. This release creates new models from prompts; it does not automatically rewrite the original game's live model library.

References used during implementation:

- https://developers.openai.com/api/docs/guides/structured-outputs
- https://developers.openai.com/api/reference/resources/responses/methods/create
- https://developers.openai.com/api/docs/models/gpt-5-mini
- https://dev.wix.com/docs/velo/apis/wix-secrets-backend-v2/secrets/get-secret-value
- https://dev.wix.com/docs/develop-websites/articles/coding-with-velo/backend-code/web-modules/about-web-modules
