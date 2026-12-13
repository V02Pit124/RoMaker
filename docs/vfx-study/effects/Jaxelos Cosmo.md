# Jaxelos Cosmo

**What it is**: a cosmic (blue + orange, galaxy smoke) energy ball that charges in front of the player, flies 70 studs and explodes. Element: star/sparkle + impact/explosion. Skill type: projectile (charge → shot → explosion).

Source: `tables/effects/Jaxelos Cosmo.md`, `dumps/effects/Jaxelos Cosmo.scripts/01_..._EmitModule.lua` (90 emitters, 1 PointLight, 1 Trail, Lighting has Bloom int 1 / size 24 / threshold 2).

## Layer table

| layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| core (charge) | `Cosmo/Middle` circleFlipbook2 + Circle4, size 10→0 by 26 % of life, ω ±150 | 0 | 0.85–0.95 | 126034245450101, 16877851515 | ring that collapses inward = "gathering" read |
| flash (charge) | Star102 (ω 300, size 0→7.5) + Blurred Spec 6, colour ramp orange→blue | 0.05 | 0.3–0.45 | 17391818367, 11037772334 | the birth pop of the ball |
| sparks (charge) | 3× Spec1 (blue, black, orange), 2 per 0.1 s for 1 s | 0 | 1.0 (+0.45 life) | 16878181512 | continuous crackle; the black copy gives contrast |
| lightning (charge) | 3× Lightning45 custom flipbook 16 fps (blue, orange, black LE 0) | 0.3 | 1.0 | 17061879904 | electric arcs around the ball while it charges |
| dark core | Basic Blurry Spec, black, LE 0 Br 0, Z 2 | 0.3 | 1.45 | 77024587778878 | black dot in the middle = depth, keeps the ball from looking flat |
| launch flash | MiddleFX/Star Star102 size 0→7.44 | 1.25 | 0.2 | 17391818367 | marks the release frame |
| trail | black Trail, width 1→0, life 0.5 | 1.25 | 0.5 | none | dark streak behind the flying ball |
| arrival flash | Star33 ×2 (Squash −1 and +1, VelPar) + Slightly glowing (ω −750) | 1.75 | 0.08–0.15 | 17062454806, 14152113700 | first frame when the ball arrives |
| implosion | Blob size 15.18→0 + Slightly glowing size 14.9→−5.1 | 1.925 | 0.08–0.15 | 119697158190230, 14152113700 | the ball sucks in 0.1 s before the boom (anticipation) |
| flash | Blur size 0→30, Blurred Spec 1 + sparkles_main 0→27 in 0.1 s | 1.975 | 0.1–1.0 | 12591789267, built-in sparkles | the white-out impact frame |
| impact | Yellow/Blue/White Impact 4x4 flipbooks, 2–6 each, sizes 2–16, VelPerp, s360 | 2.025 | 0.08–0.15 | (several) | the burst silhouette, 3 colours stacked |
| dark impact | 5× "Black" copies of the impact, LE 0 Br 0, Z 1.25 | 2.025 | 0.08–0.15 | same textures | a black outline behind the bright burst |
| ring | ImpactCircle + Circle (size −1/−2 → 16/11), Yellow Flare −2.05→17.95 | 2.02–2.025 | 0.1–0.2 | 132233428079987, 9509570418 | shockwave ring |
| spikes | Downward(s) Impact ×8 (orange, blue, black), VelPar, Squash 0.5, speed 10–80 d11 | 2.025 | 0.1–0.35 | 129378836572027, 13997926164 | radial streaks |
| smoke | Cosmic/Cosmict/Grey Galaxy Smoke/Smoke/Inverted Smoke, VelPerp, size −15→15 | 2.075–2.15 | 0.7–2.5 | 14919880888, 130084016625007 … | dark-blue galaxy cloud, the long tail |
| debris stars | OffCentered Spec 84, Circle Centered Star, Chromatic Gleaming Star, 1–7 each, speed 10–120 d10, a(0,−1,0) | 2.075 | 0.75–3 | 13047163430, 89426192232447, 80965402151096 | slow floating stars after the boom |
| afterglow | CircleAfter + Blob (blue→brown), size 0→14–18 | 2.09 | 0.6–1.5 | 126034245450101, 119697158190230 | soft second ring |
| ground | 1/Floor Cosmic smoke, delay 2.15 | 2.15 | 1.25–2.5 | as smoke | ground-hugging cloud |
| light | PointLight #965e2c Br 16.34 Range 7 | 0 | Range tweened to 0 over 0.5 s at 1.25 | — | warm light while charging |

