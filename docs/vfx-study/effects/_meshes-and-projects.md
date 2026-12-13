# Meshes and project files (library/vfx/Open Source Effects + _projects)

Group G study, 2026-12-04. Read from the file bytes only (OBJ text, FBX binary parsed with a small
Node reader, ZVFX/forgelib JSON chunks, the rbxm dump). Blender was not opened; `.blend` files were
only scanned for datablock names.

---

## Meshes

### Mesh Flipbook Slash.obj (112 KB)

- Header `# ZonitoVisuals Mesh Flipbook`, one object `Mesh flipbook_0001` (only frame 1 of a mesh
  flipbook was exported, so it is one static mesh, not a sequence).
- **780 vertices, 780 UVs, 780 normals, 1344 triangles**, no material/`mtllib`.
- Two sheets of 390 verts / 672 tris each = (14+1) x (25+1) grid, which matches the ZVFX source
  `rings 14, segments 25` with `faces: front + back` (two-sided).
- **Bounds** (OBJ units): X 0 … 0.998, Y −1 … 1, Z −0.445 … 0.445 → 1.0 x 2.0 x 0.89. Shape: a 180°
  half-moon blade on a radius-1 sphere, pinched to points at the poles (0, ±1, 0) (`taperStart/End
  0.35`, `sharpness 1`, blade `thickness 0.42`).
- **UV layout**: U 0 … 0.88 in 15 eased steps (0, 0.067, 0.140 … 0.876, 0.88 — denser near the
  edge), V 0 … 1 in 26 even steps of 0.04. UV preset "vertical" with `bladeInset 12`, so the blade
  runs along V. This is the space `Mesh Slash Frames_5x5` is drawn in.
- **Use**: import as MeshPart (scale up ~8–15 studs tall), Decal on it with the Mesh Slash Frames
  texture stepped per frame. A tilted crescent slash shell around the character (swing arc).
- **Risk**: it needs an upload (no asset id). One-frame export only — the flipbook motion has to come
  from the texture (and from tweening CFrame/Size), not from swapping meshes.

### Stylized Wind Mesh 3 / Var1 / Var2 / Var3 (.fbx, 58–71 KB)

All four: binary FBX 7.7 (FBX SDK 2020.3.7), `UnitScaleFactor 100` (cm), Z-up (`UpAxis 2`), no
materials, no textures, no animation curves. Vertex colours exist but are all (1,1,1,1) (unused).
UVs: one layer "Texture", by-vertex, a **26 (U) x 36 (V) grid** over the full 0–1 square
(U step 0.04, V step 1/35).

| Mesh | Models | Verts | Tris | Bounds (cm, X x Y x Z) | Radius in XY |
|---|---|---|---|---|---|
| Stylized Wind Mesh 3 | 2 (`Mesh`, `Mesh_1`) | 936 + 936 | 1750 + 1750 | 95.5 x 95.4 x 24.7 | 22.6 – 47.8 |
| Stylized Wind Mesh Var1 | 1 | 1872 | 3500 | 105.7 x 105.7 x 26.8 | 24.8 – 54.5 |
| Stylized Wind Mesh Var2 | 1 | 1872 | 3500 | 104.8 x 106.0 x 27.5 | 25.7 – 55.8 |
| Stylized Wind Mesh Var3 | 1 | 1872 | 3500 | 103.2 x 97.1 x 27.6 | 22.0 – 54.9 |

- **Shape**: a hollow spiral band / swirl ring lying flat (≈1 m wide, 25 cm tall, hole ≈45 cm wide)
  — a wind vortex ring. Each file has **two layers** of the 26x36 grid (separate models in Mesh 3,
  merged in the Vars). The two layers face the same way (normal dot 0.9995) but sit up to 8.5–9.5 cm
  apart, so it is a doubled band for depth/parallax, not a back-face copy.
- **UV**: the whole 0–1 square is used, so the 6x5 Stylized Wind sheets are drawn in this UV space
  (bands that touch the top and bottom of each cell wrap around the ring).
- **Pairing**: four wind meshes, four wind sheets (Stylized Wind, Var1, Var2, Var3). The exact pairs
  are not written anywhere; by name, Mesh 3 ↔ Stylized Wind and VarN ↔ Stylized Wind VarN (unverified).
- **Use**: dash wind ring, jump/landing swirl, tornado layer, charge vortex. Spin on Y (VFX Forge
  setup gives a random start rotation ±360°) and grow ×1.64 over 1 s while fading.
