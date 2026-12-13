# Lava Mesh Wall

**What it is**: a VFX Forge mesh-flipbook template: one wall-shaped mesh with an animated yellow decal flipbook (≥15 frames) that plays for 1.5 s. Element: fire (lava). Skill type: technique demo (wall/barrier template).

Source: `tables/effects/Lava Mesh Wall.md`, `dumps/effects/Lava Mesh Wall.txt`. 1 model (`DecalMesh`), Start/End parts, 2 SpecialMeshes, 2 Decals. No particles, no script.

## Layer table

| layer | what it is | start s | dur s | asset | why |
|---|---|---|---|---|---|
| wall | `DecalMesh` Start/End parts 0.4 × 0.1 × 0.2, SpecialMesh scale (0.1, 0.1, 0.5), Decal Face 5, colour **#ffff00**, EmissiveStrength 1, transparency 0 | 0 | **1.5** (EffectDuration 1.5) | mesh 139521402048474; first frames 120925754251141, 72393182145229, 114606136694974, 139089274798863 (≥15) | animated lava sheet on a wall mesh; yellow tint × texture gives the lava colour |

## Timing

- `EffectDuration 1.5` on the model. Start and End are identical (same CFrame, size, mesh scale), so the wall does not grow; only the flipbook plays.
- Frame count and fps unknown (attribute cut in the dump).
- Colour over time is in a binary `Color_Curve` (not decoded here).

## Why it is good

- **Mesh + decal flipbook**: a frame-animated lava texture wrapped on a wall mesh; the wall shape stays crisp, the surface flows.
- **Decal colour #ffff00 with EmissiveStrength 1**: tints the frames hot yellow and keeps them bright in shadow.
- Cheap at runtime: 1 mesh, 1 decal swap per frame.

## Weak or risky

- Needs the VFX Forge runtime to swap frames; static without it.
- The mesh scale is tiny (template); scale it up and check UV stretching.
- ≥15 third-party decal ids to re-upload.
- On its own it lacks heat: add embers and smoke (see `_pattern-impact.md` ember rule).

## Reusable rules

- Wall/barrier: a single mesh with a flipbook decal, EffectDuration 1.5 s, decal colour #ffff00 (lava) with EmissiveStrength 1.
- Add 2 extra layers for life: embers (speed 20–80, gravity +5 up, life 0.6–1.2) and dark smoke at the base (LE 0, life 1–2).
- Use Start = End for a looping surface; give End a bigger Y size for a wall that rises.

## Library card

- description: "VFX Forge mesh-flipbook template: a wall mesh with an animated yellow lava decal that plays for 1.5 s (needs the VFX Forge module and re-uploaded frames)."
- tags: lava, wall, barrier, fire, mesh-flipbook, template, VFX-Forge
