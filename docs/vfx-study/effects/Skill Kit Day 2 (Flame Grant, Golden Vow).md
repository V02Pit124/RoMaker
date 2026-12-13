# Skill Kit Day 2: Flame Grant (B) and Golden Vow (V)

**What it is:** two **buff** skills. Each has a charge in the left hand, a hold, a release and an end state.
- Flame Grant: red-orange fire.
- Golden Vow: gold light, plus a 3 s aura.

Both need the Day 1 place. Rig: **R15** (LeftHand, LowerTorso).

## Flame Grant timeline

| Layer | What | Start s | Dur s | Why |
|---|---|---|---|---|
| Anim + charge | "granting" at the left hand: contrast (dark #560b08, 25 particles, Transparency 0.5), Dottedpur flicker dots, pinksmoke (#f78b59→#f7552d), art/gaga flame flipbooks (Brightness 12–15, VelPar), fireflame (Size 0.46→1.48 at t 0.2→1.88), 2 trails (0.35 s); PointLight 1.76 | 0.25 | 0.92 hold | charge glow in the hand |
| Hold | animation frozen with AdjustSpeed(0) for 0.92 s, then TimePosition 1.2 | 0.25 | 0.92 | readable charge; the pose holds while the fire builds |
| Release | "grantanend" at the HRP: pinksmoke ×14, art/gaga ×14 (Size 1.83), dark contrast ×12 (#3e0706), weirdshock, extremelybright ×2, Dotted2 ×95, weirdershock, cartoonydark, open/opendark, Glare, PointLight **35 → 0 in 0.275 s** | 1.25 | 0.18–1.47 | burst around the whole body |

Sounds: `grantstart` at 0.25, `grantend` at 1.25.

## Golden Vow timeline

| Layer | What | Start s | Dur s | Why |
|---|---|---|---|---|
| Charge | "goldenstart" at the left hand: actualflare (LE 1, Brightness 0.35), Glare #fcc773, flarepack, open #905e1c, Rays ×15 (LE 1, Brightness 8), weirdershock, extremelybright, **chroma** #e3ffae ×8; PointLight 4 | 0.25 | 1.15 hold | hand starts to glow gold |
| Hold | AdjustSpeed(0) for 1.15 s, then TimePosition 0.833 | 0.25 | 1.15 | |
| Release overhead | "goldenvow" 7 studs above the HRP: golden order (#ffc94c→#ff9335), LongSparks ×35 ×2 (VelPar, Speed 19–28, life 1–1.35), rotblues ×35, Dotted ×95, cartoonydark/opendark (#905e1c, a dark gold), Rays ×15; PointLight 12 → 0 in 0.375 s | 1.475 | 0.25–2.05 | a halo burst above the head |
| Aura | "halfbakedvowaura" welded at the lower torso, −0.35: streams of orange/yellow sparks (×20, VelPar, Brightness 12), yellow/orange "car" flipbooks (Loop at 4.2 fps), yellowidk/orangewind (OneShot at 17.7 fps) | 1.475 | 3.0 | the buff is active |

Sounds: `goldstart` (volume 10) at 0.25, `goldend` at 1.475.
Animations: grant 0–1.75 s (keys 0.1, 0.167, 0.217, 0.25 | 1.2, 1.25, 1.283, 1.4); vow 0–1.333 s (keys
0.1, 0.25 | 0.833, 0.867, 0.883, 0.917).

## Why it is good

- **Hold by freezing the animation.** Play to the charge pose (0.25 s), `AdjustSpeed(0)` for 0.9–1.15 s while
  the hand effect builds, then jump to the release frame. The release keys are 17–50 ms apart (0.833, 0.867,
  0.883, 0.917), so the snap is fast. This is anticipation done by holding.
- **Dark under bright.** Each fire burst carries a dark layer: "contrast" #560b08 / #3e0706 at Transparency
  0.5, and "cartoonydark" / "opendark" #905e1c. It keeps the bright flames readable on light skies.
- **One accent colour.** Golden Vow is gold with a single pale green "chroma" #e3ffae (8 particles), which
  makes the gold look hot without white.
- **The light is the peak.** PointLight 35 → 0 in 0.275 s on Flame Grant's release. Light is the cheapest way to
  sell the peak frame.
- **Buffs end in a state.** The aura keeps streaming for 3 s (Loop flipbooks at 4.2 fps, slow), so the player
  sees the buff is active after the burst.

## Weak or risky

- Dotted2 ×95 plus LongSparks ×70 plus rotblues ×35 in one release is about 250 particles. That is heavy for a buff.
- The aura emits 120 particles per second for 3 s on each player.
- R15 only (LeftHand, LowerTorso). On R6 use the Left Arm attachment and the Torso.
- The two animations and four sounds need re-upload.

## Reusable rules

- Buff skill: charge in the hand 0.9–1.2 s (animation frozen), release burst 0.2–0.5 s, aura 3 s or longer at a lower
  rate.
- Use a dark contrast copy of the main smoke: the same flipbook in a near-black hue of the main colour, Transparency 0.5,
  LE 0–0.25, Brightness 2.
- Release light: Brightness 12–35, tween to 0 in 0.275–0.375 s with Quad Out.
- Aura flipbooks: Loop at about 4 fps for slow flicker; OneShot at about 18 fps for wisps that rise and finish.

## Library card

- description: "Two open-source buff skills (keys V, B) for the Day 1 kit place: a 1 s hand charge on a
  frozen animation pose, then a body burst (Flame Grant, red-orange fire) or an overhead gold burst with a 3 s
  aura (Golden Vow). R15."
- tags: skill kit, buff, aura, fire, gold, holy, charge, hold pose, R15
