# Skill Kit Day 3 (Dragonwound) — layer tables

Classes: {"Animation":3,"Attachment":12,"Beam":2,"Folder":8,"IntValue":70,"Keyframe":31,"KeyframeSequence":1,"ModuleScript":1,"Part":4,"ParticleEmitter":30,"PointLight":2,"Pose":219,"Script":1,"Sound":2,"StringValue":4,"Trail":3}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (30)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dragonwound/ProjSlash/realwind |  | 7 | 0.45–0.79 | 2.89 | 0 | #b25468 | -2/8 | 34.22–41.06 d3.4 | Box VelPar | 4x4 OneShot 1fps | 0 | 90 | 0:0.56 1:0 |  | 13997926164 |
| Dragonwound/ProjSlash/traillocked |  | 7 | 0.35–0.45 | 4.29 | 0:1 0.3:0.5 1:1 | #b25468 | -1/8 | 13.44–26.88 d3.4 | Box VelPar | 4x4 Random 3fps | -0.5 | 90 | 0.75 | L | 15083750522 |
| Dragonwound/ProjSlash/styk |  | rate 75 | 0.48–0.54 | 0:4.52 1:5.02 | 0:0.02 0.08:0 0.76:0.01 1:1 | #b25468 | 0.15/6 | 11.15–22.31 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0.35 | -360–360 |  |  | 18227138407 |
| Dragonwound/ProjSlash/less |  |  | 0.48–0.54 | 0:4.52 1:5.02 | 0:0.02 0.08:0 0.76:0.01 1:1 | #b25468 | -0.3/9 | 11.15–22.31 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0.32 | -360–360 |  |  | 18227093452 |
| Dragonwound/ProjSlash/no | 0 | rate 120 | 0.27–0.3 | 0:3.77 1:4.18 | 0:1 0.08:0 0.83:0 1:1 | #b25468 | -1/4 | 22.91–45.82 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0.3 | -360–360 |  |  | 13254162832 |
| fx/Attachment/OUtwards |  |  | 0.48–0.68 | 0:1.12 1:1.86 | 0:1 0.09:0 1:1 | #ff4545 | 0/3 | 9.9–19.81 d2 | Box s-20/20  | 4x4 OneShot 1fps | -1 | -720–720 ω-40–40 |  |  | 13254253975 |
| fx/Attachment/SmokyThing |  |  | 0.48–0.54 | 0:1.59 1:1.76 | 0:1 0.08:0 0.65:0 0.79:1 1:1 | #531616 | 0/1 | 13.56–27.11 d2 | Box s-20/20  | 4x4 OneShot 1fps | -0.4 | -360–360 |  |  | 13254162832 |
| Dragonwound/fx/slightlyless |  |  | 0.27–0.3 | 0:1.98 1:2.2 | 0:1 0.08:0 0.83:0 1:1 | #b25468 | -0.3/4 | 12.04–24.07 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 13254162832 |
| Dragonwound/fx/SmokyThing |  |  | 0.48–0.54 | 0:2.37 1:2.64 | 0:0.02 0.08:0 0.76:0.01 1:1 | #b25468 | -0.3/9 | 5.86–11.72 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 18227093452 |
| Dragonwound/fx/reallystylized |  |  | 0.48–0.54 | 0:2.37 1:2.64 | 0:0.02 0.08:0 0.76:0.01 1:1 | #b25468 | 0.15/6 | 5.86–11.72 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 18227138407 |
| fx/light/SmallweirdDotted | 0 | 15 | 0.35–0.45 | 0:1.42 0.08:1.02 0.13:1.5 0.36:0.8 0.41:1.68 0.62:0.75 0.68:1.81 0.72:0.88 0.77:0.66 0.82:1.33 0.84:0.57 0.87:0.78 0.89:0.35 0.92:0.8 0.94:0.35 0.95:0.71 0.96:0.25 0.98:0.53 0.99:0.32 1:0 | 0:1 0.1:0 1:0 | #ff3131 | 1/35 | 28.84–48.07 d6.5 | Box s-35/35  |  | 1 | -90–90 |  |  | 6766245698 |
| fx/light/Dotted2 | 0 | 15 | 0.35–0.45 | 0:1.42 0.08:1.02 0.13:1.5 0.36:0.8 0.41:1.68 0.62:0.75 0.68:1.81 0.72:0.88 0.77:0.66 0.82:1.33 0.84:0.57 0.87:0.78 0.89:0.35 0.92:0.8 0.94:0.35 0.95:0.71 0.96:0.25 0.98:0.53 0.99:0.32 1:0 | 0:1 0.1:0 1:0 | #ff3131 | 1/4 | 28.84–48.07 d6.5 | Disc s-35/35  |  | 1 | -90–90 |  |  | 8238126392 |
| fx/light/Sparkflipx2 | 0 | 13 | 0.21–0.28 | 0:2.33 1:2.34 | 0 | #ff4545 | -1/12 | 33.05–66.1 d6.76 | Box s-25/25 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.6 |  | 13997926164 |
| fx/light/Sparkflipx2 | 0 | 13 | 0.11–0.15 | 0:2.33 1:2.34 | 0 | #ff4545 | -1/12 | 33.05–57.1 d6.76 | Box s-25/25 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 18226771810 |
| fx/light/Sparkflipx2 | 0 | 13 | 0–0.09 | 0:2.33 1:2.34 | 0:0 0.7:0 1:0 | #ff4545 | -1/12 | 61.01–70 d6.76 | Box s-25/25 VelPar | 2x2 OneShot 1fps | 1.65 | 0 |  |  | 18227190925 |
| slash/Right/ParticleEmitter | 0 | 15 | 0.18–0.31 | 0:13.22 1:0 | 0 | #b25468 | 0/15 | -45.7–45.7 d2 | Box VelPar |  | 2.5 | 90 | 4 |  | 18227621394 |
| slash/Right/LongSparks | 0 | 6 | 0.45–0.65 | 0:1.55 0.9:0 1:0 | 0 | #b25468 | 0/1 | 37.5–60.75 d5.65 | Box s-20/20 VelPar |  | 1.5 | 0 | 0:0 1:-2.23 |  | 10233836498 |
| slash/Right/LongSparks | 0 | 6 | 0.45–0.65 | 0:1.55 0.9:0 1:0 | 0 | #b25468 | 0/1 | 37.5–60.75 d5.65 | Box s-20/20 VelPar |  | 1.5 | 0 | 0:0 1:-2.23 |  | 10233836498 |
| slash/Right/OUtwards |  | 15 | 0.34–0.48 | 0:0.95 1:1.56 | 0:1 0.19:0 1:1 | #b26169 | -2/12 | -60–60 d3.69 | Box s-15/15  | 4x4 OneShot 1fps | 0.5 | -720–720 ω-40–40 |  |  | 13254253975 |
| slash/Right/SmokyThing |  | 15 | 0.52–0.58 | 0:2.23 1:2.47 | 0:1 0.08:0 0.83:0 1:1 | #b25468 | -1/4 | -60–60 d3.69 | Box s-15/15  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 13254162832 |
| slash/Right/SmokyThing |  | 15 | 0.92–1.03 | 0:2.67 1:2.97 | 0:0.02 0.08:0 0.76:0.01 1:1 | #b25468 | 0.2/6 | -60–60 d3.69 | Box s-15/15  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18227138407 |
| slash/Right/SmokyThing |  | 15 | 0.92–1.03 | 0:2.67 1:2.97 | 0:0.02 0.08:0 0.76:0.01 1:1 | #b25468 | -0.35/9 | -60–60 d3.69 | Box s-15/15  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18227093452 |
| slash/Right/SparkFlip |  | 13 | 0.66 | 0:0.12 1:0.12 | 0:0.71 0.8:0.67 1:1 | #b25468 | -3/25 | -47.97–47.97 d6.76 | Box s-15/15 VelPar | 4x4 OneShot 3.9fps | 0.65 | -90 | 0.7 |  | 14123241813 |
| slash/MainBlood/Dotted2 | 0 | 95 | 0.85–1.25 | 0:0.62 0.08:0.44 0.13:0.66 0.36:0.35 0.41:0.73 0.62:0.33 0.68:0.79 0.72:0.39 0.77:0.29 0.82:0.58 0.84:0.25 0.87:0.34 0.89:0.15 0.92:0.35 0.94:0.15 0.95:0.31 0.96:0.11 0.98:0.23 0.99:0.14 1:0 | 0:1 0.1:0 1:0 | #b25468 | -2/8 | 4.47–24.58 d2 | Disc s-360/360  |  | 1 | -90–90 |  |  | 8238126392 |
| slash/MainBlood/SmallweirdDotted | 0 | 15 | 0.85–1.25 | 0:1.59 0.08:1.14 0.13:1.69 0.36:0.9 0.41:1.89 0.62:0.85 0.68:2.04 0.72:0.99 0.77:0.75 0.82:1.49 0.84:0.64 0.87:0.87 0.89:0.4 0.92:0.9 0.94:0.4 0.95:0.79 0.96:0.28 0.98:0.6 0.99:0.36 1:0 | 0:1 0.1:0 1:0 | #b25468 | 1/5 | 32.45–54.08 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| slash/MainBlood/Sparkflipx2 | 0 | 13 | 0.4–0.52 | 0:3.77 1:3.78 | 0 | #b25468 | -2/12 | 35.18–70.36 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 13997926164 |
| slash/MainBlood/Sparkflipx2 | 0 | 13 | 0.17–0.22 | 0:3.77 1:3.78 | 0:0 0.7:0 1:1 | #b25468 | -2/12 | 64.94–129.89 d6.76 | Box s-360/360 VelPar | 2x2 OneShot 1fps | 1.65 | 0 |  |  | 18227190925 |
| slash/MainBlood/Sparkflipx2 | 0 | 13 | 0.2–0.28 | 0:3.77 1:3.78 | 0 | #b25468 | -2/12 | 35.18–70.36 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 18226771810 |
| slash/MainBlood/SparkFlip |  | 23 | 0.45–0.75 | 0:0.22 1:0.23 | 0:0.71 0.8:0.67 1:1 | #b25468 | -1/55 | 37.84–89.55 d6.76 | Box s120/15 VelPar | 4x4 OneShot 3.9fps | 0.65 | -90 | 0.7 |  | 18227138407 |
| slash/MainBlood/SmokyThing |  | 15 | 0.6–0.85 | 0:3.71 1:4.12 | 0:1 0.08:0 0.83:0 1:1 | #b25468 | -0.5/6 | 20–50 d6.38 | Box s-360/360  | 8x8 OneShot 1fps | 0 | -360–360 |  |  | 11783806829 |


