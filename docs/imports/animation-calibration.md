# Animation calibration from the imported packs

Measured 2026-12-10 from 974 clips in 12 packs (scripts/imports/calibrate-packs.mjs). R6 clips were converted to R15 first; AnimSaves copies and R6/R15 twins count once. Angles: the typical (median) biggest |pitch| / |yaw| / |roll| a joint reaches in one clip of that type, degrees, romaker-animator axes, folded into ±180 (90th percentile: jointsP90 in the .json). Body bounce: median biggest LowerTorso pos.y, studs. Some paid packs put an "RA_WATERMARK" KeyframeMarker in every clip (left out of the marker counts).

| type | clips | length s (p10 / median / p90) | keys/s | loops | body bounce | LowerTorso | UpperTorso | Head | R upper arm | R elbow | R upper leg | R knee | markers |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| idle | 48 | 1.3 / 3.6 / 6.4 | 25.5 | 89.6% | 0.29 | 12.4 / 14.7 / 3.4 | 0 / 0 / 0 | 17.9 / 15.1 / 3.4 | 64.7 / 51.3 / 68.5 | 0 / 0 / 0 | 29 / 28.6 / 16.8 | 0 / 0 / 0 |  |
| walk | 19 | 0.5 / 1 / 2.3 | 26 | 100% | 1.11 | 4.9 / 18 / 2.9 | 7.8 / 2.8 / 6.8 | 10 / 22.5 / 4.5 | 50.2 / 45.3 / 11.9 | 65.7 / 0.1 / 0.4 | 139 / 102.2 / 136.1 | 133.8 / 0 / 0 | Step 2 |
| sprint | 39 | 0.5 / 0.6 / 0.9 | 27.1 | 100% | 0.36 | 12.9 / 7.9 / 7 | 15.9 / 14.1 / 8.8 | 22.8 / 24.4 / 6 | 23.1 / 40.8 / 28.2 | 60.1 / 0.1 / 0.3 | 80.3 / 60.9 / 34.1 | 119 / 0 / 0 | Step 2 |
| jump | 26 | 0.3 / 1 / 3.1 | 28.6 | 26.9% | 0.63 | 19.2 / 13.6 / 5.6 | 16.5 / 6.3 / 5.9 | 25.5 / 22.4 / 11.7 | 42.5 / 27.7 / 34.1 | 88 / 1.1 / 1 | 66.1 / 45.5 / 35.9 | 98.3 / 0 / 0 | Jump 2, Down 1, Hit 1, InAir 1, Slam 1, Swing 1 |
| land | 1 | 0.8 / 0.8 / 0.8 | 61.2 | 0% | 0 | - | - | 19.8 / 34.1 / 8 | - | - | - | - |  |
| fly | 5 | 0.1 / 0.1 / 6 | 10 | 100% | 0 | 11 / 2.7 / 1.3 | 9.6 / 5.3 / 0.3 | 10.1 / 0.3 / 0.5 | 11.9 / 9.6 / 11.1 | 39.1 / 8.4 / 8 | 14.5 / 5.2 / 2.4 | 25.2 / 3.4 / 2.8 |  |
| attack | 190 | 0.5 / 1 / 2.7 | 60.7 | 9.5% | 0 | 24.2 / 82.1 / 16.5 | 28.1 / 42.6 / 14.3 | 29.5 / 69.3 / 17.1 | 61.7 / 113.6 / 127.8 | 67.3 / 0 / 0 | 69.9 / 71.7 / 55 | 104.7 / 0 / 0 | Hit 22, hit 13, next 13, Swing 9, HitBase 5, Action 5 |
| punch | 15 | 0.1 / 1.3 / 3 | 35.3 | 26.7% | 0 | 18 / 94.6 / 29.3 | 46.3 / 28.1 / 25.8 | 21.1 / 41.2 / 16 | 13.1 / 29.9 / 63.8 | 122.9 / 109.6 / 128.6 | 100.3 / 75.3 / 103 | 102.8 / 28.8 / 38.4 | Swing 3, Start 1, Slash1 1, PreHit 1, FinalHit 1 |
| kick | 8 | 1.1 / 5.8 / 6 | 30.1 | 62.5% | 0.6 | 32.2 / 51.8 / 51.6 | 24.6 / 28.2 / 6.5 | 40.5 / 35.6 / 9.1 | 77.9 / 100.1 / 95.3 | 66.2 / 0 / 0 | 65.1 / 44.6 / 42.4 | 118 / 21.6 / 25.2 | Swing 3 |
| special | 3 | 1 / 1.3 / 5 | 7.7 | 0% | 0 | 162.7 / 86.2 / 79.8 | 152.1 / 34 / 15.7 | 32.6 / 16.3 / 1.7 | 15.1 / 99.2 / 90.2 | 66.2 / 160.7 / 128.7 | 165.4 / 172.4 / 177.1 | 116.1 / 21.6 / 25.2 | Swing 1 |
| cast | 54 | 0.5 / 2 / 4 | 60.4 | 9.3% | 0.4 | 21.6 / 46.4 / 9.2 | 32.9 / 25.7 / 9.1 | 30.6 / 45.7 / 13.7 | 53.1 / 80.3 / 101.8 | 83.1 / 0 / 0 | 64.2 / 47.8 / 31.2 | 88.5 / 0 / 0 | Blast 7, Ready 7, Charge 6, Swing 4, Zvanish 3, Hit 1 |
| block | 55 | 0.3 / 0.5 / 2 | 60.6 | 21.8% | 0 | 33.3 / 29.8 / 6.7 | 36.9 / 22.9 / 10.5 | 17.9 / 46 / 4.4 | 38.1 / 70.5 / 90.3 | 103.5 / 4.5 / 7.4 | 53 / 25.4 / 19.3 | 106.7 / 0 / 0 | BarrageHit 2, FinalHit 1, Hit 1 |
| dodge | 28 | 0.4 / 0.5 / 1.1 | 61 | 7.1% | 0 | 47.9 / 34.1 / 19 | 0.8 / 33.3 / 6.4 | 32.8 / 38.1 / 11.9 | 53.7 / 105.1 / 114.2 | 72.2 / 0 / 0 | 77.4 / 44.8 / 45.2 | 92.3 / 0 / 0 |  |
| grab | 40 | 0.9 / 2.2 / 3.9 | 60.3 | 7.5% | 0 | 49.1 / 11.9 / 0.2 | 28 / 18.1 / 5.7 | 50 / 36.9 / 24.4 | 52 / 55.3 / 72.3 | 66.2 / 0 / 50.8 | 55.2 / 13.3 / 21.6 | 95.3 / 0 / 0 | Hit 5, Grabbed 3, Throw 3, Grab 3, Swing 3, InArm 2 |
| hit | 31 | 0.3 / 0.5 / 2.2 | 60.6 | 6.5% | 0 | 12.7 / 17.9 / 6.7 | 11.9 / 10.9 / 6.9 | 28.1 / 14.8 / 5.2 | 38.1 / 45.6 / 54.5 | 78.5 / 0 / 0 | 41.9 / 28.5 / 20.3 | 62.6 / 0 / 0 | FallPause 1, Check 1, Kick 1 |
| death | 3 | 1 / 1.2 / 3 | 35.2 | 0% | 0 | - | - | 24.8 / 43.1 / 13.9 | - | - | - | - | FallGround 1, VanishingStart 1, VanishingEnd 1 |
| equip | 27 | 0.7 / 1.3 / 2 | 60.5 | 77.8% | 0.2 | 6.3 / 40.9 / 4 | 9.9 / 18.3 / 5.6 | 11.1 / 46.1 / 3.4 | 25.5 / 26.2 / 35 | 56.6 / 0 / 0 | 25.7 / 5.5 / 23 | 43.1 / 0 / 0 |  |
| interact | 11 | 0.8 / 1 / 5 | 20.2 | 9.1% | 0 | 0 / 0 / 0 | 41.2 / 12.3 / 34.4 | 24.7 / 9.7 / 4.7 | 22.1 / 28.4 / 37 | 64.4 / 43.8 / 61.5 | 41.5 / 119.8 / 95.1 | 106 / 12.9 / 10.8 | Sit 1 |
| emote | 41 | 0.8 / 4 / 10.4 | 30.1 | 58.5% | 0 | 6.8 / 2.6 / 2.3 | 12.4 / 0 / 1.7 | 21.1 / 23.2 / 10.9 | 35 / 35.5 / 76.2 | 5.7 / 0 / 0 | 45.2 / 38.4 / 17.1 | 47.1 / 0 / 0 |  |
| dance | 190 | 0.8 / 4.8 / 9.4 | 30 | 96.3% | 0.44 | 10.8 / 13.8 / 6.9 | 16.2 / 13.7 / 4.7 | 23.8 / 28.4 / 9.9 | 77.7 / 116.4 / 120.2 | 94.2 / 0 / 0 | 71.5 / 50.9 / 42.1 | 107.7 / 7.4 / 11.2 |  |
| other | 140 | 0.4 / 1.2 / 2.5 | 60.7 | 5.7% | 0.24 | 20.8 / 64 / 10.5 | 16.5 / 34.8 / 12 | 33.3 / 58.5 / 16.6 | 64.2 / 114.1 / 127 | 72.6 / 0 / 0 | 69.5 / 70.6 / 49.8 | 89.5 / 0 / 0 | Shot 20, Hit 11, AirShot 9, Start 7, Beep 5, Shot2 4 |

