# Water Pack

## 1. What it is
Element: **water**. Skill type: **technique demo pack** with three sub-effects built on the **Part-Icles** plugin engine
(Part/MeshPart emitters configured by a `PartIcleProperties` Configuration plus event ModuleScripts):
- `BALLVFX`: a water-ball **projectile** (Bezier path, trail, splashes while flying, a big splash on finish).
- `VFX2`: a **geyser / AoE splash** (gravity droplets, splash sheets, mist, bouncing water chunks, camera shake).
- `VFX1`: a **downward slam splash** (`Meshdown` mesh, wind meshes, mesh-flipbook water).
It also ships an R6 KeyframeSequence "sky thing" (2.3 s) on an R6 rig.

## 2. Layer table
| layer | what it is | start s | duration s | texture / mesh | why it is there |
|---|---|---|---|---|---|
| core (projectile) | Part-Icles `VFXPart`, neon #0989cf, rides a Bezier: 0 → (-9,5,-23) via T0 (-4,0,6) and T1 (8,-3,-1), Duration 0.2 | 0 | 0.2 | — | S-curved water ball, about 25 studs in 0.2 s (about 125 studs/s) |
| trail | Trail on the projectile, life 0.2, width 1→0, #2155ff, Br 10 | 0 | 0.2 | 8187305308 | the water streak behind the ball |
| sparks (droplets) ×4 | fluid11, 15011456461, Sprite_012, image(2)(6): 5 each, speed 32–79, drag 10, size 0→2–3.8 (peak at 0.2)→0, TimeScale 0.86 | 0 | 0.4–0.8 | 12800352684, 79998832137235, 118811675581971, 100955378623032 | droplets shed while flying |
| mesh / sheets ×5 | 42, DONE, Water10, waterflipbook, Breaking Splash: 1 each, size 3–15, 4x4/8x8 flipbooks, Locked | 0 | 0.3–0.4 | 16877839414, 12689536456, 16865899680, 17510992903, 13795304468 | the body of the water ball |
| glow | Rainbow6 #79b5ff, transparency 1→0.81 (barely visible) | 0 | 0.4 | 78772401055219 | a faint sheen |
| core | realistic bubble 64 fps flipbook, size 4.4 | 0 | 0.5 | 84609799389129 | glassy bubble read |
| impact | EmitOnFinish/Breaking Splash, size 14.5→31.8 | 0.2 | 0.4 | 13795304468 | splash when the ball lands |
| mesh (VFX2) | `wind6`, `ater`, `ater3` Part-Icles meshes (8501563708, 119075613348711, 128408217404396) with a shared **16-frame mesh flipbook** (16 Decals), life 0.4–1 | 0 | 0.5–1 | decals 76942885291648 … 89535050084635 | the 3D splash crown |
| sparks (VFX2) ×4 | droplets: 5 each, speed 96–235, drag 5, accel Y −235 … −391, spread 45–90°, size 0→6–11→0 | 0 | 0.3–0.6 | same 4 droplet ids | parabolic droplet arcs |
| sheets (VFX2) ×4 | 42, DONE ×2, waterflipbook: size 15→43–55 | 0 | 0.4–0.7 | as above | the big splash silhouette |
| flash | "14" (0.1 s, size 13→48) and "68" (0.2 s, 9→33, LE 1) | 0 | 0.1–0.2 | 12386396405, 12402897209 | the impact frame |
| ground/shockwave | "31" white ring, VelPerp, size 0→40 | 0 | 0.4–0.7 | 18838828771 | ground ring |
| smoke | Stylized Smoke59 #8b8b8b LE 1 Br 1, transparency 1→0.8→1, speed 75–120, drag 7; Smoke PNG #545454 | 0 | 0.7–1.5 | 16867522149, 624634365 | mist after the splash |
| debris | `Debris` Part-Icles: 5 chunks, life 3, accel Y −170, Collision Bounce (bounciness 0.3, friction 0.2, spin 0.5), each with a trail and droplets (EmitDuration 0.6) | 0 | 3 | 8187305308 | water lumps that fall and bounce |
| debris (variant) | rockflip2 #8d8d8d ×9, stylized leaf #005500 ×6, smoke ×6 | 0 | 0.3–1.5 | 11353163220, 85858177391804 | a ground-debris version of the splash |
| mesh (VFX2/VFX1) | `redmesh2` (12070899434, 8×3×8, 1 s), `wind` (8089863097, 0.05–0.15 s), `Meshdown` (7430299023, 15×7×15, 0.6 s), `BrightFrontWind` (7211026250, ×2, drag 4, 17.6 fps) | 0 | 0.05–1 | — | the slam crown and wind |
| screen | `SCREENEFFECT` ImageLabel, life 0.15 | 0 | 0.15 | — | a screen flash on impact |