## Beams (2)

| path | delay dur | width | curve | seg | transp | colour | LE/Br | texture len/mode/speed | face Z | texture |
|---|---|---|---|---|---|---|---|---|---|---|
| ProjSlash/anothera1/main |   | 7→7 | -10/10 | 300 | 0 | #b23f6b | 0/12 | 0.95 m0 v0 | F 0 | 14438046728 |
| ProjSlash/anothera1/mainoverlay3 |   | 3.5→3.5 | -10/10 | 300 | 0:0.98 0.12:1 0.24:0.12 0.77:0.13 0.87:1 1:1 | #b25468 | 0/8 | 2 m0 v7 | F 0.01 | 14438356564 |

## Trails (3)

| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |
|---|---|---|---|---|---|---|---|---|
| fx/trailsmnall/Trail | 0.32 | 0:0.77 1:0 | 0 | #b24256 | 0/20 | 0/0 |  m0 1 |  |
| fx/trail2/new2 | 0.25 | 1 | 0:0 1:1 | #b23f54 | 0/7 | 0/0 |  m0 0.8 | 18227878318 |
| fx/trail2/new2 | 0.25 | 1 | 0:0 1:1 | #b23e57 | 0/7 | 0/0 |  m0 0.8 | 18227822694 |

## Lights (2)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| fx/light/PointLight | PointLight | #ff6363 | 5 | 11 | off |
| Dragonwound/slash/PointLight | PointLight | #ff6363 | 24 | 21 | on |

## Other (5)

| path | class | info |
|---|---|---|
| Assets/Dragonwound/startup | Sound | id 18240896890 vol 6 speed 1 |
| Assets/Dragonwound/Dragonwound | Animation | id 18228035596 |
| Assets/Dragonwound/Dragonwoundv2 | Animation | id 18241056250 |
| Assets/Dragonwound/Dragonwoundv3 | Animation | id 18252481405 |
| Assets/Dragonwound/slashsfx | Sound | id 18240897039 vol 6 speed 1 |

