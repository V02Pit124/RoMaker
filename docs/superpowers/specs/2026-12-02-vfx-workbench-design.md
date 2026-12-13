# VFX workbench and animator tools — design (2026-12-02)

Owner's request: "Improve everything from the UI to every preset animation; Animate, and under it VFX, the same
way; a VFX chat and the basics; a nice VFX menu; and make it as easy as possible for you (Claude) to work in."
Owner's answers: VFX page with **particles**, **beams and trails**, a **layer timeline**, **starter effects**;
preview **in RoMaker plus Send to Studio**; VFX and animations built here, the rest in parallel sessions after
the repo is trusted; preset animations are **replaced** by improved ones. For the animator: limbs may sit off the
torso (R6 poses don't always touch), **anchor the feet**, **turn around the feet**, "things like that".

## Effect file: `.vfx.json` (what Claude edits)

One effect = one file, like animations: `games/<id>/vfx/<name>.vfx.json` for the active game, else
`library/vfx/RoMaker/<name>.vfx.json`. Plain JSON whose layer `props` use **Roblox property names and value
shapes**, so the file maps 1:1 to Studio and to RoMaker's existing simulation (`src/viewer/roblox`):

```json
{
  "format": "romaker-vfx", "version": 1,
  "name": "Ice Slam", "length": 1.2, "loop": false,
  "anchor": "ground",                       // ground | hand | torso | weapon (where it is shown on the dummy)
  "layers": [
    { "id": "flash", "kind": "burst", "label": "Flash", "at": 0.10, "count": 1,
      "offset": [0, 0.2, 0],
      "props": { "Texture": "builtin:soft", "Lifetime": {"min":0.15,"max":0.15}, "Speed": 0,
                 "Size": [{"t":0,"v":2},{"t":1,"v":9}], "Transparency": [{"t":0,"v":0},{"t":1,"v":1}],
                 "Color": [{"t":0,"r":1,"g":1,"b":1},{"t":1,"r":0.6,"g":0.85,"b":1}], "LightEmission": 1 } },
    { "id": "shards", "kind": "stream", "label": "Shards", "start": 0.1, "end": 0.35, "props": { "Rate": 120 } },
    { "id": "ring", "kind": "beam", "label": "Ring", "start": 0.1, "end": 0.6, "from": [-2,0.1,0], "to": [2,0.1,0], "props": {} },
    { "id": "swing", "kind": "trail", "label": "Swing", "start": 0.2, "end": 0.5, "props": {} }
  ],
  "markers": [{ "t": 0.1, "name": "Hit" }]
}
```

- `kind`: `burst` (ParticleEmitter:Emit(count) at `at`), `stream` (emitter enabled `start`–`end` with Rate),
  `beam` (Beam between two attachments at `from`/`to`, visible `start`–`end`), `trail` (Trail on a swinging
  pair of attachments, `start`–`end`).
- `props`: any ParticleEmitter / Beam / Trail property by its Roblox name; omitted ones take Roblox defaults.
  Textures: `rbxassetid://<id>`, `library:<path in the library>`, or `builtin:soft|sparkle|smoke|white|ring|spark`.
- `src/lib/vfx/effect.js`: `normalizeEffect`, `layerInstance(layer)` (→ `{ className, props }` for the
  simulation and Studio), `activeAt(layer, t)`, `effectToText`. Tests in `src/lib/vfx/effect.test.js`.

## The page (nav: Make › Animate, then **VFX**)

Same layout language as Animate:
- **Stage** (left/centre): dark ground grid, an R6 dummy (the real Roblox look) as scale and anchor, the effect
  playing on its clock; orbit camera; play/pause, loop, speed, scrub.
- **Layer timeline** (bottom): one row per layer with its bar (burst = diamond at `at`, stream/beam/trail = bar
  from start to end), drag to retime, markers row.
- **Right panel**, tabs **Layers** and **Claude**:
  - Layers: list with kind icons, add (burst/stream/beam/trail), duplicate, delete, hide; the selected
    layer's properties as grouped controls: Look (texture picker with built-ins and library textures, colour
    stops, LightEmission, Brightness), Shape over life (Size and Transparency curves as small editable graphs),
    Motion (Speed, Spread, Acceleration, Drag, Rotation, RotSpeed), Timing (start/end or at/count, Rate,
    Lifetime), Beam/Trail specifics (widths, curve, segments, TextureSpeed, Lifetime).
  - Claude: chat mode `vfx` for the open effect.
- **Start menu**: starter effects gallery (cards that play a small live thumbnail), your effects, open.
- **Send to Studio**: builds the effect in the open Studio (Workspace › RoMaker VFX Preview: anchored host part,
  attachments, emitters/beams/trails) plus a script that replays the timeline in Play mode; never deletes
  anything but its own preview.

## Claude in the VFX chat

- Mode `vfx` (Read, Glob, Grep, Edit, Write, Skill; plugin vfxmith; effort xhigh) with the file path, the
  romaker-vfx skill (format section added), and a **frame sheet**: the page renders the effect at 8 moments
  (front and side) to `…/.sheets/<name>.png` plus `<name>.check.txt` (layer count, peak frame, particle counts,
  timing curve, warnings such as "no peak", "ends abruptly", "too many particles") after every save, exactly like
  the animator.

## Animator tools

- **Limb offsets:** arms, legs and head may have `pos` too (studs, in the parent's frame), so a limb can sit off
  the torso for strong R6 poses ("broken" poses, smears). Advanced mode shows a move handle for them; export
  writes the offset into the Pose CFrame.
- **Anchor feet:** a toggle; while on, moving or turning the body keeps the planted feet where they are (hip
  counter-rotation and body height solved from R6 geometry).
- **Turn around a foot:** a pivot choice (body centre / left foot / right foot) for turning the whole body, so a
  spin or a lean happens around the planted foot.

## Preset animations

All 26 examples are re-authored with the romaker-animator protocol (reference videos, pro calibration, overlap,
amplitude) and finished with the smoother; each must pass the checker.

## Left to the builder

Exact styling, control widgets, the starter effects' look, the frame sheet layout, details of the Studio script.
