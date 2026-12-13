# Sounds study: SFX 804 and Music 7 (2026-12-05)

For the `vault-sounds` skill. Source data:
- `library/sounds/SFX 804/sounds.json` and `library/sounds/Music 7/sounds.json`: per file seconds, meanDb, peakDb.
  meanDb is the average (RMS) level of the whole file and peakDb the loudest sample, both from ffmpeg.
- The files themselves: `library/imports/sounds/<slug>/files/`.
- Per-pack notes: `docs/imports/notes/wave4-models-sounds.json`.

Neither pack has a licence file. MCP cannot hear: the owner still judges the final volumes by ear.

## 1. What is in the packs

**SFX 804:** 804 Ogg Vorbis files, 100.7 MB, 88 min. 576 are stereo and 223 mono, mostly 44.1/48 kHz; 18 files are
96 kHz. Every file name ends with the Roblox asset id it was taken from.

| Folder | Files | Median length | Middle 80% of lengths | Median meanDb | Middle 80% meanDb | Median peakDb | Loops in name | Peak above -0.5 dB | Mean below -40 dB |
|---|---|---|---|---|---|---|---|---|---|
| Combat_Impacts | 200 | 1.49 s | 0.53-4.27 s | -19.9 | -28.2 to -11.7 | -1.6 | 0 | 81 | 1 |
| UI_Notifications | 145 | 0.85 s | 0.20-3.48 s | -24.1 | -35.3 to -14.3 | -4.8 | 1 | 32 | 11 |
| Weapons_Guns | 142 | 0.96 s | 0.31-3.37 s | -19.0 | -26.9 to -12.4 | 0.0 | 0 | 101 | 1 |
| Movement_Vehicles | 136 | 0.77 s | 0.32-5.12 s | -23.7 | -41.7 to -12.7 | -5.3 | 2 | 39 | 18 |
| SciFi_Magic_Abilities | 88 | 2.54 s | 1.01-6.46 s | -18.8 | -27.1 to -11.1 | -2.5 | 5 | 31 | 1 |
| Ambience_Background | 51 | 21.94 s | 1.75-128.1 s | -25.8 | -43.5 to -15.9 | -8.4 | 25 | 3 | 7 |
| Music_Stingers | 27 | 8.80 s | 0.69-44.3 s | -17.5 | -31.3 to -12.0 | -0.3 | 0 | 14 | 0 |
| Creatures_Voices | 15 | 5.67 s | 2.25-9.21 s | -17.7 | -23.7 to -11.0 | -1.5 | 0 | 5 | 0 |
| **All** | **804** | **1.31 s** | | **-20.8** | | **-2.4** | **33** | **306** | **39** |

The folders are the collector's own groups and are sometimes wrong. A Balloon Boy laugh sits in Weapons_Guns, and a cat
meow, a stun-stick hit and a 121 s menu theme sit in UI_Notifications. Search by keyword, not by folder.

**Music 7:** 7 MP3 tracks, 44.1 kHz, about 250 kbps, re-encoded with ffmpeg in 2023 and carrying no title or artist
tags.

| Track | Length | meanDb | peakDb |
|---|---|---|---|
| Music1 | 269.5 s | -21.4 | -5.5 |
| Music2 | 281.5 s | -20.1 | -4.4 |
| Music3 | 287.0 s | -22.1 | -6.4 |
| Music4 | 258.8 s | -20.5 | -4.4 |
| Music5 | 243.0 s | -19.7 | -4.2 |
| Music6 | 200.7 s | -21.6 | -2.4 |
| Music7 | 237.3 s | -21.2 | -4.2 |
| **Median** | **258.8 s** | **-21.2** | **-4.4** |

Moods are unknown until someone listens: the names say nothing.

## 2. Categories by game moment

Counts come from keywords in the file names, across all folders. Groups overlap: a "kill" file can also be a "hit".

