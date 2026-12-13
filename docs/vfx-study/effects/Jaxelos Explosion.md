# Jaxelos Explosion

**What it is**: a huge blue–purple energy ultimate in five staged parts (Charge 1st, Projectile 2nd, Explosion 3rd/4th, Final Part with a sky beam). Element: impact/explosion + beam + a little lightning. Skill type: ultimate.

Source: `tables/effects/Jaxelos Explosion.md`, `dumps/effects/Jaxelos Explosion.txt`. 167 emitters, 27 beams, 23 MeshParts, 1 PointLight, 1 Trail, 1 Sound, 3 ColorCorrectionEffects. **No script** in the file. 134 emitters are saved `Enabled=true` (a showcase layout); 95 carry `EmitDuration`, which in the same author's Cosmo module means `Emit(count)` every 0.1 s for that long.

## Layer table

| layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| charge sparks | Star106 (4 colours), Glowing/Blurred/Basic/Sideways Spec, Sphere s5, speed 5–15, life 0.05–0.1 | 0 | 1.8–1.9 | 84664291441643, 9841301023, 12591789267, 7994629137, 16303600564 | tiny fast glints pulled around the hand |
| charge orb | 11 stacked glows (Circle73, Flare205New, 0.35/0.8/1/1.35 glows), size grows over 1.9 s | 0 | 1.9 | 15501861373, 12159555294, 17006206111 … | the growing ball |
| charge lightning | Bezier Lightning, Double Lightning (LE 0 Br 10), Spec36, Fading Layered Crescent | 0.1 | 1.6–1.75 | 14367526987, 130816273370709, 16511756795 | crackle that sells "unstable power" |
| charge floor | 8 Smoke (speed 40–70 d8, rate 8–25) + 3 crescents (blue ramp) | 0 | 1.75 | 11841836676, 103924214973287 … | dust pushed out from the feet |
| light | PointLight #3eb5ff Br 10 Range 6 | 0 | charge | — | lights the player |
| projectile | 11 orb glows, size 2.25–3.5, LockedToPart, ω ±100 + Trail life 0.1 + 13 smoke (rate 30–50, TimeScale 0.9) | 2nd part | 0.3–0.4 | as charge orb | the shot |
| shoot burst | Simple Gapped Circle, circleFlipbook2, Circle3, Flare205New (size 0 → ~13 in 0.1–0.25 s, VelPerp) | release | 0.1–0.25 | 16924410706, 126034245450101, 16877842776 | muzzle ring |
| shoot wind | 8 wind/crescent textures #676767, VelPerp, size 0 → 9.4 | release | 0.8–1.25 | 102374151967894, 13393479327, 99096695944611 … | grey wind rings around the launch |
| spikes | Downwards Impact ×60 (10+10+40), VelPar, speed ≤35 d6, life 0.1–0.25 + Impact38/27/31 | impact | 0.08–0.25 | 129378836572027, 16892318504 | radial streaks at the hit |
| impact smoke | 8× Smoke count 5, speed 20–200 d8, life 0.1–0.3 + crescents | impact | 0.1–0.3 | 130177060021326 … | the dust puff |
| sphere blur | Blurred Spec 25/26 (6 each, size 14 → 94, transparency 0.75–0.95), Circular Smack, Unmultwork | explosion | 0.1–0.8 | 13816054573, 14447188478, 18140248952 | the giant soft dome |
| middle orb | 13 glows sized 20–86 studs, life 1 | explosion | 1 | 2065087237, 16877946118 … | dome core |
| explosion meshes | Neon MeshParts 95×95×75 dome, 100×50×100, wind rings 130–210 (tr 0.8), Shockwave 165–220 | 4th part | unknown (no script) | meshes 119622513058728, 94786095125597, 643098245 | 3D volume particles can't give |
| final beam | 12 Beams 30–200 wide, TextureSpeed 9, LE 0.2–1, Br up to 50 + HollowedCylinder 120×500 | final | unknown | 1851669703, 9149045341, 18837564141 … | vertical pillar of light |
| shockwave beams | 8× Beam97 black, width 70, TextureSpeed −12.5, transparency hard edge at 0.16 | final | unknown | 123729088029604 | black rotating ring at the base |
| beam fog | 7× BeamWavey fog, width 300 → 20, TextureSpeed −2 | final | unknown | 12251461261 | fog sucked into the pillar |
| beam particles | 4x4 Impact / Energy Spec / Barely Visible size 60, **speed 1000–2000**, rate 60; 2x2 Energy / Black Smoke size 0 → 100, speed up to 1000, Cylinder VelPar | final | 1 (+0.1–0.6) | 12800352216, 131880846582449, 11764000644 | streaks shooting up the pillar |
| glow | Blue Lens Flare size **275**, count 10, Z −25 | final | 1 | 113958093145382 | fills the screen with blue |
| debris | Debri/Roblox Rock/Brown Rocks speed 750–1500, a(0,−200,0), life 0.3–2 + Basic crack size 100, life 7 | final | 1.75 | 15270482724, 136581833933602, 16456027820 | rocks thrown up + a crater decal-particle |
| screen | ColorCorrection "Blue"/"Bright" Br 0.4 tint #2181ff, "Inverted" **Br −1** | unknown | unknown | — | blue tint and a negative-flash frame |
| sound | "Bass" 121655185608988 vol 0.5 | unknown | — | — | low boom |

