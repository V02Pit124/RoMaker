# Domain Expansion Pop

**What it is**: a VFX Forge "mesh flipbook" template for a domain-expansion pop: a sphere mesh and a floor mesh, each with an animated decal flipbook (≥15 frames) and Start/End parts for the tween. Element: dark/shadow or buff (domain dome; colour set by the user). Skill type: ultimate (domain opening) — template only.

Source: `tables/effects/Domain Expansion Pop.md`, `dumps/effects/Domain Expansion Pop.txt`. 2 models, 4 parts, 4 SpecialMeshes, 4 Decals. No particles, no script. Attributes are VFX Forge format (`Color_Curve`, `FlipbookEnabled`, `FlipbookTextures` as packed float64 asset ids, `EffectDuration`, `Part_Transparency_*`).

## Layer table

| layer | what it is | start s | dur s | asset | why |
|---|---|---|---|---|---|
| dome | `Sphere`: Start/End parts (2 × 0.5 × 1 base, SpecialMesh scale 0.5), decal flipbook on Face 5, decal transparency 0, part transparency 1 → 1 | 0 | unknown (no EffectDuration on this model; VFX Forge default) | mesh 111038523557729; first frames 70922031530527, 90256148036564, 140488147598867 … (≥15) | animated "pop" shell; the mesh is invisible, only the decal shows |
| floor | `Floor`: Start/End parts 4.8 × 1.2 × 2.4, SpecialMesh scale 0.48, decal flipbook, decal transparency 1 (driven by the module) | 0 | **2** (EffectDuration 2) | mesh 99973030450016; first frames 88738156320692, 72452411450816 … (≥15) | ground splash/ring that lasts longer than the dome |

## Timing

- Only `EffectDuration 2` on the floor is known. Start and End parts share the same CFrame and size, so the tween is **not a scale-up**: the motion is the flipbook animation itself.
- The flipbook frame list is cut in the dump after 15 ids, so the full frame count and fps are unknown.
- No camera, sound or flash in the file.

## Why it is good

- **Mesh flipbook**: a decal flipbook on a custom mesh gives a hand-drawn, frame-by-frame dome pop that particles cannot give (3D shape + 2D animation).
- **Two parts, two durations**: the floor outlives the dome (2 s), a good "pop then linger" structure.
- **Invisible carrier**: parts at transparency 1, only the decal is seen; the mesh UVs do the shaping.

## Weak or risky

- Needs the VFX Forge EmitModule to animate decals and read `Color_Curve`; without it the decals are static.
- ≥30 decal frame ids from another creator; each one must be re-uploaded (a lot of uploads).
- Colour comes only from the `Color_Curve` attribute (binary); unreadable here.
- Template size (0.5-scale mesh) must be scaled for a real domain (30–60 studs).

## Reusable rules

- Domain pop structure: dome mesh flipbook (short) + floor mesh flipbook (EffectDuration 2 s).
- Use a decal flipbook on a mesh when you need a frame-drawn 3D shape; keep the carrier part at transparency 1.
- Same Start and End CFrame = "play in place"; use different End sizes only when the shape must grow.

## Library card

- description: "VFX Forge mesh-flipbook template for a domain expansion pop: an animated decal sphere and a 2 s floor splash (needs the VFX Forge module and re-uploaded frames)."
- tags: domain-expansion, mesh-flipbook, dome, floor, template, VFX-Forge, ultimate
