# Cool Slash Animation

**What it is**: an R6 **two-spin sword combo** with a sheathe, on rig `marcidfounddead` (R6 + two extra Motor6Ds
named `Handle`: Right Arm → sword, Left Arm → scabbard). One exported KeyframeSequence (2.567 s, Priority Action,
not looped) plus the Moon Animator 2 save it came from (`b`, 154 frames at 60 fps = 2.567 s, keys every 2 Moon
frames). Element: slash (no VFX in the file). Skill type: melee slash (animation reference).

Source: `tables/animations/Cool Slash Animation.md`, `dumps/animations/Cool Slash Animation.txt`, the sequence
converted to RoMaker angles with `src/lib/anim/rbxmx.js` and sampled at 30 fps. The place also holds two older
Moon saves (`aa`, `b`) for **R15** rigs (`samster`, `jOETARO`, not in the place; single-frame poses only), Phobos
Motion Graphs folders, empty Fyflix/C-S/LunarSound2 plugin folders, Bloom (size 56, threshold 0.8) and Blur 24.
Rig of the real clip: **R6**.

## Keys

89 keyframes: 78 for the body (every 1/30 s, `Linear`), 10 extra for the sword `Handle` at 1/60-s offsets,
`Null` IntValues. No markers. All easing Linear (baked from Moon).

## Beat sheet (30 fps frames)

| frames | s | beat | Torso yaw (RoMaker axes) | notes |
|---|---|---|---|---|
| 0–5 | 0–0.17 | anticipation 1 | 0 → **+55** | turns away first (opposite of the first slash) |
| 5–20 | 0.17–0.67 | coil | +55 → +15 → **−105** | wind into the spin; head counter-turns to +80 (keeps facing the target) |
| 14–24 | 0.47–0.8 | moving hold | −88 → −105 → −77 | ~10 frames of loaded pose with 15–30° drift |
| **24–32** | 0.8–1.07 | **slash 1** | −77 → **+119** (196° in 8 f, peak **43 °/frame** at f28) | legs 49–58 °/f; contact ≈ f27–29 |
| 32–40 | 1.07–1.33 | hold | +119 → +123 → +115 | 8 f, +4° overshoot then back (moving hold) |
| **40–52** | 1.33–1.73 | **slash 2** | +115 → **−119** (234° in 12 f, peak at f43) | Right Arm yaw 104, roll 96 at f43 |
| 52–57 | 1.73–1.9 | hold | −120 | 5 f |
| **57–63** | 1.9–2.1 | sheathe | −120 → −40 | Left Arm (scabbard hand) peak **95 °/frame** at f60 |
| 63–77 | 2.1–2.57 | settle | −40 → −30, roll −48 | decays to ~0 motion for the last 6 frames; ends tilted, not at idle |

Sword `Handle` keys: offset 0.2 studs (0.42–0.77 s) → 0.64 (0.87 s) → 0.76 (0.97 s, slash 1 contact) → 0.95
(1.23 s) → snaps to 0.05 at 1.5 s. The blade slides ~0.75 studs further out of the grip during the first spin
(longer reach on the slash), then resets for slash 2. Handle rotations were not decoded.

## Measured against RoMaker calibration

| measure | this clip | calibration / timing.md | verdict |
|---|---|---|---|
| total | 77 f (2.57 s) for 2 slashes + sheathe | sword light 20–35 f, heavy 45–80 f | heavy finisher length |
| anticipation | 24 f (incl. 10 f coil hold), first turn **away** +55° | 3–6 f coil (light); heavy longer; antic "the opposite way, yaw 15–35°" | longer and bigger than the rule; correct direction |
| strike | 8 f (slash 1), 12 f (slash 2) | sword swing 6–12 f, fastest at 60–70 % | inside the range |
| hold after hit | 8 f, 5 f | 2–4 f (heavy hit-stop 6–8) | heavy |
| overshoot | +4° past +119 then back | 4–10° past, settle 3–6 f | matches |
| recovery | 20–25 f | 6–15 f (heavy longer) | heavy |
| speed | Torso 43, Head 38, legs 49–58, Right Arm 45, Left Arm 95 °/frame | limits 60 / 70 / 90 / 100 | all within |
| amplitude | Torso yaw ±123, pitch −39…19, roll −48…30; head yaw ±85 | torso yaw comfortable ±60 | double the comfort range (spin move, on purpose) |
| overlap | head counter-turns (Torso −105 → head +80) | head counter-turns to keep the target | matches |

Limb translations: raw Pose offsets reach Right Leg 1.45, Left Arm 1.37, Right Arm 0.94, Left Leg 0.82, Torso 0.59
studs. With a 180°+ torso spin these are most likely Moon IK keeping the feet planted, not stylised gaps; past the
owner's 0.6-stud "falls apart" line, so do not copy them as a style.

## Why it is good

- **Silhouette**: two full-body spins in opposite directions read even with tiny R6 parts; sword out at arm's
  length on contact (plus the 0.75-stud blade slide).
- **Timing**: wind-up away (+55°), coil, a held loaded pose, then 196–234° unwinds in 8–12 frames; short holds
  after each slash; final sheathe is the fastest arm move (95 °/frame) — a "click" ending.
- **Weight**: legs move as fast as the torso (49–58 °/frame): the whole body turns, not just the arm.
- **Overlap**: head counter-rotation keeps the eyes on the target during the coil.

## Weak or risky

- Linear-only baked keys (from Moon); editing by hand means 78 keys per joint.
- Uses 2 extra Motor6Ds named `Handle` (sword and scabbard): a standard R6 player rig lacks them, so those keys are
  dropped unless the game adds the motors.
- Ends on a tilted pose (Torso roll −48), not idle: Roblox's 0.1 s fade back will pop; add a return or hold.
- Large IK leg translations; check feet in RoMaker's checker before reuse.
- No markers (add `Hit` at f28 and f43 for VFX/damage).

## Reusable rules

- Spin slash: anticipate 5 f the opposite way (+55°), coil to −105° by f20, hold ~8 f with 15–30° drift, unwind
  ~200° in 8 f (peak ~43 °/frame Torso), hold 5–8 f with a 4° overshoot.
- Second spin back: ~235° in 12 f; alternate directions for a 2-hit combo.
- Head counter-turns ~80° against the torso during the coil.
- Extend reach on contact: slide the weapon 0.5–0.75 studs along the grip for the slash, reset after.
- Sheathe as a fast 3–6 f arm snap (~95 °/frame) at the end.
- VFX sync: slash trails at f24–32 and f40–52 (30 fps); impact/flash on f28 and f43.

## Library card

- description: "R6 two-spin sword combo with a sheathe (2.57 s, baked from Moon Animator 2): 24-frame anticipation and coil, a 196° spin slash in 8 frames, an 8-frame hold, a 234° counter-spin in 12 frames and a fast scabbard snap; uses extra Handle motors for sword and scabbard."
- tags: animation, r6, sword, slash, spin, combo, sheathe, moon animator, melee, reference
