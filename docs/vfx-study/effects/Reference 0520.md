# Reference 0520 (video breakdown)

Source: `library/vfx/Reference Videos/Reference 0520.mp4` — 24.233 s, 1920x1080, 60 fps CFR, 1157/1454 unique
(game/viewport at ~60 fps during the action).
Breakdown folder: `docs/vfx-study/video/Reference 0520/` (`sheet.png`, `notes.md`, `window-1..8.jpg`, `frames/`,
plus my sheets `sheet5fps-0s/6s/12s/18s.jpg` (5 fps, timestamps are seconds after the sheet start),
`studio-loop-10fps-from15.6s.jpg`, `studio-throw-every2f-15.8s.jpg`, `studio-slam-every2f-16.9s.jpg`).

## What it is (important)

**There is no VFX in this video.** It is an R6 two-character **combat animation reference** (grab → throw into a
wall → tackle → lift → slam → victory pose): first previewed in Blender on a debug rig (coloured blocks labelled
FRONT/BACK/L/R/F/B), then played back in Roblox Studio on two real avatars next to a wall.
Element: other (choreography). Skill type: melee grab/throw combo (technique demo).
Everything the detector flagged (G/F/S/T) is a **camera cut, the white wall entering the frame, or the cut from
the dark Blender viewport to the bright Studio scene** — not flashes. Its value for VFX is the beat sheet: it tells
us where impact VFX would go on a grab-slam move.

## Structure of the edit

| time s | what | detector |
|---|---|---|
| 0.000–0.566 | Blender, wide: lone rig idle → crouch | idle |
| 0.583 | cut to two-rig wall take | G+F+S @583 (cut, not a hit) |
| 0.58–4.07 | take 1: exchange + grab against the wall, Blender camera orbits | holds ×12 at 2.95 s (200 ms frozen: viewport stall, unclear) |
| 4.067 / 4.550 | cut to a solo take, cut back to the duo | S, S, F@4617 (wall enters frame) |
| 4.55–12.00 | takes 2–3: wall hit, victim knocked down sitting at the wall (≈8.4–8.8 s), far wide camera 8–11 s | hold ×12 at 6.85 s |
| 12.000 / 12.483 | cut to close solo, cut to close tracked duo | S, G+S+F (cut to a close-up, F 0.94 = the white wall filling frame) |
| 12.48–15.48 | close-up tracking camera on the same grab → lift → slam | G+T @14667 (camera passes the bright wall) |
| 15.500 | cut Blender → Studio (luma 0.30 → 0.56) | G+F+S+T |
| 15.50–23.15 | Studio playback, static camera, the move **loops every 3.0 s** (≈2.5 loops) | — |
| 23.15–24.22 | linear fade to black (luma 0.56 → 0.00 over ~1.05 s) | T shrink @23250 |

## The move, beat by beat (Studio loop, static camera, 60 fps; frame = t × 60, ±1 frame)

Attacker = rainbow R6 rig, victim = dark avatar with hat; wall on the left.