| Category | Files | Median length | Median meanDb | Median peakDb |
|---|---|---|---|---|
| UI click / hover / toggle | 33 | 0.49 s | -29.3 | -7.1 |
| UI menu open / close / popup | 15 | 1.05 s | -25.0 | -8.4 |
| Coin / money / pickup | 11 | 0.98 s | -21.2 | -4.2 |
| Win / victory / task complete | 21 | 3.01 s | -23.0 | -3.7 |
| Error / alert / alarm | 17 | 1.24 s | -17.2 | -3.0 |
| Countdown voices and ticks | 18 | 2.17 s | -24.7 | -7.7 |
| Whoosh / swing / throw | 24 | 1.24 s | -17.1 | 0.0 |
| Melee hit / punch | 81 | 1.22 s | -16.6 | 0.0 |
| Bullet impacts (surface, flesh) | 46 | 0.54 s | -13.9 | 0.0 |
| Gun fire | 42 | 1.38 s | -19.7 | 0.0 |
| Reload / mag / equip | 44 | 0.56 s | -22.4 | -0.4 |
| Explosion / blast | 28 | 2.58 s | -18.8 | -1.3 |
| Death / kill | 64 | 1.55 s | -22.8 | -6.6 |
| Footsteps | 77 | 0.62 s | -25.4 | -6.3 |
| Jump / land / fall | 17 | 1.02 s | -21.1 | -6.1 |
| Vehicle / engine / tyres | 14 | 1.25 s | -25.4 | -5.3 |
| Magic / ability / teleport | 57 | 2.60 s | -18.4 | -2.2 |
| Laser / plasma / electric / shield | 30 | 2.13 s | -17.2 | -2.6 |
| Screams and voice lines | 47 | 3.54 s | -18.7 | -0.3 |
| Ambience loops | 51 | 21.94 s | -25.8 | -8.6 |
| Music loops and themes (SFX 804) | 12 | 79.7 s | -15.4 | -0.6 |
| Music 7 tracks | 7 | 258.8 s | -21.2 | -4.4 |

Patterns:
- UI sounds are the shortest and the quietest files, but they must still be heard.
- Hits, impacts and gunshots are short and hot: they peak at 0 dB.
- Ambience is long and quiet.

## 3. Naming patterns

- Every file is `<title>_<RobloxAssetId>.ogg`, with 804 unique ids. 355 ids have 10 digits or fewer (older uploads)
  and 449 have 11-15 digits (newer uploads).
- 73 titles end in `(SFX)`, for example "Punch Kit Beefy Hit 2 (SFX)" or "Balloon Pop 1 (SFX)". These come from Roblox's
  licensed sound library. 5 are Roblox's own UI sounds ("RBLX UI Hover 02 (SFX)", "Roblox GUI - Hover 01").
- 53 files start with `Audio_`. Many are sets, such as `Audio_<surface>-impact-bullet1..4` for concrete, glass,
  metal-solid, sand, tile and wood.
- Numbered series are variant sets that are good for random picks:
  - Walk footstep 1-3
  - BBN_Grass_Step_1-5
  - KatDeath_1-6, Ori Death_1-9
  - Task Completed 1-3
  - ability_1-5
  - EnnardAbility_1-15
  - Thruster Blast 5-23 (SFX)
- 135 files come from the Roblox game Bite by Night, whose characters are from FNAF: prefixes BBN, SPRINGTRAP_,
  MIMIC_, Ennard, and "Bite by night survivor steps".
- About 33 files carry other games' names, for example CS:GO/Source, VALORANT, Half-Life 2, Portal 2,
  Undertale/Deltarune, Mario, PvZ, Fortnite, Minecraft Enderman, SSBU, Halo, SpongeBob and FNAF 2.
- 33 files have "loop" in the name. Check the loop point by ear anyway; one file is even called
  "Light-Rain-Loop (actually loops)".

## 4. Picks for common game moments

The Volume column uses the formula in section 5, so the picks sit together out of the box. The id is the Roblox asset
id at the end of the file name: try it in Studio first, and upload a copy only if it is private.

