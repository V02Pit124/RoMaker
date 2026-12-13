# Skill Kit Day 3: Dragonwound (X)

**What it is:** a jump slash. The character hops up and forward, the sword charges with a flickering crimson
glow, and a slash fires a **projectile crescent** that flies 20 studs.

Element: blood/crimson slash (#b25468, #ff3131). Skill type: melee slash + projectile. Rig: **R15**
(RightHand).

## Layer table

| Layer | What | Start s | Dur s | Texture | Why |
|---|---|---|---|---|---|
| Sword fx | welded 4.75 studs along the right hand; streams: SmokyThing (#531616 dark), OUtwards (Rot ±720, ω ±40), "reallystylized" (LE 0.15, Br 6), slightlyless; 2 trails (0.25–0.32 s) | 0.175 | ~0.85 | 18227138407, 13254162832 | charged blade |
| Flicker light | PointLight 0 → 5 in 0.065 s, then a new random brightness 1–15 (each step at least 4 away) every 0.065 s for 0.69 s, then 0 in 0.155 s | 0.175 | 0.91 | – | crackling charge |
| Hand bursts | Dotted / SmallweirdDotted ×15 (LE 1, Br 35; Size seq = 20 random keys); 3 Sparkflipx2 ×13 (VelPar, Speed 33–70, Squash 0.4–0.6, LE −1, Br 12) | 0.175 | 0.1–0.45 | 6766245698, 13997926164 | sparks off the blade |
| Jump | ground "jump" burst at −2.25; BodyPosition to (0, 5, −8), P 3500, D 300, for 0.45 s | 0.4 | 0.45 | – | lift |
| **Slash (peak)** | "slash": a big VelPar sheet (Size 13.2→0, Squash 4, Speed ±45.7, life 0.18–0.31), LongSparks ×6 ×2, OUtwards, 3 SmokyThings, SparkFlip (LE −3, Br 25); "MainBlood": Dotted2 **×95** + flicker dots + Sparkflipx2 (Speed up to 130) + SmokyThing 8x8; PointLight 24 → 0 in 0.145 s | 0.875 | 0.18–1.25 | 18227621394, 8238126392 | the hit |
| Projectile | ProjSlash: 2 beams (Width 7 and an overlay 3.5, CurveSize ±10, **300 segments**, TextureSpeed 7 on the overlay) + wind / trail / smoke emitters (Rate 75–120); flies 20 studs in **0.15 s** (Linear), then beam widths → 0 in 0.165 s (Quad Out) | 0.875 | 0.315 | 14438046728, 14438356564 | crescent that flies |
| Camera | `ShakeOnce(3, 25, 0, 0.55)`: magnitude 3, roughness 25, fade-in 0, fade-out 0.55 | 0.875 | 0.55 | – | the impact |

Sounds: `startup` (speed 1.15) at 0.175, `slashsfx` at 0.875, the same frame as the shake and the light.
Animation "dragonwoundnohieghmo": 31 keyframes, 0–1.233 s, dense at 0.433–0.567 and 1.0–1.117 (smears
every 1/60 s around the swing).

## Why it is good

- **Everything lands on one frame.** The slash burst, the projectile, the light (24), the sound and the
  shake all fire at 0.875 s. The peak is unmistakable.
- **The charge flickers.** A random light 1–15 every 65 ms, never jumping by less than 4, is cheap and
  reads as electric or unstable.
- **Negative LightEmission.** Sparks and smoke use LightEmission −0.3 to −3 with Brightness 4–25. They glow on a
  dark map and stay saturated and solid on a bright one. The crimson does not wash out to pink.
- **The projectile is a beam, not particles.** Two curved beams (CurveSize ±10) make the crescent shape. A
  scrolling overlay (TextureSpeed 7) gives motion. Widths shrink to 0 in 0.165 s, so the end is clean.
- **Fast travel.** 20 studs in 0.15 s (133 studs/s) reads as instant but still visible.

## Weak or risky

- MainBlood Dotted2 ×95 + flicker dots ×15 + 3 spark emitters ×13 ≈ 150 particles in one frame, plus Rate 75–120
  streams on the projectile.
- 300 beam segments are more than needed; 50 is the median in the library.
- The slash alignment is a hardcoded inverse CFrame. The author admits it is tuned by hand.
- BodyPosition is deprecated (use AlignPosition). R15 RightHand.

## Reusable rules

- Impact sync: burst, light (Brightness 24, to 0 in 0.145 s), sound and shake `(3, 25, 0, 0.55)` on the same frame.
- Charge flicker light: random brightness 1–15 every 0.065 s, with a minimum jump of 4.
- Projectile crescent: 2 beams (Width 7 + an overlay 3.5 with TextureSpeed 7), CurveSize ±10; travel 20
  studs in 0.15 s; widths → 0 in 0.165 s (Quad Out).
- Saturated sparks on any background: LightEmission −1…−3 and Brightness 12–25.
- Flicker dots: a Size sequence with about 20 random keys between 0.3 and 1.8, Transparency 1 → 0 by t 0.1.

## Library card

- description: "Open-source jump-slash skill (key X) for the Day 1 kit place: crimson sword charge with a
  flickering light, an impact-frame slash burst and a curved-beam projectile crescent that flies 20 studs in
  0.15 s. R15."
- tags: skill kit, slash, projectile, crescent, beam, blood, crimson, camera shake, jump, R15
