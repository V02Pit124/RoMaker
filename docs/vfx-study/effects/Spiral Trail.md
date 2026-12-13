# Spiral Trail

**What it is**: a 6-strand blue **helix of trails** made with a part-particle plugin (Configuration
`PartIcleProperties`, attribute `Qwinkle = true`; the plugin itself is not in the file). Element: other
(energy / wind spiral, blue). Skill type: technique demo (buff aura / rising spiral).

Source: `tables/effects/Spiral Trail.md`, `dumps/effects/Spiral Trail.txt`, full attributes read with the parser
(the dump truncates them). 1 Trail, 4 Parts, 2 Configurations, no scripts.

## The technique, step by step

A **trail attached to a part that orbits another moving part**. Nothing is scripted by hand; two nested
part-emitters do it:

1. **Outer emitter** (Part `Spiral`, `EmitCount 6`, `EmissionMode Emit`): spawns 6 invisible "carrier" parts.
   Each gets a random start yaw `RotY 0–360`, spins `RotSpeedY 360 °/s` (1 turn per second), moves
   `Speed 20` studs/s along `EmissionDirection Top` (straight up), `Lifetime 1` s.
2. **Inner emitter** (Part `RenderTemplate/Part`, `LinkMode Weld`, `LinkSource Object`, `Link` = the carrier):
   each carrier emits 1 part welded to it at `PosZ 10` (10 studs out from the centre). Because the carrier
   spins, this part **orbits at radius 10**, and because the carrier rises, the orbit becomes a **helix**:
   20 studs of rise per turn.
3. **The trail** on that orbiting part: two attachments 4.1 studs apart (`Attachment` x −2.055, `1` x +2.069),
   `Lifetime 0.3`, `WidthScale 0.48 → 0`, colour #1b57ff, `Brightness 3`, `LightEmission 0`,
   `LightInfluence 0`, `FaceCamera false`, transparency 0 → 0.06 (0.2) → 0.24 (0.44) → 0.71 (0.6) → 0.98 (1).
4. Result: 6 ribbons, evenly random in phase, each showing ~0.3 s ≈ 108° of arc behind its head, climbing 20
   studs in 1 s.

Rebuild without the plugin: a script that, per strand, places a part at
`centre * CFrame.Angles(0, phase + 2π·t, 0) * CFrame.new(0, 20·t, -10)` every frame for 1 s, with the Trail
on it. Or tween one Attachment on a rotating Motor.

## Layer table

| layer | what | start s | dur s | texture | why |
|---|---|---|---|---|---|
| trail | 6 trails (one per strand), life 0.3, width 4.1 × 0.48 → 0, #1b57ff Br 3 | 0 | 1 + 0.3 | none (plain) | the spiral ribbons |
| (carriers) | 6 invisible parts, spin 360 °/s, rise 20 st/s | 0 | 1 | — | drive the helix |

## Timing

0 s: 6 strands start at random angles. 0–1 s: rise 20 studs while turning 360°. 1.0–1.3 s: trails fade out
(lifetime 0.3). No flash, no sound, no shake.

## Why it is good

- **Silhouette**: a helix reads instantly as "power rising" (level-up, buff, tornado).
- **Colour**: one blue, Brightness 3 with LightInfluence 0 — glows a little without bloom.
- **Timing**: trail life 0.3 s at 1 rev/s keeps each ribbon short (≈ a third of a turn), so strands never merge
  into a blur; the transparency curve stays nearly solid for 40 % then drops fast (crisp head, soft tail).
- **Cheap**: 6 trails, no particles.

## Weak or risky

- Depends on the part-particle plugin's runtime (not in the file); without it nothing moves.
- No texture: the ribbon is flat colour. A streak texture would add detail.
- Width uses attachment spacing 4.1 studs: at small scale (a character buff) it must shrink.
- 6 strands with random phase can bunch up; evenly spaced phases (60°) would look cleaner (`RotYEven` exists
  but is false).

## Reusable rules

- Helix: radius 10, rise 20 studs/s, spin 360 °/s, 1 s life, 6 strands → pitch 20 studs per turn.
- Trail on a fast-moving point: lifetime 0.3, WidthScale 0.48 → 0 (taper), transparency hold ~0.2 for 40 %, then
  0.7 at 60 %, 0.98 at 100 %.
- Arc shown by a trail = lifetime × angular speed (0.3 s × 360 °/s = 108°): pick lifetime from the arc you want.
- Use LightInfluence 0 + Brightness 2–4 for a colour that glows without bloom.
- For a character-sized buff: radius 2–3, rise 6–8 st/s, width 1, 3–4 strands at even phases.

## Library card

- description: "Six blue trail ribbons orbiting at radius 10 while rising 20 studs/s at one turn per second: a helix made with nested part-emitters and trails (life 0.3, width taper 0.48 → 0)."
- tags: trail, spiral, helix, buff, aura, blue, technique, part particles, level up
