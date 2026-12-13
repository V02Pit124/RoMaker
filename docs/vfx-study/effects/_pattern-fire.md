# Pattern: fire

Shared fire recipe from Group C (Phoenix Flames, Flame Spell, plus the green "fire" in Artemis Arrow Rain and the orange
accents in Star Struck) and the fire rows in other tables (Double Fire Slash, Red Cube, Sol Badguy, Shape and Value
Practice, Ink Swing, Blue Slash, Lotus/Fancy Slash, Kit Day 2 Flame Grant).

Stats over 136 emitters whose name contains fire, flame, ember, lava or burn:
- life p10 0.15 · median 0.6 · p90 1.0
- peak size p10 1.4 · median 5.3 · p90 12.5
- LE: 73 at 0, 13 negative, 7 at ≥ 1
- Br median 10, p75 15, p90 30
- speed median 45 (p75 58, p90 85)
- drag median 5
- flipbook used on 129 of 136

Fire is **small, fast and bright**, the opposite of water's big slow sheets.

## 1. The core rule: LE 0 with Br 10–30, colour from a ramp
- Fire layers are **LightEmission 0** (54 %) with Brightness 10–30, so they stay saturated on any background.
  - Phoenix: Br 15. Flame Spell: Br 20–25. Double Fire Slash: Br 10–55.
- Use negative LE (−1 / −2) with Br 30–55 for dense hot cores and sparks (Flame Spell specs LE −1 Br 30–40; Double Fire
  Slash Origin LE −2 Br 55; Artemis specs LE −2).
- LE 0.5–1 only on soft glows and halos (Blurred Spec LE 1 Br 5–10, ZOffset 4–10).

## 2. Colour ramps (4–5 keys, always ending dark)
| style | ramp | source |
|---|---|---|
| classic red | #ff2f14 → #ff3c2a → #661111 → #000000 | Double Fire Slash |
| orange to soot | #ff8127 → #810b0b → #230505 (LE 0.5 Br 1) | Red Cube ground fire |
| jet / boost | #ffc054 → #ff0000 (Br 6) | Red Cube Boost |
| phoenix (cyan-hot) | #ffffff → #72ffdb (0.10) → #00ffe6 (0.24) → #ff5f39 (0.78) → #230300 | Phoenix Flames |
| magic (purple-born) | #c859ff → #ff702e → #9e310d | Flame Spell |
| blue-born | #343eff → #ff2525 → #ff4625 → #ff2b2b; #1e29ff → #441eb8 → #ff3b21 | Double Fire Slash |
| green magic (recolour) | #3aff5b → #25ff5c → #18cc45 → #1ec12b | Artemis Arrow Rain |
| black ink-fire | #000000 at LE 0.85–0.9, Br 10 | Ink Swing |
| embers | warm → #440e02 → #221041 (purple-black end) | Phoenix |

Rules:
- The birth key is the "hottest" or most magical colour: white, cyan, purple or blue.
- The middle is orange-red.
- The last 20–25 % goes to near-black brown (#230300 … #661111 … #000000). That dark tail is what makes fire look like it
  burns out instead of fading like light.

## 3. Layer recipe (burst / explosion)
| layer | count | life s | size | motion | other |
|---|---|---|---|---|---|
| flame licks | Rate 45–60 for 0.4 s, or ×7–10 | 0.15 | 1.5–5 | speed 45–85, drag 10–14, **accel Y +800 … +1000**, VelPar | squash 0 → 1 over life, 16–24 fps flipbook |
| directional flame cards | 1 each × 6–11 textures | 0.3 | → 10 | speed 55, drag 2, VelPar, Rotation 90 | squash 0 → 1–2 (Flame Spell) |
| ground fire | 1–3 | 0.3–1.2 | 1–7 | speed 0.1–50, drag 5–8, WorldUp or Disc | Sol Badguy floor flames, Red Cube Fire50 |
| hot glow | 1–2 | 0.3–0.5 | 9–20 | 0 | LE 1, Br 5–10, transparency 0.75–0.9 → 1, ZOffset 4–10 |
| impact pop | 4 | 0.3 | 5–7 → **0** (shrinks) | 0 | include 2 black LE −1 cards (Flame Spell) |
| embers | ×10–15 per band, 2–3 speed bands | 0.4–1.5 | 1–1.5 | speed 25–200, drag 15, accel Y −50 (falling) or +50 (rising) | LE −1, Br 40 |
| smoke | ×12–15 | 1–2 | 5 | speed 80–200, drag 10–15, **accel Y +50 … +150** | #100705 / #0c0b0b / #34150e, transparency 0.68–0.93 → 1, LE 0, Br 1, ZOffset −2 … −5 |
| scorch / black wisps | ×3–6 | 0.3–0.7 | 10–13 | 0–100 | #000000, ZOffset −4 |
| base ring | 1 each × 3 | 0.2–0.4 | 18 | 0, VelPerp | one #000000 copy plus white copies |
| light | 1 | ≈ effect | — | — | PointLight #ff5a0e, Br 3, Range 15 |

## 4. Transparency and size shapes
- **Hold then dissolve**: transparency 0 until about 45 % of life, then 0.06 → 0.15 (0.58) → 0.59 (0.70) → 1 (Phoenix,
  Flame Spell). Flames keep a hard edge, then break up fast.
- **Size grows** (↑ in nearly every row). The flame card is born small and swells. Pop cards are the exception: they
  shrink 7 → 0.
- **Squash** turns a round card into a tongue: 0 → 1 (licks), 0 → 1.5–2 (blast cards), up to 3 for streaks.

## 5. Timing
- Cast: 1 s anticipation (circle, inward spiral) → **lock-in pop at 0.9 s** (0.2 s before release) → release at 1.1 s
  (Flame Spell).
- Burst: flames for 0–0.4 s → **smoke batch at +0.4 s** → **ember batch at +0.5 s** → smoke tail to 2–2.5 s (Phoenix).
  Staggering smoke and embers after the flame is the key follow-through.
- Fire streak projectile: Bezier 33 studs in 0.28 s (about 118 studs/s), trails with life 0.2 ending at #4f1707.

## 6. Textures (shared fire set)
- The recurring fire flipbooks: Fire11 125606840536264, Fire11b 135866425386690, Fire32 16860219678, Fire33 16860226897,
  Fire125 122954463046434, GroundBurn 129636587672114 (8x8, 7.69 fps), L4 100003213330529 (40.6 fps), Fire9, Fire16,
  Fire45, Greyscale Flame Burst.
- The **same set** is recoloured red (Double Fire Slash), green (Artemis) and black (Ink Swing). Keep the textures and the
  motion (speed 25–45, drag 5, accel (0,30,−35)) and change only the ramp to make a new element flavour.
- Mesh flipbook fire (Flame Spell DecalMesh on mesh 81705790953891) uses the same greyscale frames as Water Wheel's water
  beam, so colour alone decides the element.

## 7. Do / don't
- Do: a 4–5 key ramp ending dark, upward acceleration on flames (+800 for licks), rising faint dark smoke behind (ZOffset
  negative), late embers, black layers under the hot core, and an orange PointLight.
- Don't: LE 1 on the flame body (it washes to yellow-white on bright maps), a flat single colour, smoke opacity under 0.65
  (it buries the fire), or Br above 100 (Artemis Impact333 Br 500 is an outlier).
- Cost guide: a burst is about 230 particles per cast (Phoenix 235, Flame Spell 234).