## Timing

- No script, so exact seconds are **unknown**. Durations from attributes: charge 1.9 s (sparks/orb), lightning 0.1 → 1.7 s, floor smoke 1.75 s, projectile smoke 0.3–0.4 s, final beam particles 1 s, final debris 1.75 s, Off-centred dots 1.35 s.
- Order is given by folder names: Charge (1st) → Projectile (2nd) → Explosion (3rd: MeshAround 40 studs) → Explosion (4th: dome + wind rings + shockwaves) → Final Part (pillar beam, debris, crack).
- Screen: the three ColorCorrections are saved disabled; the intended order (tint → invert flash) is a guess.

## Why it is good

- **Scale ladder**: hand-sized charge (sparks 0.2–0.75 studs) → projectile 2–3.5 → dome 95 → shockwave 220 → pillar 500 tall. Each stage is ~3–5× the last.
- **Value**: inverted ColorCorrection (Brightness −1) gives one negative frame; black Beam97 shockwave ring and black "Wispy Aberration" (size 70, life 0.03) cut dark shapes into the blue.
- **Colour**: tight palette, blue #3369ff–#5784ff with purple accents #9b74ff/#b742ff; smoke stays neutral grey #505050 so the blue pops.
- **Speed contrast**: pillar streaks 1000–2000 studs/s at life 0.1–0.2 vs dome blur life 0.8 vs crack life 7.
- **Mesh volume**: Neon dome and wind rings at transparency 0.8 give a 3D body that faces-camera sprites can't.

## Weak or risky

- Very heavy: 167 emitters + 27 beams + 23 mesh parts; ~309 EmitCount plus 95 emitters that repeat for 1–1.9 s (rate 25–80) → several thousand particles at the final part.
- Sizes 60–275 studs and speeds up to 2000: fill-rate cost and they clip through the camera.
- Saved Enabled=true: if you drop it into a place, everything emits at once. You need your own emit script.
- No timing data: a builder has to re-time it.
- ~90 third-party texture/mesh ids and a sound id; all need re-upload.

## Reusable rules

- Ultimate scale ladder: charge ≤1 stud → projectile 3 → dome 90–100 → shockwave 160–220 → pillar 500.
- Pillar streaks: size 60, speed 1000–2000, life 0.1–0.2, rate 60 for 1 s, Disc WorldUp, LE 0.25 Br 10; one copy at LE −1 for dark streaks.
- Charge glints: Sphere shape SpreadAngle 5, speed 5–15, life 0.05–0.1, size 0.2–0.75, LE 0.8–1, Br 5–10, for 1.9 s.
- Wind rings at launch: grey #676767, VelPerp, size 0 → 9 (fast ease-out), transparency 0 → 1 (quadratic), life 0.8–1.25, LE 1 Br 0.31.
- Screen negative flash: ColorCorrection Brightness −1 for one beat, then tint #2181ff Br 0.4.
- Debris throw: speed 750–1500, Acceleration (0, −200, 0), Drag 13, life 0.3–2.

## Library card

- description: "Five-stage blue–purple ultimate: charge with lightning, energy shot, 95-stud Neon dome with wind and shockwave rings, then a 500-stud light pillar with rock debris and an inverted screen flash (no script, showcase layout)."
- tags: ultimate, explosion, beam, pillar, shockwave, blue, purple, charge, debris, heavy
