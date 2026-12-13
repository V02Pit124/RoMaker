# Color Orb

**What it is**: a colour-practice orb ("JaxColorPracticeOS"): a slowly breathing teal/maroon sphere with Highlight shells, rising shards, smoke at the base and curved beams. Element: buff/aura (magic orb). Skill type: technique demo (idle loop; a colour study).

Source: `tables/effects/Color Orb.md`, `dumps/effects/Color Orb.txt`. 44 emitters (34 rate-driven), 12 Beams, 3 sphere MeshParts with Highlights, no script.

## Palette (the point of the file)

| role | colour |
|---|---|
| main | teal #00755e / #009e7e, dark teal #03845f → #005139 |
| accent | maroon #5a1215 → rust #712e12 → gold #ba8407 |
| neutral | white #ffffff, black #000000, smoke greys #5b5b5b / #2b2b2b |
| odd one | blue #409cff lightning glow (rate 3, very small) |

Almost every layer exists in 3–4 copies: teal, maroon→gold, white, black. That is the colour rule this file teaches.

## Layer table

| layer | what it is | rate × life | texture id | why |
|---|---|---|---|---|
| sphere shells | 3 SmoothPlastic spheres (material 272) 11, 14.75, 15.5 studs with Highlight (fill black 0.95 + outline #ba620a; fill teal 0; fill maroon 0) | static | meshes 4933939180, 6553023590 | solid body; Highlight gives flat, clean colour and an outline |
| orb glows | Orb/1, 0.8, 9, 0.35, 7.4 (sizes 7–9, LE 0–1, Z −7.7 to −10.8 and +1) | 0.4–0.5 × 4–5 | 2065087237, 18765326355, 82195175019349, 15501861373, 88904091359499 | soft volume; big negative Z pushes them behind the shells |
| small orb | 5 glows size 0.1–1.55, Br 31–33.6, Z 3.2–15 | 0.4–0.5 × 4–5 | same | hot core drawn in front of everything |
| ground rings | Circle2, Fancy Shockwave, Simple Gapped, Shaded Chromatic Slash 3 (teal and maroon pairs), size −0.25 → 12.25, VelPerp | 0.35–0.75 × 5–8 | 16877839414, 110017652984281, 16924410706, 72770250491157 | slow ripples (rings spawn every 1.3–2.9 s) |
| rising haze | ParticleEmitter 4x4, size 0 → 15, LE 1 Br 0.22, Z −1.7/−1.95 | 0.75 × 7–8 | 96832035926358 | very faint big glow |
| specs | OffCentered Spec 84 ×4 colours, Sphere s360, speed 5–40 d8, size 4.88 → 0 | 1–2 × 4–6 | 13047163430 | floating particles around the orb |
| shards | Shards ×4 colours, VelPar, speed 1–12 d1.5, size 1.75 → 0, LE 0–0.75 Br 9 | 2–4 × 1–5 | 15989904878 | thin rising streaks |
| base smoke | Grey Smoke 3 / Style Smoke 27 (grey + teal + maroon), Disc s360, rate 13 + 2 | 2–13 × 2–3 | 91325491432915, 138304117919104 | ground haze; grey carries most of it |
| base specs | OffCentered Spec 84 ×4 on the disc | 0.1–1.1 × 4–6 | 13047163430 | sparkles at the base |
| beams | Beam81 (5 → 0.1 wide, Curve 6/7, TextureSpeed 0.25, LE 1 Br 10/2) ×3 colours + Beam83 (4 → 0.1, Br 0.25) ×3, two sets | static | 113083314207224, 86583175913235 | curved tendrils that taper to a point |

## Timing

- Pure loop, no script. Ring layers: life 5–8 with rate 0.35–0.75 → 2–6 rings alive. Orb glows: rate 0.4 × life 5 = 2 alive (same "×2" rule as `Orb.md`).
- Transparency on the orb glows: 1 → ~0.3 (at 0.5) → 1, so the sphere slowly breathes on a 5 s cycle.

## Why it is good

- **Colour discipline**: 2 hues (teal, maroon/gold) + white + black, nothing else. Every emitter type is cloned per colour, so the mix is controlled by count/rate, not by new textures.
- **Value**: the sphere has fill black 0.95 + orange outline on one shell → a dark readable body; small orb Br 31 at Z 15 is the only white-hot point.
- **Depth by ZOffset**: −10.8 to +15 range: back glows, mid shells, front core.
- **Slow motion**: rotation speeds ±1–5, ring lifetimes 5–8 s, shards speed ≤12. It looks calm because everything is slow.

## Weak or risky

- Highlights: 3 in one effect; Roblox caps visible Highlights (31), so several orbs in a scene will drop outlines.
- Beam Brightness 10 with LE 1 on a teal beam blooms a lot under Bloom.
- Orb glows LockedToPart; other layers are not, so moving the orb leaves the smoke/rings behind (could be intended).
- About 30 third-party ids.

## Reusable rules

- Palette rule: pick 2 hues + white + black; clone each emitter per colour; mix with rate (e.g. teal rate 4, maroon 4, white 2, black 2).
- Breathing orb: rate 0.4, life 5, transparency 1 → 0.3 → 1, ω ±5.
- Slow ground ripple: size −0.25 → 12.25 (ease-out), transparency 0.55 → 1.55, life 5–8, rate 0.5–0.75.
- Tapered tendril beam: Width0 5 → Width1 0.1, CurveSize 6/7, Segments 50, TextureSpeed 0.25, transparency 0 → 1 along the length.
- Hot core: tiny (0.1–1.5 studs), Br 31, ZOffset 6–15 so it is never hidden.

## Library card

- description: "Calm teal-and-maroon magic orb (colour study): Highlight sphere shells, breathing glows, slow ground ripples, rising shards and curved tendril beams, all looping."
- tags: orb, aura, buff, idle, loop, teal, maroon, colour-study, beam, highlight