## Strongest clips per type (biggest motion with dense keys)
- **idle**: Emote Pack 32/Breakdance R15 Idle · Emote Pack 32/Zombie Dance R15 Idle · Emote Pack 32/The Star Emote R15 Idle · Anime Energy Combat R15/Challenger Stance · Emote Pack 32/Boogie Down R15 Idle
- **walk**: Weapon Locomotion R15/Rifle CrouchBackward · 200 Dances/Marsh Walk · Weapon Locomotion R15/Rifle CrouchForward · Weapon Locomotion R15/Pistol CrouchBackward · Weapon Locomotion R15/Rifle CrouchLeft
- **sprint**: Boss Fight R15/Battlestaff - Battle Run · Boss Fight R15/Greatblade - Battle Run · Boss Fight R15/War Scythe - Battle Run · Weapon Locomotion R15/Pistol RunRight · Weapon Locomotion R15/Pistol RunLeft
- **jump**: Magic Casting R15/Prowler Leap · Magic Casting R15/Falling Shale · Soul Sword R6/Blitz Rush Air User · Magic Casting R15/Falling Comet Fist · Boss Fight R15/War Spear - Standard Fall
- **land**: Monster Slayer R6/Diving Claw - Landing
- **fly**: Anime Energy Combat R15/Reverse Flight · Anime Energy Combat R15/Vertical Flight Rise · Anime Energy Combat R15/High-Speed Flight · Anime Energy Combat R15/Hover Idle · Anime Energy Combat R15/Relaxed Flight Idle
- **attack**: Hammer and Greatsword R15/Giant Hammer - Combo Strike 4 · Magic Casting R15/Relentless Rush · Hammer and Greatsword R15/Greatsword - Combo Strike 4 · Magic Casting R15/Spiral Thrust · Magic Casting R15/Rolling Impact
- **punch**: Anime Energy Combat R15/Ascending Hook · Monster Slayer R6/Weighty Cross Slash · Soul Sword R6/BarrageCuts · Anime Energy Combat R15/Driving Power Punch · Soul Sword R6/BalaBarrage
- **kick**: Anime Energy Combat R15/Rush Kick · 200 Dances/[UPDATED!] Kazotsky Kick · Anime Energy Combat R15/Turning Roundhouse · 200 Dances/[NEW!]Heel Toe Toprock · Anime Energy Combat R15/Rising Heel Kick
- **special**: Anime Energy Combat R15/Overhead Ground Slam · Ultimate RPG R6/Drill - Special Strike · Ultimate RPG R6/Bow - Special Shot
- **cast**: Magic Casting R15/Forked Bolt · Magic Casting R15/Ground Ripple · Magic Casting R15/Whiteout Cast · Magic Casting R15/Polar Light Beam · Boss Fight R15/Forward Burst
- **block**: Anime Energy Combat R15/Wide Open Guard · Boss Fight R15/Arming Sword - Guard Break · Monster Slayer R6/Turning Guard Slash · Anime Energy Combat R15/Quick Parry 1 · Anime Energy Combat R15/Quick Parry 4
- **dodge**: Magic Casting R15/Cinder Dash · 200 Dances/switch step · Anime Energy Combat R15/Burst Dash · Ultimate RPG R6/Evasion - Backward Dash · Monster Slayer R6/Retreat Dash - Alternate
- **grab**: Monster Slayer R6/Sliding Blade - Target Release · Monster Slayer R6/Plunging Strike - Target Reaction · Monster Slayer R6/Braced Thrust - Attacker · Monster Slayer R6/Hunter Sequence Three - Attacker · Monster Slayer R6/Sliding Blade - Target Catch
- **hit**: Monster Slayer R6/Upward Launch Reaction · Monster Slayer R6/Sliding Blade - Hit Recovery · Monster Slayer R6/Diagonal Launch Reaction · Monster Slayer R6/Heavy Recoil Reaction · Monster Slayer R6/Sliding Blade - Miss Recovery
- **death**: Soul Sword R6/DeathStrideStomp · Soul Sword R6/DeathStrideThrow · Ultimate RPG R6/Goblin Boss - Defeat
- **equip**: Boss Fight R15/Saber - First Draw · Boss Fight R15/War Spear - Ready Stance · Boss Fight R15/Spellwand - Ready Stance · Boss Fight R15/Saber - Ready Stance · Boss Fight R15/Twin Blades - Ready Stance
- **interact**: Ultimate RPG R6/Repair - Work on Generator · Ultimate RPG R6/Fishing - Lift the Catch · Ultimate RPG R6/Fruit - Use Item · Boss Fight R15/Angler Reel In · Ultimate RPG R6/Fishing - Reel In
- **emote**: Magic Casting R15/Candy Spiral Wave · R6 Emote Pack/Jumpstyle · Boss Fight R15/War Spear - First Point · R6 Emote Pack/Bro · 200 Dances/HustleEmote
- **dance**: 200 Dances/Its Time To Code · 200 Dances/Macarena Dance · 200 Dances/Macarena · 200 Dances/Free Flow 2 · 200 Dances/free flow
- **other**: Magic Casting R15/Maul Tempest · Magic Casting R15/Spore Spring · Magic Casting R15/Magma Upheaval · Magic Casting R15/Tremor Roots · Magic Casting R15/Winter Offering