| Moment | Pick | Roblox id | Length | meanDb / peakDb | Volume | Backup |
|---|---|---|---|---|---|---|
| Button click | Button Click | 6042053626 | 0.08 s | -25.3 / -4.1 | 0.65 | ui-click 3848738002 (0.30 s, Vol 1.0) |
| Hover | inside_menu_hover | 91262828207828 | 0.24 s | -31.6 / -9.4 | 1.35 | Gui mouse hover sound 720166642 |
| Menu open / close | inside_menu_enter / inside_menu_exit | 90489565446075 / 126918729586607 | 1.28 / 1.32 s | -24.9 / -22.2 | 0.62 / 0.46 | Menu Open 6698736600 / Menu Close 6698737249 |
| Popup / notification | notification | 6044781309 | 0.51 s | -18.8 / -2.4 | 0.31 | inside_menu_window_pop_up 134434584830434 |
| Error / can't afford | error | 1388726556 | 0.21 s | -23.1 / -10.4 | 0.51 | Error2 2865228231 |
| Coin pickup | money_pickup | 3807887510 | 0.65 s | -20.2 / -3.5 | 0.51 | pickupCoin (2) 94186453192608 (Vol 0.26) |
| Purchase | inside_menu_purchase | 104198313490477 | 2.26 s | -21.2 / -1.5 | 0.41 | ui-confirm1 3785105076 |
| Level up / quest done | Task Completed 2 | 135190823318475 | 3.79 s | -13.9 / -0.2 | 0.35 | power up sfx 9065783664 (Vol 0.81) |
| Rebirth | Charge Up SFX, then Magic Circle Warp Sound | 113313795928049 + 96643104586269 | 9.91 + 1.93 s | -12.8 / -12.7 | 0.31 each | Audio_BIGWINS 17338158649 (11.3 s, Vol 0.49) |
| Round win | Audio_andthewinner (1) | 16593762615 | 2.44 s | -13.7 / 0.0 | 0.34 | victory.wav 12222253 |
| Countdown | Round Start Countdown | 2809363375 | 3.5 s | -13.4 / -7.7 | 0.17 | 10 Seconds Remaining 73306452911041 |
| Melee hit | Punch Kit Beefy Hit 2 (SFX) | 9117969687 | 0.62 s | -14.3 / 0.0 | 0.26 | hit_punch_l 8595980577 (Vol 0.41), Sword Hit 86812684303392 (Vol 0.73) |
| Swing / whoosh | Whoosh Heavy Punches 1 (SFX) | 9120728815 | 0.67 s | -21.8 / -3.3 | 0.62 | Punch Swing 5835032207 |
| Hit marker | Hit_Marker_01 | 3748776946 | 0.40 s | -20.3 / -3.4 | 0.37 | Headshot 137614946252008 |
| Death | Death Gasp Pained Gasps Short Inhales 1 (SFX) | 9114029789 | 1.4 s | -21.2 / -4.2 | 0.58 | 8bit death sound 4649069508 (cartoon, Vol 0.25) |
| Explosion | Explosion HD | 597291504 | 3.01 s | -9.5 / 0.0 | 0.21 | t_rpg7_explosion 5278371056 |
| Pistol / shotgun fire | Pistol Fire / Shotgun Fire | 6569844325 / 3299746622 | 1.38 / 1.75 s | -13.8 / -11.2 | 0.25 / 0.18 | MP5 Fire Sound 2400424487 |
| Reload | glock_clipout, clipin, slideback, slideforward | 1684288526, 1684288365, 1684288735, 1684289044 | 0.12-0.55 s | -17.4 to -26.0 | 0.37-1.0 | PISTOL-RELOAD 6960696693 |
| Footstep | Walk footstep 1-3 | 6563561285 + 2 | 0.31 s | -17.5 to -21.9 | 0.19-0.3 | Wood Footstep 8 7002935021, MetalWalk 5570648813 |
| Jump / land | Jump Swish 1 (SFX) / Land - Sound effect | 9114890978 / 74054153559436 | 0.91 / 1.02 s | -21.1 / -28.7 | 0.57 / 1.36 | Jump 0.45 s, jump (2) |
| Rain loop | Light-Rain-Loop (actually loops) | 7127218501 | 22.8 s | -27.9 / -9.0 | 0.31 | Audio_Rain 16665524404 (128 s) |
| Nature loop | Waterfall Background Water Roar 1 (SFX) | 9120549564 | 56 s | -21.3 / -4.8 | 0.15 | Sea Ambience 898059911 (60 s), When The Winds Blow Through The Trees 114633725951133 (185 s, Vol 0.09) |
| Background music | Music 7: Music5 (after a listen) | upload needed | 243 s | -19.7 / -4.2 | 0.15 | 8bit - Arcade - Good Quality 127183542940575 (44 s, Vol 0.12) |

Do not upload copies of the game-named files (BBN, CS:GO, Half-Life 2...), even when they fit best. If one is
needed, look for a generic sound with the same role in the table above.

## 5. Loudness targets for Roblox

Sound.Volume works as a linear gain. Volume 1 plays the file as it is, 0.5 is 6 dB quieter, and each doubling adds
6 dB. Set each Sound's Volume from its loudness so different files sit together:

```
Volume = 10 ^ ((target - meanDb) / 20)
cap:     Volume <= 10 ^ (-peakDb / 20)     (the peak must stay under 0 dB, so a file peaking at 0 dB never goes above 1)
clamp:   0.05 .. 3
```

