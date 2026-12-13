# Mesh Flip

**What it is**: six untextured **mesh templates for the decal mesh-flipbook technique** (folder `MeshFlipbooks`),
by "narchiest" (Readme script: "These meshflipbook templates were created by narchiest … comes with a tutorial on
youtube"). Element: other (shape library for slashes, wind and orbs). Skill type: technique demo (asset pack).

Source: `tables/effects/Mesh Flip.md`, `dumps/effects/Mesh Flip.txt`, `dumps/effects/Mesh Flip.scripts/00_MeshFlipbooks_Readme.lua`
(2 comment lines, no code). 6 MeshParts, Plastic, no TextureID, no emitters, no timing.

## Layer table (the templates)

| mesh | id | size (studs) | shape it gives | use |
|---|---|---|---|---|
| Sphere | 77656265964473 | 9.3 × 9.3 × 9.3 | ball | orb, charge, explosion core |
| SolidCyl | 123864349666388 | 10.3 cube bounds | solid cylinder | pillar, beam column, ground burst |
| airwave1 | 136867373491158 | 10.8 × 3.9 × 10.9 | low ring/cone | wind ring, dash or jump puff |
| airwave2 | 122611281347123 | 12.4 × 4.6 × 12.6 | taller ring/cone | wind ring, shockwave |
| slash360 | 131082519993791 | 21.1 × 2.0 × 21.1 | full flat ring | spin slash, 360° sweep |
| 180 | 90028226415299 | 9.7 × 1.2 × 12.5 | half arc | single slash crescent |

Reuse: airwave1 is also in Red Cube and Star Struck; airwave2 in Red Cube. These are the shapes the pros reuse.

## The technique (how these meshes are meant to be used)

1. Put the mesh on a Part (or as SpecialMesh FileMesh) and add a **Decal**; the decal draws through the mesh UVs.
2. Prepare a frame sequence (12–24 images) drawn in the mesh's UV space (e.g. a slash streak that travels
   along the arc in UV U).
3. Swap the decal texture per frame (12–18 fps), or with VFX Forge set `FlipbookTextures` + duration (see
   `Mesh Flipbook.md`, which is the working example).
4. Tween Size/CFrame Start → End at the same time (grow ×1.5–1.7, spin on Y for wind) and fade the decal.

The UV layout of each mesh is not visible in the dump (no MeshData decode); check in Studio before drawing frames.

## Timing

None (static templates).

## Why it is good

- **Silhouette**: the six shapes cover nearly every melee/AoE need: arc, full ring, wind cone, ball, column.
- Flat meshes (1.2–2 studs tall) read as sharp slashes from the side; airwaves add a third dimension that
  a flat texture lacks.

## Weak or risky

- No textures, no frames, no settings: only geometry. The tutorial is external (YouTube, not in the file).
- Hardcoded mesh ids (owner may need to re-upload).
- Material Plastic, Transparency 0: must be changed (Neon or ForceField, transparency, CastShadow off) before use.

## Reusable rules

- Slash crescent: half-arc mesh about 10 × 1.2 × 12.5 studs; full spin: ring 21 × 2 × 21.
- Wind ring: cone/ring mesh ~11 × 4 × 11, spin on Y, grow ×1.6, transparency 0.9 → 1.
- Decal mesh flipbook: 12–24 frames, 12–18 fps, drawn in the mesh's UV space; one shared mesh, many frame sets.
- Always CastShadow off, CanCollide/CanQuery/CanTouch off, Anchored, Material Neon or a decal on transparent Part.

## Library card

- description: "Six blank meshes for the decal mesh-flipbook technique by narchiest: sphere, solid cylinder, two wind rings, a 360° slash ring and a 180° slash arc."
- tags: mesh, mesh flipbook, template, slash mesh, wind ring, sphere, technique, asset pack