## 3. Timing
- No driver script. Everything uses EmitDelay 0. The event modules chain emits:
  - `BALLVFX` OnEmit → `shared.vfx.emit(workspace.BALLVFX.VFXPart)`, so it **re-emits itself** (a loop demo).
  - `ater` OnEmit → `workspace.VFX2.CameraShake`.
  - `Meshdown` OnEmit → `workspace.VFX.Winds2.CameraShake`. This path does not exist in the file, so the reference is broken.
- The `CameraShake` RayValue has no attributes in the dump, so the shake values are **unknown**.
- Life ladder: flash 0.1–0.2 s → sheets and droplets 0.3–0.6 s → mist 0.7–1.5 s → bouncing debris 3 s.
- Peak frame: t = 0–0.1 s (flash "14" at 0.1 s plus the sheets at full opacity).
- No sounds. Animation "sky thing": keyframes 0 → 2.3 s on R6 parts (Torso, Head, arms, legs), so it is R6-safe.

## 4. Why it is good
- **Silhouette**: one big 4x4 or 8x8 splash sheet (15→55 studs) gives the shape. 20 droplets per burst at speed 100–235 with
  gravity −235…−391 draw a crown of arcs around it.
- **Value**: water is almost all LE 0 with Br 10 at a single saturated blue (#277aff), so it reads as a liquid body and not
  as glow. Contrast comes from a white ring (#ffffff), grey mist (#8b8b8b at 0.8+ transparency) and a few LE −1 droplets.
- **Colour ramp**: there is barely a ramp. The colour stays flat blue and the sheets carry the detail. That is cheap, but
  it is also why it looks a little flat next to Water Wheel's white→navy ramp.
- **Timing**: droplet size goes 0 → peak at 20 % → 0 (pop and shrink). TimeScale 0.86 slows the droplets by about 14 % so
  they hang a bit. The mist outlives the splash by about 0.5 s (fast in, slow out).
- **Layering**: sheet + droplets + flash + ring + mist + bouncing chunks is a complete splash recipe.
- **Impact**: a 0.1 s flash (13→48 studs) and a 0.15 s screen flash.

## 5. Weak or risky
- It needs the **Part-Icles runtime** (56 ModuleScripts and `shared.vfx`). Without it, the meshes, debris and Bezier do nothing.
- `BALLVFX` OnEmit emits itself, which is an infinite loop in a real game. The VFX1 camera shake path is broken.
- About 134 burst particles plus 5 physics debris parts that do collision checks. Sheets up to 55 studs (p90 is 22.7).
- Each mesh emitter carries a 16-Decal flipbook, which is 16 texture loads per mesh type. Mesh and decal ids may be
  private (119075613348711, 128408217404396, the 7693…/8953… decals), so expect a re-upload.
- Three near-duplicate `Particles` sets (the leaf #005500 one looks like a leftover).

## 6. Reusable rules
- **Water droplet burst**: 3–4 textures × 5, speed 100–235, drag 5, accel Y −235 … −390, spread 45°, size 0 → 6–11 (peak at
  0.2) → 0, life 0.4–0.6, LE 0, Br 10, #277aff, TimeScale 0.86.
- **Splash sheet**: 1 particle, a 4x4 or 8x8 flipbook, size 15 → 43–55, transparency 0 until 0.5–0.8 and then → 1, life 0.4.
- **Mist**: #8b8b8b, LE 1, Br 1, transparency 1 → 0.8 → 1, size 4.5 → 14.7, speed 75–120, drag 7, life 0.7–1.0.
- **Impact flash**: 1 particle, life 0.1, size 13 → 48. Add a second one at 0.2 s with LE 1.
- **Bouncing water chunks**: life 3, gravity −170, bounciness 0.3, friction 0.2, each with a 0.2 s trail.
- **Water projectile**: a Bezier over 25 studs in 0.2 s, a trail with life 0.2, width 1→0, Br 10, and the splash on finish.

## 7. Library card
- description: "Three Part-Icles water demos: a curving water-ball projectile with trail and landing splash, a geyser splash with gravity droplets, mist and bouncing water chunks, and a downward slam splash with mesh-flipbook water."
- tags: water, splash, droplets, projectile, aoe, impact, mesh-flipbook, part-icles, stylized, blue
