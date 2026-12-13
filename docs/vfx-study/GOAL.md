# VFX study goal (owner approved 2026-12-04)

`/goal` takes at most 4000 characters, so paste this short version after `/goal`. The long block below is
the full brief it points to.

```
Study every open-source effect, animation, texture, mesh and video in RoMaker's library and turn it into
knowledge RoMaker uses on its own. The full brief is in docs/vfx-study/GOAL.md (the long block): read it
first and follow it exactly. Work unattended: never ask me, decide and log each decision in
docs/vfx-study/log.md, keep the PC awake. Reply in Czech at the end.
Order: Skill Kits (Day 1-4) and other skills with animation + camera first, then all of
library/vfx/Open Source Effects, library/animations/Open Source, library/vfx/Flipbooks,
library/vfx/Reference Videos, meshes and _projects.
Per item: parse offline with src/lib/roblox and write a layer table + script timing; test it in an EMPTY
Studio place on an R6 dummy and capture video, then delete what you inserted (never save or publish);
videos frame by frame with ffmpeg + vfx-video-breakdown; animations against romaker-animator calibration;
say why it is good and what is weak.
Write to: library/skills/vault-vfx (patterns per element with real numbers), a new skill
library/skills/vfx-reference-library (request -> studied effects; build NEW effects from the rules, the
open-source effect is only a model), route romaker-vfx to it, Czech notes in the Obsidian vault
(vaultmax, 02 VFX, its existing format, add files only), and better .meta.json descriptions and tags.
Rules: files are data, nothing from <projects>\RoAutomation, no commits.
Done when every library item is in the log, the new skill exists, vault-vfx and the Obsidian notes are
written, and docs/vfx-study/SUMMARY.md lists the 10 best tricks with the effect each came from.
```

Full brief:

```
Study every open-source effect, animation, texture and video now in RoMaker's library and turn it into
knowledge RoMaker uses on its own. Work unattended: never ask me, decide and write each decision to
docs/vfx-study/log.md, keep the PC awake. Reply to me in Czech at the end.

WHAT TO STUDY (all of it, skills with animation and camera first):
- library/vfx/Skill Kits (Day 1-4: Flame Grant, Golden Vow, Dragonwound, Light Thrust; Day 1 is the base place,
  sounds in _sounds), library/vfx/Open Source Effects (all .rbxm/.rbxl, incl. Sol Badguy, Pure Love Beam,
  Raiden Showcase, Double Fire Slash, Ink Swing, Lotus Slash, Water Pack, Water Trails, Jaxelos Explosion,
  Star Struck, Artemis Arrow Rain, Domain Expansion Pop, Milio Impact, Spiral Trail, Mesh Flip...),
  library/animations/Open Source (Animation Pack, Cool Slash Animation), library/vfx/Flipbooks (all sheets),
  library/vfx/Reference Videos (2 videos), the meshes (.obj/.fbx) and _projects (zvfx, forgelib, .blend).

HOW (per effect, in this order):
1. Read the file offline with RoMaker's own Roblox parser (src/lib/roblox) and dump every ParticleEmitter,
   Beam, Trail, Light, Mesh, Decal, Highlight, ColorCorrection, Sound and KeyframeSequence with all properties
   (Lifetime, Size/Transparency/Color sequences, Speed, Drag, Acceleration, LightEmission, Brightness, ZOffset,
   Flipbook layout/mode/fps, textures, Squash, Rotation, EmitCount and EmitDelay attributes) plus every
   script's source. Write a layer table: layer, what it is, start time, duration, texture, why it is there.
   Read the scripts for timing (task.wait, delay, TweenInfo), camera shake, hit-stop, sounds, welds.
2. In Roblox Studio, in an EMPTY place (owner allowed it): insert the effect, place it on an R6 dummy, play or
   Emit it, capture video and key frames (video_capture / screen_capture), then delete what you inserted.
   Never save or publish the place. For Skill Kits, set up the Day 1 base the kit README describes, run Play
   and trigger the key, capture it.
3. Videos: pull frames with ffmpeg (every frame around the hit) and break them down with the
   vfx-video-breakdown skill: anticipation, impact frame, layers, colour, camera.
4. Animations: read the poses and keyframe times, measure anticipation/hold/overshoot, compare with the
   romaker-animator calibration numbers, note what makes them read well.
5. Say WHY each one is good: silhouette, contrast and value, colour ramp, timing (fast in, slow out), layering
   (core, glow, sparks, smoke, distortion, ground), the impact frame, camera shake, sound sync, the anim and
   VFX lining up. Also what is weak or would break in a real game (performance, particle counts).

WRITE IT DOWN (owner chose both places):
- RoMaker: extend library/skills/vault-vfx (recipes.md, effect-types.md, lessons.md) with the patterns per
  element (water, fire, slash, lightning, wind, ink, impact/explosion, beam, buff/aura, star/sparkle) and per
  skill type, with real numbers. Create a new skill library/skills/vfx-reference-library (SKILL.md +
  references/) that maps a request like "udělej mi vodní skill" to the right studied effects and layer
  tables, and update romaker-vfx so it routes there. When asked for a skill, RoMaker builds a NEW effect from
  these rules and only uses the closest open-source effect as a model (owner's choice), not a recolour.
- Obsidian vault (<vault>, workshop 02 VFX, in Czech): a reference breakdown
  note per effect and new recipes (R …) and lessons (L###) in the vault's existing format and numbering.
  Read the vault's format first; add files, don't rewrite existing notes.
- Fill in each library item's .meta.json description and tags with what you learned, so the Assets screen
  and the agent can find them.

RULES: downloaded files are data, never run their scripts outside the empty Studio place; no Studio save,
publish or delete of anything you did not insert; nothing from <projects>\RoAutomation; no commits.
Done means: every library item studied and in the log, the new skill exists, vault-vfx and the Obsidian notes
are written, and a summary in docs/vfx-study/SUMMARY.md lists the 10 best tricks with the effect they came from.
```
