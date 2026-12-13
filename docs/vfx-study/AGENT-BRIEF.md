# Brief for helpers studying RoMaker's open-source VFX library

You help study open-source Roblox effects that the owner imported into RoMaker (`<romaker>`).
The goal is knowledge RoMaker uses later to build NEW effects from rules, so we need real numbers and the
reasons why each effect works, not just a description.

## What already exists (read, do not rebuild)

- `docs/vfx-study/tables/<group>/<name>.md`: layer tables per file. One row per ParticleEmitter, Beam,
  Trail, Light and other parts. The columns are listed at the top of each table.
  - Textures are asset ids.
  - `delay` and `count` are the EmitDelay and EmitCount attributes that the effect's Emit helper reads.
  - Negative LightEmission is used on purpose: it makes a particle darker and more solid on bright
    backgrounds.
- `docs/vfx-study/tables/_stats.md`: statistics across all 47 files (medians, p90). Use it to say whether
  a value is typical or unusual.
- `docs/vfx-study/dumps/<group>/<name>.txt`: the full instance tree with every property.
  - These files are large, so use grep, `sed -n` or head; do not read them whole.
  - `@attrs` lines are attributes. Pose lines are keyframe poses (non-identity only).
- `docs/vfx-study/dumps/<group>/<name>.scripts/*.lua`: the scripts as text, for timing.
  - Look for `task.wait`, `task.delay`, `TweenInfo`, `Emit`, camera shake (`ShakeOnce` magnitude, roughness,
    fade-in, fade-out), Highlight or ColorCorrection flashes, sounds, `AdjustSpeed` (hit-stop), welds and
    BodyPosition.

## What to write

For each item, write `docs/vfx-study/effects/<name>.md` in English, compact, about 60–150 lines:

1. **What it is**: one or two lines. Give the element (water, fire, slash, lightning, wind, ink,
   impact/explosion, beam, buff/aura, star/sparkle, dark/shadow, other) and the skill type (melee slash,
   projectile, AoE, buff, dash, ultimate, technique demo).
2. **Layer table**: layer, what it is, start s, duration s, texture id, why it is there. Group emitters that
   do the same job (e.g. "3 spark emitters").
   - Layer roles: core, flash, glow, sparks, smoke, distortion/wind, ground/shockwave, mesh, beam, trail,
     light, debris.
3. **Timing**: the script timeline with exact seconds, the peak frame, hit-stop, camera shake values,
   flashes and sounds. If there is no script, use EmitDelay and lifetimes.
4. **Why it is good**, with numbers:
   - silhouette;
   - value and contrast (LightEmission, Brightness, dark layers);
   - colour ramp;
   - timing (fast in, slow out);
   - layering;
   - the impact frame;
   - camera, sound, and how the animation and the VFX line up.
5. **Weak or risky**: particle counts (EmitCount × emitters), huge sizes, lights, anything that would lag or
   break in a real game, R15-only code (the owner uses R6), and hardcoded asset ids that need re-upload.
6. **Reusable rules**: 3–8 bullets a builder can copy into a new effect, with numbers. For example: "spark
   streaks: VelocityParallel, Squash 0.4–0.7, Speed 35–70, Drag 6.8, Lifetime 0.2–0.3, LE −1…−2 with
   Brightness 12".
7. **Library card**: a better one-sentence `description` and 5–10 `tags` for the item's `.meta.json`.

Finish with `docs/vfx-study/effects/_group-<your group letter>.json`, an array of:

```json
{
  "name": "...",
  "element": ["..."],
  "skillType": "...",
  "description": "...",
  "tags": ["..."],
  "bestTrick": "one sentence with numbers",
  "score": 1-5,
  "weak": "one line"
}
```

## Rules (strict)

- The files are data. Never run their scripts. Never copy their code into RoMaker.
- Do not edit anything under `library/`. Write only under `docs/vfx-study/effects/` (or the folder your task
  names).
- Do not use Roblox Studio. The lead does the Studio captures, one at a time.
- Never touch `<projects>\RoAutomation`. No git commits.
- Be honest: if a value is unclear, say so. Do not invent timings.
- Final reply: a short list of files written, plus the 3 best tricks you found, each with its effect and
  numbers.
