# Validation and delivery limits

## Automated checks

`npm test` passed all 32 tests on Node 24.22.3. The tests execute the real recipe builder, native model loading, GLB exporter, Velo module/page bridge, OpenAI request adapter and HTTP/SQLite service. Network/provider boundaries use deliberate test substitutes; no live OpenAI billing call or live Wix write was made.

Covered:

- Mailbox placement, material IDs, ground level, a real parent pivot and flag motion.
- JSON round trips preserving rig hierarchy, colors and motion samples.
- Rejection of nonfinite coordinates, cyclic rigs, duplicate IDs, missing materials and invalid animation keys.
- Community import limits, including unsafe shaders, external textures and excessive geometry tessellation.
- Explicit community licenses and the same strict schema on both ends of the AI connection.
- Binary GLB file headers, geometry/materials and animation channels for The Prime Corinth, Aequivar, a dungeon scene excerpt and the editable mailbox.
- Exact-body HMAC authentication, timestamp expiry and single-use nonces.
- Persistent SQLite records across restart, publication review, private owner/admin access and author-scoped withdrawal.
- Per-member and global daily generation budgets.
- Strict OpenAI Responses requests, refusal/incomplete-output handling and safe provider errors.
- Immediate job responses, owner-scoped polling and concurrent-request guards.
- Actual Wix Secrets v2 `.value` unwrapping, safe missing-secret/URL errors, backend-controlled identity, action allowlists and correlated iframe replies.

`node scripts/extract-assets.cjs --validate-only` passed for all **134** models, **449** clips and **6,952** mesh parts. All animation targets and sampled transform matrices are finite and resolvable. Every model passes the widget's import validator. Advanced procedural geometries are serialized as their exact baked BufferGeometry before distribution. All thumbnail paths and recorded file byte counts were checked.

## 1.1.0 additions

- All 134 native model variants pass the JSON validator and preserve original geometry, object hierarchy and animation tracks. Repeated palette changes restore exact source colors without accumulating tint.
- Per-model palette overrides, explicit Source palette choices, gallery inheritance, persistence and unavailable-storage behavior are tested.
- Temporary GPU input color conversion restores editable material values even if a draw fails.
- Wix handshake tests simulate late iframe load, lost initial messages, delayed page readiness, exact sender/origin enforcement, bounded retries, single action delivery and correlated responses.

## Browser checks

The hosted-format interface and the single-file HTML edition were opened in the cloud browser. Tested: category collection display, model detail windows, native kit text and motion choices, studio transform edits, Undo/Redo, add/delete, IndexedDB draft restoration, JSON export and GLB download (including the standalone Aequivar export), and the explicit unconnected-Vox error that leaves the existing model intact.

For 1.1.0, verified global theme switching, the individual model selector, gallery expansion/collapse, saved preferences after reload, independent overrides across global changes, themed JSON and GLB downloads, and the themed model opening in Studio. The downloaded Prime Corinth JSON and GLB each retain 11 motion clips and 16 materials.

The browser's **WebGL context is disabled**, so live GPU shading, orbit rendering and animated playback could not be visually verified there. Static previews are exact mesh projections and appeared correctly once loaded. Native animation transforms, frame bounds, import parsing and GLB output were checked numerically. Confirm interactive GPU rendering on the actual target device after installation.

## Still needs live configuration

- A GitHub target and separate Railway service/domain with a persistent volume.
- The OpenAI project key and shared secret in their respective server settings.
- The supplied Wix web module/page relay, a configured HTML component, and sign-in on the published site.
- Owner/reviewer Wix member IDs and the collection owner's public asset usage terms.

After connecting, request a mailbox with an animated flag, inspect its piece geometry, download/reimport its JSON, play its GLB in a compatible animator, and approve one test community submission through the owner queue.

The existing NCM game package, its multiplayer connection, cash shop and saved maps were not edited by this widget project.
