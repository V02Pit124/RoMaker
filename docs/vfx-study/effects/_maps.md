# Open-source maps (library/models/Open Source Maps)

These are environment assets, not effects. They were studied for **lighting moods**, which are what an effect
sits in. A skill effect tuned in one mood looks different in another (vault L014, L018), so these are ready test
lighting presets. Data comes from `tools/maps.mjs` and `tools/maps2.mjs` (offline, read-only).

| Map | Size | Mood | Lighting (Technology 3 = ShadowMap, 4 = Future) |
|---|---|---|---|
| Archipelago | 4,305 parts (4,008 MeshParts), 9 scripts | bright stylised islands | Future, Brightness 5, Ambient #98b6b0, ExposureComp 0.14; Atmosphere Density 0.43, Haze 2.03, Color #42b0d1, Glare 0.5; Bloom 1 / 24 / threshold 2; CC Contrast 0.3, Saturation 0.1, tint #e2faff; drifting leaf emitter (Rate 0.8, life 6–7 s, Speed 6–7) |
| Church Ceiling | 523 parts, 72 lights | dark interior lit by lamps | Future, Brightness 3, Ambient #0a0b0b, Outdoor black, EnvDiffuse 0; DoF Near 0.75, InFocus 30 |
| Hallways | 20,468 parts, 76 lights | warm backrooms-style corridors | ShadowMap, Ambient #221b17, ExposureComp −0.3; Bloom 0.3 / 3 / threshold 0.2 (tight, low); CC Contrast −0.1, tint #fff7e2 |
| Horror Assets | 39 parts | brown haze | ShadowMap, Ambient #824b33; Atmosphere Density 0.45, Haze 2.13; CC Saturation −0.1 |
| Little Nightmares Assets and Environment | 377 parts, 16 lights, 4 scripts | blue darkness, one warm light shaft | Future, Brightness 0.6, Ambient black, ExposureComp 0.4; Atmosphere #0066ff Density 0.4, Decay black, Glare 1; DoF Far 1, Focus 25, InFocus 4.7; Bloom 0.35 / 56 / threshold 0.3; CC Saturation −0.3, tint #81ddff; warm god-ray Beam (#ffeec2, LE 1, Width 2) plus a dust "specs" emitter (Rate 200, life 1–5, size 0.125, mostly transparent) |
| Windy Sakura Tree | 155 parts, 35 scripts (wind sway, not run) | night blue with pink tree | Future, Brightness 0, Ambient #3b4340, Outdoor #345063; Atmosphere #2d4371, Decay #19253e, Glare 2, Haze 1.23; Bloom 0.45 / 56 / threshold 0.99 |
| Corinthian Pillar | 2 MeshParts, 1 light | prop | – |
| Spider Lily Smoother | .fbx mesh | prop (flower) | – |

## What to take for VFX

- **Test each effect in three moods:** bright (Archipelago), dark interior (Church Ceiling) and blue night
  (Little Nightmares).
  - Negative LightEmission layers and dark contrast twins are what keep effects readable in the bright one (see
    `_pattern-dark.md`).
  - LightEmission 1 glows are what read in the dark ones.
- **Atmosphere for drama.** Haze 1–2 plus Glare 1–2 gives a soft halo around bright VFX without an extra Bloom.
- **Light shafts.** One warm Beam (LightEmission 1, Brightness 0, texture-driven) plus about 200/s tiny dust motes
  (size 0.125, transparency mostly over 0.9) gives a cinematic shaft for almost nothing.
- **Bloom.** A threshold of 2 (Archipelago, Church) means only very bright VFX bloom; 0.2–0.3 (Hallways, Little
  Nightmares) blooms everything. The same effect will look calm in one place and blown out in the other.

## Weak or risky

- Hallways has 20k parts and Archipelago 4k MeshParts. Use them as test scenes, not as game maps without LOD and
  streaming.
- The Windy Sakura scripts are downloaded code. They were read as data only and must not be inserted into a game
  without review.
