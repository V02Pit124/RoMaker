# Phoenix Flames

## 1. What it is
Element: **fire** (stylized "phoenix" flame, with a cyan birth turning to orange and dying to near-black). Skill type:
**technique demo**, a flame burst study. The file contains two copies, `Flame Color Practice` (vertical) and
`Flame Color Practice Horizontal`. Each has the same 22–23 ParticleEmitters, 12 **Eclipse mesh-particle** Parts
(`Part "Mesh"` with Color, Drag, Lifetime, Rate and Size attributes plus SpecialMesh flipbook decals) and a PointLight.
Values are authored with VFX Forge (`ForgePropMods_*` attributes).

## 2. Layer table (one copy)
| layer | what it is | start s | duration s | texture | why it is there |
|---|---|---|---|---|---|
| core flames ×6 | main + 2nd particles: Fire45 ×10 and Greyscale Flame Burst ×7 ×2, life **0.15**, size up to 3–5, speed 45–85, drag 10–14, **accel Y +800 / +1000**, VelPar squash ramp 0→1, flipbook 16–24 fps. Ramp **#ffffff→#72ffdb→#00ffe6→#ff5f39→#230300**, LE 0, Br 15 | 0 | EmitDuration 0.4 | Fire45, Greyscale Flame Burst (ids in the table) | fast upward flame licks |
| mesh flames ×12 | Eclipse mesh particles on mesh 81705790953891 (scale 1×1×0.6 and 1.33×1.33×0.8) and 6553023590. Decal flipbooks Impact559 / Impact471 (102823480566824, 137241157403955, 15333806932, 131717094363954, 10357935135…). Same 5-key ramp, Drag 10–20, life 0.1–0.2, Rate 6–20, EmitDuration 0.4–0.5 | 0 | 0.5 | see left | 3D flame tongues that have volume |
| glow | Blurred Spec 35, size 10, transparency 0.9→1, LE 1 Br 5, ramp #d6bdff→#f36b42→#440e02→#221041, ZOffset 4 | 0 | 0.5 | 13580351149 | a soft heat halo in front |
| glow / star | Chromatic Erica Star Shine #44df8c, 2x2 loop, WorldUp, squash 0.2 | 0 | 0.5 | 11337923897 | a chromatic glint (horizontal copy has none) |
| sparks ×5 | OffCentered Spec 52 (×1 during 0.5 s, then ×10 at **delay 0.5**), speed 65–120, drag 15, accel Y +50, life 0.3–1.2. Two ramps: #d6bdff→#f36b42→#440e02→#221041 and #d2ffd1→#4cf3c6→#033f23→#0d3a13; uuu speedline speed 50–100 VelPar | 0 / 0.5 | 0.3–1.2 | 81313628452707, 139759525446558 | embers. The late batch is the dying burst |
| smoke ×6 | Low Res 8x8 Smoke #230402, Dark Grey Smoke 2, Stylized Smoke5, Smoke5, Smoke Debris (#100705/#120201). Transparency **0.68–0.93 → 1** (faint), LE 0 Br 1, speed 50–160, drag 10–15, accel Y +50…+150, life 0.3–2, ZOffset −2. Batches: 1–2 during 0.5 s, then **×12 at delay 0.4** | 0 / 0.4 | 0.3–2 | 16503748507, 11627083142, 11842590711, 16867352057, 86109448692591 | dark smoke rising behind the fire |
| ground/shockwave ×3 | Wind5 (#000000), Wind26, Smokey Shockwave, VelPerp, size up to 18, life 0.2–0.4 | 0 | 0.5 | 102374151967894, 107577948223334, 12318427672 | a pressure ring at the base, with a black copy for contrast |
| debris | Part/Copy #000000, WorldUp, speed 50–100, squash ramp | 0 | 0.5 | 137375810778410 | dark streaks |
| light | PointLight #ff5a0e, Range 15, Brightness 3 (vertical) / 0 (horizontal), driven by RayValues | 0 | about 0.5 | — | orange light spill |

## 3. Timing
- There is no script. Forge `EmitDuration` drives it: flames and meshes emit for 0.4–0.5 s, then the delayed batches follow.
- **0.0–0.4 s**: flame licks at 0.15 s life, meshes at 0.1–0.2 s life (rates 6–120/s), so there is constant churn.
- **0.4 s**: smoke batch ×12 ×3 emitters (life 0.4–2).
- **0.5 s**: ember batch ×10 ×2 (life 0.6–1.2).
- Tail to about 2.5 s (smoke life up to 2 s).
- The peak is around 0.1–0.3 s while the flames are densest. There is no single impact frame. No shake and no sound.

## 4. Why it is good
- **Colour ramp**: the 5-key ramp white → mint #72ffdb → cyan #00ffe6 (24 %) → orange #ff5f39 (78 %) → near-black #230300.
  It is a "hotter than hot" cyan birth that cools through orange to soot. That is what makes it look like a phoenix rather
  than a campfire.
- **Value**: the fire stays LE 0 with Br 15, so the colours stay readable on bright backgrounds. The smoke is **very dark
  (#100705) and very faint (0.68–0.93 transparency)**, so it frames the fire without hiding it.
- **Speed**: accel Y +800…+1000 with drag 10–14 and life 0.15 gives short, snappy licks that shoot up and stop. Fire reads
  as fast.
- **Transparency shape**: the flames stay opaque to about 45 % of their life (0 → 0.06), then dissolve quickly to 1. The
  edges hold and then break up.
- **Layer sequence**: flames 0–0.4 s → smoke batch at 0.4 → ember batch at 0.5. That staggered follow-through gives a
  natural decay.
- **3D**: mesh particles add volume that flat cards can't.

## 5. Weak or risky
- Rate-driven: rates of 45–120/s on many emitters for 0.4–0.5 s, plus a burst sum of 235 per copy. Each copy is about 300+
  spawns, which is fine for a single cast but not for a looping aura.
- It needs the **Eclipse** mesh-particle runtime (`EclipseMeshTextureId` attributes) for the 12 mesh flames. Forge prop
  mods are encoded (binary blobs), so the exact size and transparency curves of those are not readable here.
- The PointLight in the horizontal copy has Brightness 0 (dead).
- The flipbook ids are probably custom uploads, so expect a re-upload.

## 6. Reusable rules
- **Phoenix ramp**: #ffffff (0) → #72ffdb (0.10) → #00ffe6 (0.24) → #ff5f39 (0.78) → #230300 (1).
- **Flame lick**: life 0.15, speed 45–85, drag 10–14, accel Y +800…+1000, VelPar, squash 0 → 1 over life, size 1.5–5, LE 0,
  Br 15, a 16–24 fps flipbook. Emit at Rate 45–60 for 0.4 s.
- **Fire transparency**: hold 0 to about 0.45 of life, then 0.06 → 0.15 (0.58) → 0.59 (0.70) → 1.
- **Back smoke**: #100705, transparency 0.75–0.93 → 1, LE 0, Br 1, speed 80–160, drag 15, accel Y +50, life 1–2, ZOffset −2.
  Batch ×12 at +0.4 s.
- **Late embers**: ×10 at +0.5 s, speed 65–120, drag 15, accel Y +50, life 0.6–1.2, size 1, with a warm ramp ending in a
  dark purple (#221041).

## 7. Library card
- description: "Stylized phoenix flame burst: fast upward flame licks and 3D mesh flames on a white-to-cyan-to-orange-to-soot ramp, faint dark back smoke at +0.4 s and a late ember burst at +0.5 s, in vertical and horizontal versions."
- tags: fire, flame, phoenix, cyan-fire, color-ramp, mesh-particles, embers, smoke, eclipse, stylized
