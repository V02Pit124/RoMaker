# Star Struck

## 1. What it is
Element: **star/sparkle + impact** (purple-violet energy with hot orange accents). Skill type: **AoE ultimate**, a barrage
of 5 star strikes that fall from the sky onto points spread over about 75 × 77 studs.
- `StarStruckLine1..5` are identical copies (132 emitters each, 660 in total) staggered with EmitDelay
  0 / 0.15 / 0.3 / 0.45 / 0.6.
- Inside each line every emitter fires **twice**: at the line delay and again 0.1 s later (a double tap).
- One Moon marker fires the whole thing: `shared.vfx.emit(workspace.StarStruck)`.

## 2. Layer table (one strike, one tap)
| layer | what it is | start s | duration s | texture | why it is there |
|---|---|---|---|---|---|
| beam (sky strike) ×4 | BeamLaunch: width 25.5→0 (#ff9130 LE 0.4 Br 10; #5420af LE 0.5 Br 10) and 60→0 / 50→15 shards (#6030ff Br 20; #ff5f37), 360 segments, TextureSpeed 10, transparency pulse peaking at 0.5 | line delay | 0.2 | 13821091893, 12991508490, 12781855094 | the star bolt coming down |
| beam (whirl) | Whirlwind beams #ff7a21, width 25→39, curve ±16.9 (or ±3.4), 100 segments, TextureSpeed −5 | 0 | 0.2 | 124753331461910, 92479326699673 | orange swirl at the hit |
| flash | Main/glow #6633ff LE 1 Br 15, **0.09 s**, 24 studs; Flash #6633ff 0.09 s, 39.6 studs; Hit **#ff643d Br 40, 0.06 s**, 22.7 studs (2x2 flipbook) | 0 | 0.06–0.09 | 1075864321, 130893832871890, 17265977573 | the impact frame, violet plus an orange hot spot |
| glow | glow 0.51 s Br 5; Glowy/Glow #6687f2 LE 1 Br 10 for 1.6 s; #8546f2 ×5, squash 0→3 | 0 | 0.5–1.6 | 1075864321, 72485468908363, 129922860680208 | afterglow |
| ground/shockwave | Whitewind winds #f4f4f4 ×4 (VelPerp, size 0→29, life 0.15–1.15); Roar white 47.5 studs 0.3 s; HardRing #7958ff Br 10 rot −1050…−700; **ThickRing #000000** rot −883…−589 | 0 | 0.2–1.15 | 109440284900004, 10149702982, 11820076505, 10039693328, 6862984716 | expanding rings, one of them black |
| dark smoke | "2" ×3: **#000000 LE −0.4** + #6e6e6e LE 1, 25.8 studs; Slam wadwawdad #000100 ×3; goodshockwa #000000; Impact4 #411212 / #cb4625 | 0 | 0.3–1.2 | 10859315454, 88904091359499, 81831254526415, 78043674430474 | dark mass behind the light, for value contrast |
| sparks | Sparks ×10 #6633ff LE 0.5 Br 30, speed 68–170, drag 4.8, accel Y −129, VelPar; Spec #ff5739 rot ±1216 | 0 | 0.2–0.6 | 16002249604, 17826438728 | streaking embers |
| star specs | z/spec star ×4 ×2 #6d53ff LE 0.35 Br 20, speed 32–61, rot ±475; Bold/C1 ×15 #774eff **LE −2** Br 10, speed 13–77, rot ±1027 (+5 VelPar) | 0 | 0.3–1 | 16879806460, 85519442962093 | flying little stars, the "star" read |
| impact cards ×5 | Glowy/Impact1: #7945ea / #3b6fea, life **0.03–0.25**, size 27–38, squash 0.3–3 | 0 | 0.03–0.25 | 6763809313, 13051695094, 14813420032, 10598374841, 11037779500 | stacked smear frames |
| fire accents | boom/Glowy: Fading Glow #ff7e3e, Flare Twinkles #ff7f23, vfxtuff #ff9e49 (0.06–0.1 s, 19–30 studs) | 0 | 0.06–0.4 | 107821950776778, 96013523226630, 130039509044466 | a warm hot core inside the cool violet |
| rising energy | ENERGYYY #7958ff 8x8, accel Y +29.6, life 0.6–1.2 | 0 | 1.2 | 97130732091369 | energy lifting after the hit |
| mesh ×10 | Spin2 neon #ff8d60 / #6a85ff (31×17 → 12×54: a disc squeezed into a column, 0.2–0.4 s); Model #6078ff (42×20 → 5.6×22, 0.2 s); Model #000000 neon + Highlight red fill 0.5 / white outline (0.2–0.5 s); Spin decal mesh 0.7 s; W/W4/W5 ground shells 20 → 58–65 studs; Whirlwind 1 s | 0 | 0.2–1 | meshes 5922911630, 113322248153294, 74181482131152, 87273433428492, 4681227436 | 3D pillar and crater shapes |
| odd accent | "Full Shockwave" #48ff34 and Impact16 #29a72f (green, LE 0.4–0.6) | 0 | 0.15–0.28 | 10529371971, 16892233716 | likely a leftover recolour (see Weak) |

## 3. Timing
- Strikes land at **0.00, 0.15, 0.30, 0.45, 0.60 s**. Each one taps again 0.1 s later (0.10, 0.25, 0.40, 0.55, 0.70).
  That is a 10-hit rhythm every 0.05–0.10 s.
- Each strike's beam bolt lives 0.2 s, starting on the strike's delay.
- Peak frame per strike: +0.00–0.09 s (Hit 0.06 s, glow and Flash 0.09 s, impact cards 0.03–0.07 s).
- Tail: Glowy/Glow 1.6 s, Whirlwind mesh 1 s, so the last light dies at about 2.3 s.
- No camera shake, Highlight-flash script or sound. The Highlights sit inside meshes and are switched by the emitter
  runtime. There is a Bloom post effect in Lighting (values not checked).

## 4. Why it is good
- **Rhythm**: 5 strikes at 0.15 s spacing, each with a 0.1 s echo, gives a drum-roll barrage. The double tap doubles the
  hit count without new art.
- **Value**: violet light layers sit on top of true black layers (ThickRing #000000, "2" #000000 LE −0.4, wadwawdad, a
  black neon mesh with a red Highlight). Every hit has a dark core under the bright flash.
- **Colour**: cool violet (#6633ff / #7945ea / #774eff) with a short hot orange (#ff643d Br 40, #ff7e3e) only in the first
  0.06–0.1 s. The complementary pop sells heat at the impact frame.
- **Impact frame**: three flashes of 0.06–0.09 s at 22–40 studs plus five smear cards at 0.03–0.25 s.
- **Silhouette**: a sky beam narrowing 25→0 (a spike), the Spin2 disc squeezing into a 54-stud column, and ground shells
  expanding 20→65.
- **Motion**: ring rotations of 700–1216 °/s, star specs ±475–1027 °/s, sparks with gravity −129.

## 5. Weak or risky
- **660 emitters and about 1,420 burst particles** (sum of EmitCount), plus 28 beams with 360 segments. 237 emitters peak at
  ≥ 20 studs (p90 is 22.7). This is heavy. Merge each strike into one emitter set and offset it by script.
- Every line is a full duplicate (5 × 132). Changing one value means editing 5 places.
- Green layers (#48ff34 "Full Shockwave", #29a72f Impact16) in a violet effect look like a recolour leftover.
- It needs the Forge/Moon emit runtime for EmitDelay, mesh tweens and Highlights.
- About 50 decal and mesh ids, some of them private uploads, so expect a re-upload.

## 6. Reusable rules
- **Barrage cadence**: N strikes at 0.15 s spacing, each echoed at +0.1 s. 5 strikes take 0.7 s in total.
- **Impact frame stack**: a violet glow (LE 1 Br 15, 0.09 s, 24 studs) + a large Flash (0.09 s, 40 studs) + an orange Hit
  (Br 40, 0.06 s, 23 studs).
- **Dark under light**: put a black ring (#000000, LE 0.25 Br 6, rot −880…−590) and a black smoke card (LE −0.4) under
  every violet flash.
- **Sky bolt**: a Beam width 25 → 0, 360 segments, TextureSpeed 10, life 0.2, transparency 1 → 0 at 0.5 → 1.
- **Star specs**: 15 per hit, speed 13–77, RotSpeed ±1000, LE −2, Br 10, size 1.3–1.6, life 0.3.
- **Column squeeze mesh**: neon disc 31×17 → 12×54 over 0.2–0.4 s with a random Y start rotation of 0–360.

## 7. Library card
- description: "AoE star barrage: 5 sky-bolt strikes 0.15 s apart, each double-tapping 0.1 s later, with violet flashes, a hot orange impact frame, black rings under the light, spinning star specs and column-squeeze meshes."
- tags: star, sparkle, impact, aoe, ultimate, barrage, purple, sky-strike, shockwave, heavy
