# Mesh Pack

**What it is**: a library of **25 VFX meshes** (Folder `MeshPack`, every MeshPart named `Mesh`), all Material
Neon, white, Transparency 0.9, Anchored, no texture. Element: other (shape library for impacts, rings, pillars,
spirals). Skill type: technique demo (asset pack).

Source: `tables/effects/Mesh Pack.md`, `dumps/effects/Mesh Pack.txt`. 25 MeshParts, no attributes, no emitters, no
scripts. Names are all "Mesh", so the shapes are known only from their bounding boxes.

## Layer table (grouped by bounding box)

| group | count | sizes (studs) | ids (examples) | likely shape / use |
|---|---|---|---|---|
| exact 10-stud cubes (normalised) | 6 | 10 × 10 × 10 | 128307900660919, 90151310504885, 95019363975625, 109653656002288, 117347829898773, 101759444694586 | spheres, spiky balls, swirl shells (explosion cores, auras) |
| near-round, irregular | 12 | 8–17.5 per side (e.g. 11.84 × 14.04 × 11.97, 13.58 × 12.81 × 13.77, 17.49 × 17.45 × 16.48) | 77989602825420, 79354175032446, 136533872330775, 102470267627424 | irregular bursts, crowns, spiky shells |
| tall | 2 | 10 × 19.75 × 10; 8.38 × 14.64 × 8.17 | 88233835968857, 112724324039362 | pillars, tornado/spiral columns |
| flat / ring | 5 | 20.66 × 4.31 × 21.63; 21.84 × 4.3 × 21.51; 10 × 2.75 × 10; 12.62 × 5.32 × 12.47; 17.63 × 11.37 × 19.02 | 99300490107593, 126799710820004, 93275700630678, 111460667532043, 113725566783994 | shockwave rings, ground waves, crescent sweeps |

Reuse across the studied library (same mesh ids): **22 of the 25 are used in Red Cube**; 113725566783994,
119622513058728 and 134194946702958 in Jaxelos Explosion; 126799710820004 and 102470267627424 in Pure Love Beam;
102470267627424 also in Clorinde Skill and Mesh Flipbook (as the 0.1 s Highlight flash mesh). So this pack is
the mesh kit behind several of the best effects in the library.

## Timing

None (static). The meshes get their timing from the effect that uses them (see Red Cube, Jaxelos Explosion).

## How to use it (technique)

Neon mesh shells: a white Neon MeshPart at high transparency (0.9 here) renders as a soft glowing shape; set
`Color` for the glow colour. Typical life in the effects that reuse them: scale ×1.5–2 from Start to End, spin
on Y (random start 0–360°), transparency 0.7–0.9 → 1 over 0.1–1 s with ease-out.

## Why it is good

- Covers the shell shapes particles cannot: rings that read from the side, real 3D spikes, columns.
- Already proven in other studied effects (same ids), so the shapes are known to work.
- Transparency 0.9 Neon default = safe starting value (glow without hiding the character).

## Weak or risky

- No names: a builder must open each mesh in Studio to see the shape (screenshot sheet recommended).
- 25 hardcoded mesh ids (re-upload may be needed). Several are large (up to 21.8 studs wide) and must be scaled.
- Neon + bloom: stacking 3+ shells at transparency < 0.7 whites out the screen.

## Reusable rules

- Neon shell: Transparency 0.9 → 1, Color = effect hue, grow ×1.5–2, life 0.1–0.6 s, ease-out.
- Rings: flat mesh ~21 × 4 × 21 at ground level, grow ×1.5, random Y rotation.
- Pillars: tall mesh ~10 × 20 × 10 (88233835968857); for a beam, collapse X/Z to 0 at the end (easeInExpo, see Mesh Flipbook).
- Impact flash: the biggest shell + Highlight for 0.1 s (Mesh Flipbook pattern).
- Never more than 3 overlapping Neon shells under transparency 0.7.

## Library card

- description: "25 unnamed white Neon VFX meshes (spheres, spiky shells, rings, pillars) at transparency 0.9 — the shared mesh kit reused by Red Cube, Jaxelos Explosion, Pure Love Beam and Clorinde Skill."
- tags: mesh, neon, shockwave ring, pillar, shell, impact, asset pack, library
