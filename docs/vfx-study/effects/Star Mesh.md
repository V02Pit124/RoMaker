# Star Mesh

**What it is**: a single flat **star-shaped MeshPart** (Model `star`, MeshPart `Plane`, mesh 72165138651087),
1 × 0.1 × 1 studs, Material Neon, imported from Blender/FBX (`RBX_ReimportId` attribute). Element:
star/sparkle. Skill type: technique demo (asset: one mesh).

Source: `tables/effects/Star Mesh.md`, `dumps/effects/Star Mesh.txt` (18 lines). No emitters, no texture, no
script, no timing.

## Layer table

| layer | what | start s | dur s | texture / mesh | why |
|---|---|---|---|---|---|
| mesh | star plane 1 × 0.1 × 1, Neon, colour #a3a2a5 (default grey) | — | — | mesh 72165138651087 | a real 3D star outline for sparkles that must look solid from the side |

## Timing

None.

## How to use it (technique)

A Neon mesh star is the 3D counterpart of a star particle texture:

1. Clone, Anchored, CanCollide/CanQuery/CanTouch off, CastShadow off.
2. Colour it (Neon makes `Color` the glow colour): yellow #ffe65c or white with a coloured PointLight.
3. Pop: Size 0 → 1.2× over 0.08 s (Back Out), then spin on the face normal 180–360 °/s, then shrink to 0 over
   0.3 s and Transparency 0 → 1.
4. Several at once: 3–8 stars at random offsets 1–3 studs, each with a 0–0.1 s delay, for a "star struck"
   or hit-confirm sparkle. A ParticleEmitter cannot do this with a mesh, so use TweenService or a part-particle
   plugin.

## Why it is good

- **Silhouette**: a hard-edged star reads at any distance, also edge-on (0.1 thick), unlike a camera-facing
  sprite.
- Tiny: one mesh, no texture to upload.

## Weak or risky

- Only the geometry; colour is the default grey, no material tuning, no animation.
- Hardcoded mesh id (may need re-upload).
- Many mesh stars per hit (each a Part) cost more than particles; keep ≤ 8 per burst.

## Reusable rules

- Mesh sparkle: Neon star 1 × 0.1 × 1, pop 0 → 1.2× in 0.08 s, spin 180–360 °/s, shrink + fade over 0.3 s.
- 3–8 stars per burst, random offset 1–3 studs, staggered 0–0.1 s.
- Neon parts glow with bloom; pair with a PointLight (Brightness 2–5, Range 6–10) for colour spill.

## Library card

- description: "One flat Neon star mesh (1 × 0.1 × 1 studs) for 3D sparkle and hit-confirm stars that stay solid from every angle."
- tags: star, mesh, sparkle, neon, hit confirm, asset, cartoon