## Timing (from the EmitModule script)

- 0.00 clone, place 5 studs in front of HumanoidRootPart; every emitter fires after its `EmitDelay`; `EmitDuration > 0` means `Emit(count)` every 0.1 s for that long.
- 0.00–1.25 charge (ring collapse, sparks, lightning from 0.3).
- 1.25 `TweenInfo(0.5, Linear)` moves the whole part 70 studs forward (140 studs/s); the light Range tweens to 0 in the same 0.5 s.
- 1.75 arrival (tween ends) → 1.925 implosion → 1.975 white flash → **2.025 impact frame** → 2.075–2.15 smoke and stars.
- 5.25 destroy (`task.wait(4)` after the tween starts).
- No camera shake, no sound, no hit-stop, no ColorCorrection in this file.

## Why it is good

- **Silhouette**: round charge ball → a thin trail → a round burst with radial spikes (Downwards Impact VelPar, Squash 0.5). Sizes stay readable: impact 10–16 studs, smoke 15–19, blur 30.
- **Value**: every bright layer has a black twin (Spec1 black, Lightning45 black, 5 "Black" impacts, black OffCentered Spec, black trail). The black copies sit behind (Z 1–1.25 vs bright Z 1–2), so the burst reads on any sky.
- **Colour ramp**: complementary orange #ff9717 → blue #438bff / #0073ff, then smoke goes dark navy #122c4c / #0d2038. Hot centre, cold tail.
- **Timing**: fast in (flash and impact 0.08–0.15 s), slow out (smoke 0.7–2.5 s, stars up to 3 s). The 0.1 s implosion before the boom is the best beat.
- **Negative start size** (Cosmic smoke −15.05 → 14.95, ImpactCircle −1 → 16): the particle is invisible until the size crosses 0, which gives a built-in extra delay of ~10 % of life without another attribute.
- **Layering**: about 15 jobs, each one does one thing; the impact is 3 colours × 3 sizes of the same flipbook.

## Weak or risky

- About 205 particles from EmitCount plus ~60 from the 1 s repeating sparks; fine for one cast, heavy if 5 players spam it.
- `workspace.Fx` must exist; the script emits even for `EmitCount = 0` emitters (they emit nothing).
- The projectile is a tween, not a hit-test: it always travels 70 studs and always explodes there.
- No camera, sound or hit-stop: the impact frame needs a shake (see `_pattern-impact.md`).
- All ~40 texture ids are third-party uploads; re-upload them before shipping.
- R6/R15-neutral (only uses HumanoidRootPart).

## Reusable rules

- Charge ring: size 10 → 0 in the first 26 % of a 0.9 s life, ω ±150, OneShot 16 fps flipbook.
- Implosion 0.1 s before the impact: one glow with size 15 → 0 (life 0.08), then the flash.
- Impact flash: Blurred Spec size 0 → 27–30 in 0.1 s, LE 1, Br 4–10.
- Burst: the same 4x4 impact flipbook in 3 colours (bright, mid, black LE 0 Br 0), sizes 2–16, life 0.08–0.15, VelPerp, SpreadAngle 360.
- Radial spikes: VelPar, Squash 0.5, speed 10–80, Drag 11, life 0.1–0.35, LE 5 Br 1.25–2.2.
- Galaxy smoke tail: VelPerp, start size −15 → 15, transparency 0.5 → 1, LE 0, Br 1.5–2.5, life 0.95–2.5, dark navy.
- Floating stars after the boom: speed 10–120, Drag 10, Acceleration (0, −1, 0), life 0.75–3, size 7 → 0.

## Library card

- description: "Cosmic orange-and-blue energy ball: 1.25 s charge with lightning, 0.5 s flight of 70 studs, implosion and a galaxy-smoke explosion with floating stars (scripted, with exact timings)."
- tags: projectile, explosion, cosmic, galaxy, charge, orange-blue, implosion, star, scripted
