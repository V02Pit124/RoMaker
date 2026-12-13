# Debris Decals

**What it is**: a texture library, not an effect: 55 Parts in one Folder, each with one Decal on the Top face (Face 1). Decal names show the content: `Smoke29` (21), `Debris1` (5), `Decal` (28), `Images/bullets_impact_sheet` (1). Element: impact (debris, smoke, cracks). Skill type: technique demo (asset pack).

Source: `tables/effects/Debris Decals.md`, `dumps/effects/Debris Decals.txt`. 55 Decals, 55 Parts, no particles, no script.

## Layer table

| group | count | example texture ids | likely use |
|---|---|---|---|
| Smoke29 | 21 | 116945383163655, 110354087655956, 74813863174894, 126010097889166 | smoke sprites / smoke flipbook sheets for ParticleEmitters |
| Debris1 | 5 | 103014250318892, 84698203744219, 75799253135286, 138474040838813, 111017556181531 | rock/debris chunk sprites |
| bullets_impact_sheet | 1 | 107434351268331 | a bullet-impact flipbook sheet (hit sparks/dust) |
| Decal (unnamed) | 28 | 126136354078446, 124227150735071, 104748043759572 … | mixed (cracks, scorch marks, debris); content not visible from the data |

All decals: transparency 0, UV 1×1, Face 1 (top). Whether a texture is a single sprite or a 2x2/4x4/8x8 sheet is **not known** from the dump; check each in Studio.

## Timing

None (static library).

## Why it is good

- One place to pick smoke and debris sprites; the names tell the type.
- The decals on part tops act as a preview board: put the folder in a place and look from above.

## Weak or risky

- 55 third-party texture ids; licences and moderation status unknown.
- 28 decals have no useful name; someone has to look and rename.
- Not usable as is: each texture must go into a ParticleEmitter (with the right flipbook layout) or a ground decal.

## Reusable rules

- Ground scorch/crack: a Decal (or a flat Part with a decal) on Face Top, transparency 0 → 1 over 2–7 s (compare Jaxelos Explosion "Basic crack": size 100, life 7).
- Smoke sprites from sheets: set the flipbook layout to match the sheet (4x4 is the most common in this study); OneShot plays the sheet once over the particle lifetime, so the fps value does not matter (most files leave it at 1).
- Debris sprites: VelPar or random rotation, speed 20–60, Acceleration (0, −30…−200, 0), life 0.5–2.

## Library card

- description: "Texture board of 55 decals: 21 smoke sprites, 5 rock-debris sprites, a bullet-impact sheet and 28 unnamed crack/debris textures for building impacts."
- tags: textures, debris, smoke, decals, impact, crack, library, sprites
