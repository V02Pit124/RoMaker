# Water Trails

## 1. What it is
Element: **water**. Skill type: **technique demo**, a fountain or spray of water ribbons. One Part-Icles emitter
(`WaterTrails`) bursts **15 particle parts**. Each part drags a wide Trail that plays a 16-frame water flipbook, falls under
heavy gravity and bounces on the floor. It is a single-layer building block, not a finished skill.

## 2. Layer table
| layer | what it is | start s | duration s | texture | why it is there |
|---|---|---|---|---|---|
| core (emitter) | `WaterTrails` Part-Icles emitter, EmitCount 15, EmissionDirection Bottom, particle life 0.6–1.5, Acceleration Y −400 | 0 | 0.6–1.5 | — | throws 15 heavy water blobs |
| trail ×15 | Trail between attachments at z −2.26 and z +6.44 (a ribbon about 8.7 studs wide × WidthScale), TrailLife 0.6–1.0 | 0 | 0.6–1.0 | 16-frame TrailFlipbook, 30 fps OneShot (124271544806885 … 72650634497461) | an animated water ribbon behind each blob |
| trail width | GraphBlender: width 0 → 0.988 at 24 % → 0. Base WidthScale 0.02 → 1 at 0.12 → 0.01 | — | — | — | the stream swells and tapers like a pouring stream |
| trail colour | over the particle's life: white #ffffff → cyan #3ff0ff | — | — | — | white foam at launch, cyan water as it falls |
| trail brightness | TEmitBrightness 0.03 → **3.93 at 12.6 %** → 0.82 at 37.7 % → 0.10 | — | — | — | a short glint as the stream forms, then a calm body |
| debris (physics) | OnHit: Collision Bounce, bounciness 0.5, friction 0.3, Spin 2, HitCheckInterval 0, ChainDepthLimit 15 | on hit | rest of life | — | blobs splash off the ground instead of passing through |

## 3. Timing
- There is no script timeline. A single emit releases all 15 at t = 0.
- The brightness peak is at 12.6 % of the trail life (about 0.08–0.13 s), so the peak frame is around 0.1 s.
- Blobs land after roughly 0.3–0.5 s (gravity −400; the launch speed is **unclear** because the attribute string is cut
  off in the dump) and bounce once or twice before dying at 0.6–1.5 s.
- The OnHit module only does `print("yippers")` and `print(HitInstance.Name)`. That is debug output, not an effect.
- No camera shake, sound or flash.

## 4. Why it is good
- **Silhouette**: a wide ribbon (about 8.7 studs) with a swell at 24 % reads as a thick pouring stream, not a thin line trail.
- **Animated texture on a trail**: the 16-frame flipbook makes the ribbon churn like liquid. A static trail texture
  cannot do that.
- **Value**: LE 0 with a brightness spike to 3.9 → 0.1 gives one bright glint and then lets the water sit back.
- **Colour**: the white → cyan shift over life is foam turning into water.
- **Motion**: gravity −400 (about 2× world gravity) plus bounce 0.5 and friction 0.3 gives weight. Splashing off the floor
  sells the liquid.

## 5. Weak or risky
- It needs the **Part-Icles runtime** (TrailEmitter, GraphBlender, collision events). Plain Roblox Trails cannot flipbook.
- 15 parts that ray-check every frame (HitCheckInterval 0). That is fine for one cast but expensive if spammed.
- The OnHit debug `print` runs on every bounce, which spams the console in a real game.
- The base Trail has `Texture=""` and LightInfluence 1. Without the engine it is a flat white strip lit by the scene.
- The 16 flipbook decal ids are probably the author's uploads and need re-upload.
- It is a single layer, with no splash or droplets on landing.

## 6. Reusable rules
- **Liquid ribbon**: a trail between two attachments 6–9 studs apart, width curve 0 → 1 at 0.12–0.24 → 0, life 0.6–1.0,
  transparency 0 → 1.
- **Glint curve**: brightness 0 → 3.9 at 12 % → 0.8 at 38 % → 0.1. Use it for any liquid or energy stream that should
  flash once on spawn.
- **Foam-to-water colour**: white → #3ff0ff over life.
- **Heavy water**: accel Y −400, bounce 0.5, friction 0.3, spin 2, life 0.6–1.5.
- **Without Part-Icles**: fake the flipbook trail by swapping the Trail.Texture across 16 frames at 30 fps from a client
  script (about 0.53 s per loop).

## 7. Library card
- description: "Part-Icles water fountain: 15 heavy blobs each drag a wide 16-frame flipbook water ribbon that glints white, turns cyan, falls at −400 gravity and bounces on the floor."
- tags: water, trail, flipbook-trail, fountain, spray, gravity, bounce, part-icles, ribbon