- **Risk**: 3500 tris per ring is fine for one, heavy if spammed (10 rings = 35k tris). Needs upload.

---

## Project files (_projects)

### VFX Forge Preview Setup.rbxm (7.7 KB) — dump `docs/vfx-study/dumps/projects/VFX Forge Preview Setup.txt`

- Classes: Folder 1, Model 4, Part 8, SpecialMesh 8, Decal 8. Folder `StylizedWindMesh` with
  `StylizedWindMesh1..4`, one per wind mesh. No scripts (it is data for the VFX Forge plugin).
- Each model: Part **Start** and Part **End** at the same CFrame (keyframe pair):
  - Start: Size 20x10x20, Transparency 0.95, Material Ground; SpecialMesh FileMesh Scale
    (0.25, 0.5, 0.25); Decal on Face 2 (Back).
  - End: Size 32.8x16.4x32.8, Transparency 1; SpecialMesh Scale (0.41, 0.82, 0.41); Decal Face 5
    (Front). So the ring grows **×1.64** and fades 0.95 → 1 over the effect.
  - Mesh ids: 70589970842417, 80852034395152, 129859058708185, 88733702014751 (hardcoded, owner's
    re-upload may be needed).
- Model attributes (VFX Forge format): `EffectDuration 1–1 s`, `EmitCount 1`, `EmitDelay 0`,
  `EmitDuration 0`, `DestroyDelay 0`, `MinInitRot (0, −360, 0)` / `MaxInitRot (0, 360, 0)` (random
  Y spin start), `Part_RotSpeed_Start/End 1`. Curves `Mesh_Scale_Curve`, `Part_RotSpeed_Curve`,
  `Part_Transparency_Curve` decode (float32) to `0, 1, 0.215, 0.39, 0.355, 0, 1` — looks like a
  bezier ease-out (fast in, slow out); `Part_Size_Curve` to `0, 1, 0, 0.102, 0.064, 0.139, 1`.
  The exact curve format is VFX Forge's own; my reading of it is a guess. The dump truncates the
  attribute strings, so not every value is visible.
- Start Decals carry `FlipbookEnabled = true` and `FlipbookTextures` = a list of float64 ids, one
  image **per frame**: model 1 has real asset ids (125804923618071, 106939157331380, … ≥ 20 visible,
  probably 30); models 2–4 hold placeholder numbers 212…, 242…, 272… (consecutive blocks of 30) —
  i.e. those frames were never uploaded. Decal also exposes `UVOffset (0,0)` and `UVScale (1,1)`, so
  the UV-stepping alternative is available on Decals.
- **Lesson**: the proven way to play a mesh flipbook here is **one uploaded image per frame, swapped
  on a Decal**, 30 frames in 1 s, while the part scales ×1.64 and spins. That costs 30 uploads per
  variant; UV stepping a single 6x5 sheet (`UVScale 1/6, 1/5`) needs only one.

### Mesh slash project.zvfx (10.9 KB)

- Format: `ZVFXBIN2` + uint32 length + JSON (`"format": "ZVStudioProject", version 2`) — the
  ZonitoVisuals studio. Project "4x4 flipbook", 1024², **24 fps**, duration 3 s, work area 0–1 s,
  linear colour, transparent background.
- Texture layers: two white ellipse solids.
  - Layer "Solid 1 copy": 4 **wipe-cells** effects (cellular erosion; frequency 6/3/6/6, completion
    47.3/60/22.7/22.7, aspect 1/0.26, grad 10/4/8/8 at angles 0/−55.3/181.8/87.2), emboss (angle
    107, radius 20, amount 0.4), 2x FXAA. Keyframes: one wipe's completion 60 → 60 (hold to 0.35 s)
    → 90 at 1 s, its centreY 50 → 92; a transform y 382 → −12.
  - Layer "Solid 1": linear-wipe 19.3 % at 90°, fill **#474747** (the grey shadow band), same 4
    wipe-cells with other seeds.
- Mesh section: `shape "slash"`, radius 1, height 2, width 2, depth 0.89, segments 25, rings 14,
  arc 180°, thickness 0.42, taper 0.35/0.35, UV preset "vertical", bladeInset 12, front + back faces;
  mesh flipbook duration 1 s at 20 fps.
- **Output**: `Mesh Flipbook Slash.obj` (geometry matches exactly) + `Mesh Slash Frames_5x5` (23
  frames, 24 fps).
- **Lesson**: the shadow band is just a second copy of the shape filled dark grey and wiped 19 %
  — a cheap way to give a white slash a readable underside.

