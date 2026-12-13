# Skill Kit Day 1: base place + Light Axes (Z)

**What it is:** the base place for the four-day skill kit by the same author. It holds:
- the shared modules: `KILOFUNCTIONS` (VFX helpers), `CameraShaker`, `BoatTween`;
- the key binder `BasicFirerV3`: Z, X, C, V and B, plus a planned N "DeathsPoker" that was never released;
- one skill, **Light Axes**, an orange lightning **dash** with two summoned axes.

Element: lightning/electric (orange). Skill type: dash + weapon summon. Rig: **R15** (RightHand, LeftHand).

## Shared helpers (the part worth copying as a pattern, not as code)

- `EmitDescendants(obj, count)`: every ParticleEmitter fires `Emit(count or EmitCount attr or 30)` after its
  `EmitDelay` attribute. All the kit's burst timing lives in two attributes per emitter, not in scripts.
- `EnableDescendants` / `DisableDescendants(obj, destroy)`: toggles streams, then destroys each one after
  `Lifetime.Max + 2`.
- `EnableTrails` / `DisableTrails`: the same for trails; destroy happens after `Trail.Lifetime`.
- `ScaleParticle`: scales the Size sequence (values and envelope), Speed and Acceleration. ZOffset is left out on purpose.
- `MatchGround`: raycasts 15 studs down and recolours every emitter to the ground part's colour. Ground
  debris always matches the floor.
- `Sparks`: a "ShockWindSmall" part flies `Distance` studs along its look vector (Sine In). After `Time/2` it
  thins to 0.5–1.5 width, then shrinks to 0 (Sine Out). This makes one stretched spark streak from a part, no particles.
- Camera shake: a RenderStepped CameraShaker with a reset at RenderPriority.First and an apply at Last, so the
  shake never drifts the camera.

## Light Axes layer table

| Layer | What | Start s | Dur s | Why |
|---|---|---|---|---|
| Axes summon | 2 axe parts welded to the hands; streams on (waa ×2, moving lightning 30 fps, ToonLightning 32 fps, PointLight 3/5) | 0.00 | 2.4 | weapon reads as charged |
| Disappear burst | "burst kit", 13 emitters: Glare, weirdshock, weirdershock, extremelybright, Sparkflipx2, SmallweirdDotted, rotblues ×35, waa ×3, DecFlare, moving lightning, ToonLightning, WhiteSmoke ×35 ×2 + PointLight 30 → 0 in 0.225 s | 0.25 | 0.2–0.72 | vanish flash at the feet (−2 studs) |
| Body fade | every part to Transparency 1 in 0.075 s (Quad In); animation frozen (AdjustSpeed 0) | 0.25 | 0.145 | the "teleport" |
| Dash trail | trail part welded to HRP: moving lightning, waa ×4/×15, ToonLightning, Speed 25–36 | 0.395 | 0.155 | streak along the path |
| Dash | HRP tweened 20 studs forward in 0.175 s (Sine Out) | 0.395 | 0.175 | movement |
| Reappear burst | same burst kit, lifetimes ≈ 0.55× the disappear ones (0.06–0.33 s) + PointLight 30 → 0 in 0.225 s | 0.55 | ≤0.33 | snappier arrival |
| Re-show | parts back in 0.065 s; anim jumps to TimePosition 0.167, speed 1; "appear" + "appearhandle" bursts on each axe | 0.55 | 0.065 | |
| Spin dash | emitter Rate ×5.5 on the axes; HRP +30 studs in 0.533 s (Quad Out) | 0.85 | 0.533 | density spike = speed |
| Settle | Rate back; LockedToPart true after 0.35 s; PointLight off in 0.225 s; streams off | 1.38 | 0.5 | clean tail |
| Axe removal | appear bursts + "removal" sound; axe fades in 0.2 s, destroyed after 0.65 s | 2.38 | 0.85 | readable exit |

Sounds: `axestart` at 0, `lightningdash` at 0.395, `spinaroundsonny` at 0.55, `removal` at the exit.
Animation `lightningaxes`: 16 keyframes, 0–1.333 s, with keys at 0.083, 0.133 and 0.167 (fast) and 0.333–1.1 (spin).

## Why it is good

- **One burst template, many skills.** The same ~13-emitter "burst kit" appears in Day 1, 2 and 4, recoloured
  per skill (orange #ffa245, purple #c466ff, gold #ff9a34, red-orange #ff5533). It covers:
  - flash: Glare, LE 1;
  - two flipbook shocks: weirdshock, weirdershock;
  - a hot core: extremelybright, 0.1–0.5 s;
  - streak sparks: Sparkflipx2, VelocityParallel, Speed 8–105, Drag 6.76;
  - flickering dots: Size sequence of 20 random keys;
  - rotblues: 35 small rotating bits, Drag 5;
  - lightning flipbooks: 30–32 fps;
  - a light.
- **Duration as a feel knob.** The reappear burst uses the same emitters at about 0.55× lifetime. The arrival
  feels sharper than the departure.
- **Teleport timing.** Fade out in 0.075 s, invisible for 0.3 s, dash 0.175 s (Sine Out), fade in 0.065 s.
  The animation freezes while invisible, then jumps forward. No in-between frames, so it reads as instant.
- **Rate ×5.5** during the spin gives a density spike without new emitters. Locking particles to the part
  0.35 s after the spin keeps the tail tidy.

## Weak or risky

- R15-only (RightHand, LeftHand). On R6 use the Right Arm / Left Arm grip attachments.
- Client-only showcase code. No server, no hit detection; global `PreviousCF`. The author says it is
  "showcase code".
- Burst kit cost: about 230 particles per burst (35 + 35 + 35 rotblues and smoke plus about 100 others).
  Two bursts and the dash cost about 600 particles in 0.6 s. Fine on PC, heavy on mobile with several players.
- PointLight Brightness 30 at Range 12–24: fine alone, but several at once blow out bloom.
- Asset ids (animations, sounds) must be re-uploaded by the user.

## Reusable rules

- Burst kit: flash (LE 1, life 0.3–0.5), 2 shock flipbooks (life 0.18–0.45, Drag 5, Speed 0), hot core
  (life 0.1–0.5, Brightness 4–8), streak sparks (VelPar, Squash 0.4–0.6, Speed 8–105, Drag 6.76, life
  0.1–0.3), flicker dots (Size with 20 random keys, life 0.3–0.5), and 35 rotating debris bits (Speed
  1–21, Drag 5).
- Teleport: out in 0.075 s, gone for 0.3 s, back in 0.065 s; the arrival burst is 0.55× as long as the departure.
- A light per burst: start at Brightness 14–30, Range 12–24, tween to 0 in 0.2–0.25 s with Quad In.
- Put timing in `EmitDelay` / `EmitCount` attributes and fire everything through one emit helper.
- Recolour ground debris to the floor colour with a 15-stud raycast.

## Library card

- description: "Base place for a 4-day open-source skill kit: shared VFX helpers (emit by attribute, camera
  shake, scaling, ground colour match) and the Light Axes lightning dash (Z). Day 2–4 need it. R15."
- tags: skill kit, base place, lightning, dash, teleport, burst template, camera shake, R15, orange
