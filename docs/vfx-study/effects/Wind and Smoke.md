# Wind and Smoke

**What it is**: a dust-and-wind burst kit: grey wind blast rings plus brown/grey smoke thrown out to the sides and dark grains. Element: wind + impact (dust). Skill type: technique demo (a landing / dash / stomp dust layer).

Source: `tables/effects/Wind and Smoke.md`, `dumps/effects/Wind and Smoke.txt`. 74 emitters on 11 attachments, 5 parts, no script, no lights. Two prefab sets: `Smoke` (with Wind and Grains inside) and `Wind/Main`.

## Layer table

| layer | what it is | count / life | texture id | why |
|---|---|---|---|---|
| wind blast | Transparenct Blast 1/2/3, VelPerp, size 0 → 35 (ease-out), transparency 0.8 → 1, #878787 → #383838, LE 1 Br 3.75, ω ±2 | 2 / 1–1.5 | 15846370432, 15846427306, 13959942757 | big faint ground ring = the pressure wave |
| wind main | Wind5, Wind44, Wind24, Transparenct Blast 5, Drawn Crescent: VelPerp, s1.5, size 0 → 25 (or 7 → 32 with s360), transparency 0.45/0.55/0.85 → 1.1–1.5 | 1–2 / 0.5–1.5 | 102374151967894, 79454007816524, 137596045221383, 15824417274, 14973797453 | layered swirl rings, 3 sizes |
| smoke (up/out) | Stylized Smoke33, Grey Smoke 13, Realistic Smoke with circle specs, Style Smoke 25, 2x2 Smoke Grey, Cloud1; speed 50–120, Drag 8, Acceleration (0, −10, 0), spread 10–50/360 | 3–5 / 1–1.5 | 11827618350, 112656826514756, 81580024241252, 98047670375459, 13975873083, 94705242050106 | the dust cloud; falls back down |
| smoke side | same textures, VelPerp, SpreadAngle 0/360 (flat ring), speed 50–150 d8, Squash 0.35, rotation 0 | 4 / 1–1.5 | 81580024241252, 13975873083, 14050533905, 14919880888 | dust rolling along the floor |
| grains | Multiple Specs 17, **black**, LE 0 Br 0, size 6, speed 50–120 d8, a(0,−8,0), s90 | 4 / 1.5–2.25 | 1349050856 | dark specks = dirt and pebbles |

Every smoke texture exists twice: brown #b27452 / #bd9371 (LE 0.35–0.55) and grey #4f4f4f → #454545 (LE 0.2–0.55).

## Timing

- No script, all EmitDelay empty: everything fires at 0. Read: 0–0.15 s wind rings reach ~70 % size (size curve 0 → 20 at 10 % of life), smoke slows by drag 8 and falls under −10, dust settles by 1–1.5 s, grains last to 2.25 s.
- No camera, sound or hit-stop.

## Why it is good

- **Two-tone dust**: brown + grey copies of each smoke texture give natural colour variation without a colour sequence.
- **Value**: smoke Brightness 1, LE 0.2–0.55 (half-lit, so it is not glowing); black grains (LE 0, Br 0) add the darkest value.
- **Motion**: speed 50–150 with Drag 8 = a fast throw that stops in ~0.3 s, then gravity −10 pulls it down. That reads as heavy dust, not steam.
- **Flat side ring**: SpreadAngle (0, 360) + VelPerp + Squash 0.35 keeps the side smoke in a disc along the floor.
- **Wind rings**: size curve 0 → 20 (of 35) in the first 10 % of life, so the ring snaps out and then drifts.

## Weak or risky

- 225 particles per burst (74 emitters, counts 1–5); with life 1–2 s that is fine once, heavy for every footstep.
- Wind rings 25–35 studs with transparency 0.8: invisible on bright floors.
- The duplicate set (`Smoke/Wind/...` copies the `Smoke` layers): use one set.
- 17 third-party texture ids.

## Reusable rules

- Pressure ring: VelPerp, size 0 → 35 with 58 % of the growth in the first 10 % of life, transparency 0.8 → 1, life 1–1.5, LE 1, Br 3.75, grey #878787 → #383838.
- Swirl rings: 3–5 wind textures, size 0 → 25, transparency 0.45 → 1.1, life 1–1.5, ω ±15.
- Dust throw: speed 50–120, Drag 8, Acceleration (0, −10, 0), life 1–1.5, size 5–11 constant, transparency 0.6 → 1.6.
- Floor dust ring: SpreadAngle (0, 360), VelPerp, Squash 0.35, speed 50–150.
- Dirt grains: black, LE 0, Br 0, size 6, speed 50–120, Drag 8, gravity −8, life 1.5–2.25.
- Two-tone smoke: duplicate each smoke emitter in brown #b27452 and grey #4f4f4f.

## Library card

- description: "Dust-and-wind burst kit: snapping grey pressure rings, brown and grey smoke thrown out and pulled down by gravity, a flat floor dust ring and dark dirt grains."
- tags: wind, smoke, dust, landing, stomp, dash, ground, shockwave, kit