### Fire template.zvfx (6.7 KB)

- Same ZVFX format. Project "4x4 flipbook", 1024², **16 fps**, work area 0–1 s (= 16 frames = a
  4x4 sheet).
- One white ellipse solid "Effect source" with: **fire-shape** (lens tongues: count 7, base width 360,
  body 520, widest at 57 %, taper 8, rotation −16 ± 4.3, loop period 1, `topExit` with exit
  acceleration 65, fadeShrink on, seed 184), two **wave-warps** (height ±5, width 252, ±45°),
  **gradient-ramp** white → black (perceptual, scatter 0.5), **outline** white 6.6 px, **glow**
  bloom (threshold 0.84, radius 129, intensity 2.5, exposure −0.8, screen). Keyframes: maxSize
  11 → 524.3 and minSize 235.4 → 748.7 over 0–1 s (the flame grows through the loop).
- Its mesh section (cylinder, radius 1, height 2, 180° arc, taper 0.58, **twist 810°**, 60 fps, 2 s)
  is not used by the texture; it is a twisted half-cylinder for a spiral fire mesh.
- **Link**: Fire Blob / Fire Puff / Toon Flame / Leaf Flame / Splash Curl look like this template's
  output (outlined grey-gradient toon shapes, 4x4, 1024²).

### 2 strange slashes.forgelib (27.8 KB)

- Format `FVB1` with chunks META, PACK (zstd JSON) and two BLOBs (`VFP1` containers with DOC JSON,
  NODE, SNAP thumbnail = 256x256 RGBA zstd, FOLD). VFX Forge plugin 3.0.0 share pack "Shared assets",
  2 projects, both **Sprite**, **24 frames at 24 fps**, no mesh.
- Shared node stack (stage ids): `gradient-noise` (Multiply, contrast 300, inverted, detail 6) →
  `flow-noise` (advection 50, contrast 125, rotation 16.7°) → `gradient-fill` (light grey ramp
  #D4D4DA → #C5C5C9) → `uv-noise-displace` (Push, roughness 48, animated strength) → `uv-ripple`
  (animated centre) → round `mask` (softness 50) → `outline` (width 0.5) → **`flow-erode`** (scale
  20, stretch 208, detail 45, softness 73, animated progress + turbulence). Mask stack: **crescent**
  (size 60, softness 3, animated cut offset, opacity, rotation, size).
  - "strange noised slash project": the noises on, gradient-fill and outline off (empty snapshot).
  - "strange slash project": noises off, gradient-fill + outline on. Its snapshot is a thin zig-zag
    crescent — the same art as `Crescent Wave_5x5` (preview saved as
    `previews/_forgelib_2-strange-slashes_snapshots.png`).
- **Lesson**: a stylised slash flipbook = crescent mask (animated rotation + cut offset) × flat grey
  fill × UV noise displace, then a flow-erode to break it into zig-zag shards at the end.
- Can only be opened with the VFX Forge plugin in Studio (lead's job); nothing here runs on its own.

### Blender files (not opened; datablock names scanned)

| File | Size | Blender | What it holds (from ID names) |
|---|---|---|---|
| Gun Fight.blend | 7.2 MB | 4.0 | R6 rigs (Torso, HumanoidRootPart, 4 Armatures), gun models (OverhaulGun1 with diff/spec/normal maps), cameras (Camera, CamPart), Rbx Animations add-on panels, 17 actions ("punch", "that one guy", "another cool guy", "last cool guy", gun actions), a "Dots Stroke" grease-pencil/line-art material. A gunfight animation scene. |
| Practice 2.blend | 5.2 MB | 4.0.1 | R6 rig (Head, LeftArm, LeftLeg, …), accessory handles (Handle1–7), a character mesh "wanderer vampire slayor", 1 action. Character/pose practice. |
| Practice.blend | 4.3 MB | 4.0.1 | R6 rig (MainRig, Armature), handles, camera with actions (Camera, LeftLegAction, PlaneAction). Animation practice with a camera move. |
| Swing Slash.blend | 10.6 MB | 4.0.5 | R6 rig + "RIG" scene, knife/dagger models (KnifePacks, Dagger), CamPart + FovPart (Roblox camera/FOV export), 11 actions, collections DESIGNS/KNIFE/SKYLOOG. A sword/knife swing animation with camera work — the animation a slash VFX is timed to. |

All four use R6 part names (no `UpperArm`), so they are compatible with the owner's R6-only rule. They
are animation sources, not VFX: no flipbook renders inside them were found by name.