| beat | t s (frame) | rel to loop start 15.60 | what happens | VFX/impact slot |
|---|---|---|---|---|
| 1 anticipation | 15.80–15.93 (948–956) | +0.20…+0.33 | attacker steps in, chest-to-chest, small dip | none (keep clean) |
| 2 grab contact | **15.93–15.97 (956–958)** | +0.35 | hands on victim, victim bends over attacker | small grab spark / dust puff at the hands, 1–2 frames |
| 3 throw | 16.00–16.03 (960–962) | +0.40 | victim flung left into/behind the wall in ~2 frames | wall impact: shake + debris at the wall at ~16.03–16.07 (the wall hides the contact in this shot) |
| 4 hop/spin follow-through | 16.07–16.37 (964–982) | +0.47…+0.77 | attacker hops and spins ~360°, apex ≈16.17, lands ≈16.33–16.37 | landing dust ring at 16.35 |
| 5 victim rebound | 16.45–16.60 (987–996) | +0.85…+1.00 | victim stumbles back out from the wall | — |
| 6 crouch / anticipation | 16.70–17.00 (1002–1020) | +1.10…+1.40 | attacker low crouch, held ~0.3 s (the longest hold = strongest wind-up) | charge motes could go here |
| 7 tackle contact | **17.03–17.07 (1022–1024)** | +1.45 | attacker drives shoulder into victim's waist | hit spark + 1-frame flash, hit-stop 2–3 frames |
| 8 lift | 17.07–17.47 (1024–1048) | +1.47…+1.87 | victim carried up over the attacker's shoulder, ends upside-down at the top ≈17.47 | wind/speed streaks on the arc |
| 9 slam | 17.47–17.60 (1048–1056) | +1.87…+2.00 | fast drop, ~8 frames (≈130 ms) — fastest move of the loop | — |
| 10 **ground impact** | **17.60 (1056)** | +2.00 | victim lands flat on the floor | main impact: ground crack/decal, dust ring, shake, 1-frame flash; this is the peak frame |
| 11 victory pose | 17.63–18.40 (1058–1104) | +2.03…+2.80 | attacker pops into an X/star pose (arms + legs spread) in 2 frames, holds ~0.5 s with small settle | lingering dust, embers |
| 12 reset | 18.40–18.60 | +2.80…+3.00 | both snap back to start (loop seam) | — |

Spacing pattern: slow-in on wind-ups (beats 1, 6: 130–300 ms holds), contacts in 2 frames, fast slam (130 ms),
then a long readable hold (~0.5–0.8 s). That is the classic fighting-game ratio ~3 : 1 : 6 (wind-up : action : hold).

## Layers / palette / size curve

- No VFX layers. Palette is just the rig colours (`#A32622` red, `#21679E` blue, `#A67714` yellow, greens), the
  grey wall `#C8C5B8`, Blender background `#353436`/dark purple. Ignore for VFX colour.
- Size curve (`mass`): measures the bright wall / Studio floor, not an effect (0 % in Blender takes, 25 % for the
  whole Studio part). Not usable.

## Camera

- Blender: 6 hard cuts (0.583, 4.067, 4.550, 12.000, 12.483, 15.500 s), orbiting/ tracking cameras, close-ups in
  12.5–15.5 s. No shake.
- Studio: completely static, slightly high 3/4 view. No shake, no zoom on impact — a game version should add shake
  on beats 3, 7 and 10.

## How it ends

Loop seam at +3.0 s; the edit ends with a ~1.05 s linear fade to black (23.15 → 24.22 s).

## Why it is useful

- Clear contact frames (956, 1022, 1056) and a strong rhythm to sync VFX to; the 0.3 s crouch before the tackle is
  a perfect charge window.
- Shows the move from many angles in Blender before the in-game camera — good model for previewing animation.

## Weak or risky

- Not a VFX reference; anyone expecting particles will find none.
- Wall contact (beat 3) is hidden behind the wall from the Studio camera, so its exact frame is uncertain (±3 frames).
- Studio part plays the anim with no hit-stop or shake, so it reads weaker than the Blender close-ups.

## Reusable rules (for VFX on a grab/slam move)

- Put the biggest effect on the ground-slam frame, not the grab: here contact 1056 after a 130 ms drop.
- Wind-up holds of 130–300 ms before each contact; the effect should be quiet during them (or small converging
  motes in the 0.3 s crouch).
- Contacts happen in 2 frames (33 ms): flash 1–2 frames on the frame AFTER contact, hit-stop 2–3 frames.
- After the slam give a 0.5–0.8 s hold for the dust/decal to read while the attacker poses.
- Hide camera cuts or teleports inside contact frames (the Blender edit cuts on the action).

## Library card

- description: "Animation reference, no VFX: R6 grab → wall throw → tackle → lift → ground slam → star pose, shown
  in Blender on a debug rig, then looping every 3.0 s in Studio (contacts at frames 956, 1022, 1056)."
- tags: reference, animation, r6, combat, grab, throw, slam, wall, choreography, no-vfx