| Role (SoundGroup) | Target dB | Typical Volume with these files |
|---|---|---|
| Big moments: level up, rebirth, explosion, win | -23 | 0.2-0.5 |
| Gameplay SFX: hits, guns, pickups, death | -26 | 0.2-0.7 (quiet files up to 1.4) |
| UI: clicks, menus, notifications | -29 | 0.3-1.3 |
| Footsteps (very frequent) | -32 | 0.2-0.3 |
| Music | -36 | 0.12-0.2 |
| Ambience loops | -38 | 0.1-0.3 |

How to apply it:
- **Groups.** Use SoundGroups `SFX`, `Music` (and optionally `UI` and `Ambience`) in SoundService, as the vault rule says.
  The settings toggles change the group Volume, never the per-sound Volume.
- **Ducking.** Tween the Music group down 6 dB (x0.5) over 0.25 s while a big moment plays, then back over 1 s.
- **Frequent sounds.** Footsteps, hits and coins need a minimum gap of 0.05-0.08 s and a random pitch of 0.95-1.05,
  so they do not machine-gun.
- **3D or 2D.** Parent gameplay sounds to a part, with RollOffMinDistance 5-10 and RollOffMaxDistance 60-150 studs.
  UI and music play in 2D (SoundService or PlayerGui).
- **Short files.** meanDb counts silence too, so a short hit with a long tail measures quieter than it sounds. Trim
  tails first (vault: trim at -45 dB under the peak), or use the backup pick if a short sound jumps out.
- **Uploads.** Process every file the vault way before an upload: trim, fade in 3 ms / fade out 40-250 ms, normalise to
  -1 dBFS, RMS at most -14 dB, mono. Then put short effects into one atlas with 0.3 s gaps (PlaybackRegion). After
  that processing the files are already level, so only the role target changes per sound.

## 6. Licence limits and uploads

- **No licence text** in SFX 804 or Music 7.
- **Upload only when a game needs the sound** (owner rule). Audio uploads need no confirmation (owner's decision,
  2026-12-01), but check each file first.
- **Upload limits (vault).** 100 audio uploads per 30 days without ID verification (2,000 with it); each file at most
  20 MB, 7 min and 48 kHz. All 811 files fit the size and length limits. The 18 files at 96 kHz must be resampled to
  48 kHz first.
- **SFX 804 is a collection taken from Roblox's library.** Use the original asset id in the file name first:
  - Public ids play in any game with no upload.
  - If an id does not play in Studio it is private; only then consider uploading a copy, and only of a generic sound.
- **`(SFX)` and RBLX UI files** are Roblox's licensed library sounds. Use them only through their original ids; the
  owner does not own them, so re-uploading them is not covered.
- **Game-named files.** Never upload the 135 Bite by Night files or the ~33 files named after other games. Their
  owners' copyright applies, and Roblox's audio check can reject them or put a strike on the account.
- **Music 7** has an unknown source: the files are re-encoded, with no tags and no licence. Listen, confirm the
  source, and upload at most the 1-2 tracks a game uses. Unknown music is the biggest copyright risk in a game.
- Never put the owner's name or ids into a sound's title or description when uploading.

## 7. Rules for picking sounds

1. **Typical lengths:**
   - UI click 0.03-0.3 s, hover 0.1-0.4 s, menu open/close 0.5-1.5 s
   - coin 0.6-1.4 s, hit 0.4-1.5 s, gunshot 0.6-1.8 s, explosion 2-3 s
   - level-up 2-4 s, big win 3-11 s
   - ambience loop 20-185 s, music loop 2-5 min

   A UI sound longer than 0.5 s feels laggy on a fast tap.
2. **Variants:** every frequent sound needs 3-5 variants (footsteps 3-5, bullet impacts 4 per surface, death 6-9) or
   random pitch 0.9-1.1.
3. **Set Volume from loudness, not by eye:** use the formula in section 5. These files range from -6.3 to -59.1 dB
   mean, and the middle 90% still spans about 29 dB (-39.6 to -10.8).
4. **Prefer ids over uploads:** pick by the Roblox id in the file name, upload copies last, and put many short effects in
   one atlas upload.
5. **Match the family:** UI sounds from one set (`inside_menu_*`: enter, exit, hover, purchase, pop-up) sound like one
   product; mixing 5 sources sounds cheap.
6. **No foreign names:** skip anything named after another game or another Roblox game, even when it fits.
