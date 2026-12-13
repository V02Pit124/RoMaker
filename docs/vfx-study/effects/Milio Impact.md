# Milio Impact

**What it is**: an orange-brown magic-circle stomp: a sigil appears on the ground, then at 0.5 s a fire-orange impact with a big smoke cloud. Element: impact/explosion (fire tint). Skill type: AoE (ground slam).

Source: `tables/effects/Milio Impact.md`, `dumps/effects/Milio Impact.txt`. 31 emitters on 9 attachments, no script, no lights, no sound. Timing comes from EmitDelay + lifetimes.

## Layer table

| layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| ground sigil (in) | FirstCircles: MainCircle, HalfStar, HalfSigil, Circle33 (brown #5a2a0a→#944511, LE 1 Br 10.2), VelPerp | 0.035–0.05 | 0.5 | 77247688089412, 91282183953894, 124342703777821, 16878110263 | the magic circle that tells "something lands here" |
| spinning ring | Twohalves, RotSpeed **500**, transparency −0.2 hold | 0 | 0.5 | 77515822239465 | fast spin = energy building |
| impact flash | Impact450 / Impact588 ×2–4 each, size −2 → 12, life 0.13–0.17, s360 | 0.475–0.5 | 0.13–0.17 | 11037781450, 13276316360 | the hit frame, pre-fired 0.025 s early |
| blurred hit | Blurred Spec 3, size 0 → 27, VelPerp | 0.5 | 0.3 | 13280146664 | big soft ground flash |
| ring | Circle18 (7.7 → 11.7), circleFlipbook2 (9.2 → 10.2) | 0.5 | 0.17 | 16878077936, 126034245450101 | shockwave edge |
| directional burst | Impact181 ×2 (10 → 15, VelPar, Squash 0 → 0.07), Style Smoke 32 (−5.7 → 14.3), Style Smoke 19 | 0.5 | 0.2–0.22 | 12363834464, 112395972351511, 94299836143369 | upward cone of the blast |
| spikes | Downwards Impact ×9, VelPar, speed 10–80 d18, s90 | 0.5 | 0.17–0.25 | 129378836572027 | radial streaks |
| sigil (out) | LastCircles: MainCircle ×2, FullStar, FullSigil, life 1 | 0.5 | 1 | 92297460016089, 121304069341420 | the circle stays and fades after the hit |
| dark rings | BlackCircles ×2: colour **white with LE 0 Br 0** (reads black), size 9.4 / 15.8, life 2 | 0.5 | 2 | 14005262616, 13877773941 | burned ring on the ground |
| sparks | Basic Glowing Spec 5+2, OffCentered Spec 36 ×20, speed 20–140 d16, a(0,−5…−10,0), s60–70 | 0.5 | 0.65–1.45 | 107251295851688, 2545904564 | embers |
| smoke | Stylized Smoke48 ×10 + ×35, Smoke17 ×10, orange #ff6006 LE 0.8, speed 5–100 d13, s80 | 0.5 | 2–7 | 16867450345, 11826696782 | the long orange cloud |

## Timing

- 0.00 Twohalves spin ring (no delay attr).
- 0.035–0.05 first sigil set (life 0.5, so it is gone exactly at the hit).
- 0.475 first Impact450/588 pair (pre-hit, life 0.13).
- **0.50 impact frame**: flash, ring, spikes, burst, sparks, smoke, last sigil, black rings.
- 0.5–2.5 sigil and black rings fade; smoke lives up to 7.5 s.
- No camera, sound, hit-stop or screen flash (not in the file).

## Why it is good

- **Hand-off**: the first sigil's life (0.05 + 0.5 = 0.55) overlaps the hit by 0.05 s, and the "Last" sigil is born at 0.5, so the circle never blinks.
- **Pre-fire**: the first impact pair fires 0.025 s before the main one (0.475 vs 0.5) → a two-frame impact that feels heavier.
- **Negative start size** (−2.05 → 11.95): with a 0.13 s life the sprite is invisible for ~15 % of its life, so it pops in already moving.
- **Value**: brown sigils (dark orange #5a2a0a) under bright orange flashes; BlackCircles uses white × Brightness 0 = black, so it darkens without a black texture.
- **Colour ramp**: #ea4626 → #ff5a14 hits, #ff6106 smoke, embers ramp #af4004 → #a27d02 → #98af00 (orange to yellow-green, a little cartoon).
- **Fast in, slow out**: hit 0.13–0.22 s, embers 0.65–1.45, smoke 2–7.

## Weak or risky

- Smoke: 55 particles × life up to 7 s, size 7.45 → transparent; long overdraw for a single stomp. Cut the 35-count emitter for gameplay.
- Transparency keyframes below 0 (−0.16, −0.95) are clamped by Roblox; they are harmless but do nothing visible (unverified; check in Studio).
- No script: a builder must write the emit (EmitDelay + EmitCount).
- Texture ids are third-party.

## Reusable rules

- Ground sigil hand-off: "in" sigil delay 0.035–0.05, life 0.5; "out" sigil delay = hit time, life 1, transparency 0.6 → 0.9.
- Two-step impact: same flipbook at delay hit−0.025 (life 0.13) and at hit (life 0.17), size −2 → 12, s360.
- Darken without black art: white colour, LightEmission 0, Brightness 0, transparency 0.75–0.9, life 2.
- Embers: speed 20–140, Drag 16, Acceleration (0, −5…−10, 0), life 0.65–1.45, size 0.6–3.25.
- Fast spin ring: RotSpeed 500, life 0.5.

## Library card

- description: "Orange-brown ground slam: a spinning magic sigil for 0.5 s, then a two-step fire-orange impact with spikes, embers, burned black rings and a long smoke cloud."
- tags: impact, ground-slam, AoE, magic-circle, sigil, orange, smoke, embers, stomp
