# Pattern: impact / explosion

A recipe built from group D (Jaxelos Cosmo, Jaxelos Explosion, Milio Impact, Red Cube, Wind and Smoke, QP2V40, Debris Decals) plus cross-table numbers. Cross-table rows = every ParticleEmitter in `tables/**` whose name matches impact|smack|burst|flare|shockwave|spike|crack|shard: **560 emitters in 26 files**. Smoke = smoke|cloud|dust: 386 emitters in 27 files. Sparks = spec|spark|star: 446 in 28 files.

## Cross-table ranges (p10 · median · p90)

| property | impact sprites | smoke | sparks |
|---|---|---|---|
| lifetime max (s) | 0.09 · **0.2** · 0.9 | 0.4 · **1** · 1.8 | 0.1 · **0.5** · 1.5 |
| peak size (studs) | 1.7 · **8** · 27 | 0.9 · **5.6** · 15.8 | 0.56 · **2.6** · 18.9 |
| LightEmission | 0 · 0.45 · 1 | 0 · 0 · 1 | −1 · 0.2 · 1 |
| Brightness | 0.3 · **9.7** · 15 | 0.6 · **1** · 10 | 1 · **10** · 25 |
| speed max | 0 · **0.01** · 65 | 0 · **60** · 154 | 0 · **30** · 170 |
| drag (when > 0) | 2 · 5 · 11 | 2.5 · 5 · 10 | 4.7 · 7 · 10 |
| EmitCount | 1 · 1 · 5 | 1 · 2 · 10 | 1 · 3 · 13 |
| EmitDelay (s) | 0 · 0 · 0.4 | 0 · 0 · 0.23 | 0 · 0 · 1 |
| orientation | VelPerp 187, VelPar 132, WorldUp 9 | — | VelPar 160, VelPerp 42 |
| start size | 0 · 0 · 15 (15 start below 0) | — | — |

Reading: impact sprites **don't move** (speed ≈ 0); they grow in place for ~0.2 s. Smoke and sparks carry the motion.

## Recipe (layer order, with timing relative to the hit frame T)

| # | layer | when | numbers | from |
|---|---|---|---|---|
| 1 | anticipation (implode) | T−0.1 | one glow size 15 → 0, life 0.08; or charge rings size 7–10 → 0 over 0.5–1.2 s | Cosmo Blob at 1.925; Red Cube charge |
| 2 | pre-hit | T−0.025 | the impact flipbook once, life 0.13, size −2 → 12 | Milio Impact450 at 0.475 |
| 3 | white-out flash | T−0.05…T | Blurred Spec size 0 → 27–30 in 0.1 s, LE 1, Br 4–10; optional lens flare size 12, life 0.05 | Cosmo Blur / Blurred Spec 1; Red Cube Heat Haze |
| 4 | burst (core) | T | 4x4 impact flipbook ×3 colours (bright / mid / **black LE 0 Br 0**), counts 2–6, sizes 2–16, life 0.08–0.15, VelPerp, SpreadAngle 360, LE 1 Br 12 | Cosmo Yellow/Blue/White/Black Impact |
| 5 | ring | T | circle flipbook size −1 → 16 (or 7.7 → 11.7), life 0.17–0.2 | Cosmo ImpactCircle; Milio Circle18 |
| 6 | spikes | T | "Downwards Impact" VelPar, Squash 0.5, speed 10–80, Drag 6–18, life 0.1–0.35, count 8–10 per colour | Cosmo, Milio, Jaxelos |
| 7 | sparks / embers | T | speed 20–140, Drag 10–16, Acceleration (0, −1…−10, 0), life 0.65–2.25, size 0.6–7 → 0 | Milio, Cosmo |
| 8 | smoke | T+0.05 | VelPerp, start size −15 → 15 (or 5–11 constant), transparency 0.5–0.6 → 1, LE 0–0.55, Br 1–2.5, life 0.7–2.5, speed 50–120 Drag 8 gravity −10 for dust | Cosmo Cosmic smoke; Wind and Smoke |
| 9 | ground | T | flat ring SpreadAngle (0, 360) VelPerp Squash 0.35; crack sprite size 100, life 7; burned ring white × Br 0 at transparency 0.75–0.9, life 2 | Wind and Smoke; Jaxelos crack; Milio BlackCircles |
| 10 | debris | T | 6 physical chunks, speed 56 ± 44, gravity 196.2, bounce 0.4, life 6 then sink; or particles speed 750–1500, a(0,−200,0), life 0.3–2 | QP2V40 Debris; Jaxelos Debri |
| 11 | wind rings | T | grey #676767–#878787, VelPerp, size 0 → 25–35 with ~60 % of growth in the first 10 % of life, transparency 0.45–0.8 → 1, life 0.8–1.5 | Wind and Smoke; Jaxelos ShootBurst/Wind |
| 12 | light | T | PointLight Br 5–16, Range 6–7, tween Brightness or Range to 0 in 0.15–0.5 s | Cosmo light; Dragonwound PointLight 0.065 s pulses |
| 13 | camera | T | shake amp 0 → 4 at 0.11 s → 1.4 at 0.24 → 0.5 at 0.52 → 0 at 1 s, freq 12, rot 4.3° → 0.4° (QP2V40). CameraShaker equivalents in kits: `ShakeOnce(3, 25, 0, 0.55)` (Dragonwound), `ShakeOnce(2.85, 25, 0, 0.45)` (Light Thrust) | QP2V40; Skill Kit Day 3/4 |
| 14 | screen | T | FOV 70 → 60 in 0.1 s Linear, Blur 0 → 7, ColorCorrection Br 0.1 Contrast 0.1 tint; back in 0.5 s Quad Out. Big hits: one frame of ColorCorrection Brightness −1 (invert) | Blue Slash script; Jaxelos "Inverted" |

## Rules

- **Fast in, slow out**: hit sprites 0.08–0.2 s, smoke 0.7–2.5 s, debris/embers to 2–7 s. The median impact life across 26 files is 0.2 s.
- **Black twin**: for every bright burst layer add the same texture in black (LE 0, Br 0) at ZOffset +0.25 behind it, or a LightEmission −1…−5 copy. It keeps the burst readable on bright skies.
- **Negative start size** (−2 to −15) is a free micro-delay: the sprite pops in already moving at ~10–15 % of its life.
- **Hue shift on the hit**: if the skill is orange, the impact frame can go purple/blue for 0.1–0.2 s (Red Cube).
- **Count budget** (one cast): group D ranges from ~130 (Milio) to ~300 (Cosmo) EmitCount particles; above ~500 is cutscene territory (Red Cube ~570, Jaxelos Explosion thousands).
- **Two-tone smoke**: duplicate each smoke emitter in a warm colour and a grey.

## Gaps

- No file in group D has sound timing, and only QP2V40 has a shake curve; Jaxelos Explosion and Red Cube have no usable trigger timeline.
