# Skill Kit Day 4 (Light Thrust) — layer tables

Classes: {"Animation":1,"Attachment":37,"Beam":8,"Decal":1,"Folder":4,"IntValue":111,"Keyframe":104,"KeyframeSequence":1,"ModuleScript":1,"Part":4,"ParticleEmitter":55,"PointLight":2,"Pose":1611,"Script":1,"Sound":4,"SpecialMesh":1,"Trail":11,"Weld":1}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (55)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SpinPart/LParticle/waa |  | 4 | 0.27–0.48 | 0:1.05 1:1.05 | 0 | #b879ff | 0.3/3 | 0.01 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| SpinPart/LParticle/waa |  | 15 | 0.27–0.48 | 0:1.05 1:1.05 | 0 | #b879ff | 0.5/25 | 0.01 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.3 |  | 13771592635 |
| SpinPart/LParticle/moving lightning | 0 | 7 | 0.2–0.35 | 1.94 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #b879ff | 0/12 | 0 d7 | Box s-360/360  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| SpinPart/LParticle/ToonLightning | 0 | 7 | 0.2–0.35 | 1.7 | 0 | #b879ff | 0.3/6 | 0 d7 | Box s-360/360  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| SpinPart/locked/Ring | 0 | 3 | 0.37–0.44 | 0:0.8 1:3.7 | 0:1 0.24:0.01 1:1 | #c466ff | 0.45/5 | 8.25–32.98 | Box s-12/12 VelPerp | 4x4 OneShot 1fps | 0 | -360–360 ω-700 |  | L | 13830994797 |
| SpinPart/locked/realvortex | 0 | 12 | 0.21–0.46 | 0:0.98 1:4.5 | 0:0.19 1:1 | #c466ff | 0.2/4 | 5.4–25.26 d2 | Box s-15/15 VelPerp |  | 0.2 | -360–360 ω-1000 |  | L | 18568837159 |
| SpinPart/locked/Ring2 |  | 3 | 0.32–0.42 | 0:0.8 1:3.7 | 0:1 0.24:0.01 1:1 | #c466ff | 0.5/5 | 8.25–32.98 | Box s-12/12 VelPerp |  | 0 | -360–360 ω-700 |  | L | 15728350413 |
| SpinPart/locked/StatRing | 0 | 12 | 0.21–0.46 | 0:0.8 1:3.7 | 0:1 0.24:0.01 1:1 | #c466ff | 0/12 | 8.25–32.98 d2 | Box s-12/12 VelPerp | 4x4 OneShot 1fps | 0.35 | -360–360 ω-700 |  | L | 15375461303 |
| SpinPart/RParticle/waa |  | 4 | 0.27–0.48 | 0:1.05 1:1.05 | 0 | #b879ff | 0.3/3 | 0.01 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| SpinPart/RParticle/waa |  | 15 | 0.27–0.48 | 0:1.05 1:1.05 | 0 | #b879ff | 0.3/10 | 0.01 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.3 |  | 13771592635 |
| SpinPart/RParticle/moving lightning | 0 | 7 | 0.2–0.35 | 1.94 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #b879ff | 0/12 | 0 d7 | Box s-360/360  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| SpinPart/RParticle/ToonLightning | 0 | 7 | 0.2–0.35 | 1.7 | 0 | #b879ff | 0.3/6 | 0 d7 | Box s-360/360  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| SpinPart/unlocked/Ring | 0 | 3 | 0.37–0.44 | 0:0.8 1:3.7 | 0:1 0.24:0.01 1:1 | #c466ff | 0.45/5 | 8.25–32.98 | Box s-12/12 VelPerp | 4x4 OneShot 1fps | 0 | -360–360 ω-700 |  |  | 13830994797 |
| SpinPart/unlocked/Ring2 |  | 3 | 0.32–0.42 | 0:0.8 1:3.7 | 0:1 0.24:0.01 1:1 | #c466ff | 0.5/5 | 8.25–32.98 | Box s-12/12 VelPerp |  | 0 | -360–360 ω-700 |  |  | 15728350413 |
| SpinPart/unlocked/StatRing | 0 | 12 | 0.21–0.46 | 0:0.8 1:3.7 | 0:1 0.24:0.01 1:1 | #c466ff | 0/12 | 8.25–32.98 d2 | Box s-12/12 VelPerp | 4x4 OneShot 1fps | 0.35 | -360–360 ω-700 |  |  | 15375461303 |
| SpinPart/unlocked/realvortex | 0 | 12 | 0.21–0.46 | 0:0.98 1:4.5 | 0:0.19 1:1 | #c466ff | 0.2/4 | 5.4–25.26 d2 | Box s-15/15 VelPerp |  | 0.2 | -360–360 ω-1000 |  | L | 18568837159 |
| WindBeamOld/reg/Sparkflipx2 | 0 | 13 | 0.43–0.52 | 0:4.44 1:4.45 | 0 | #c466ff | 0/4 | 48.11–96.21 d6.76 | Box s-32/32 VelPar | 4x4 OneShot 1fps | 0 | 90 | 0:0 1:1.96 |  | 13997926164 |
| WindBeamOld/winds/1windflipsanarigato^-^ | 0 | 8 | 0.36–0.47 | 0:2.91 1:2.91 | 0:0.78 1:1 | #d7bdff | 0/1 | 55.24–110.49 d6.76 | Box s-25/25 VelPar | 4x4 Loop 14.7fps | 1.3 | 90 | 0.3 |  | 18456244650 |
| WindBeamOld/winds/manimcorny | 0 | 8 | 0.36–0.47 | 0:2.91 1:2.91 | 0:0.78 1:1 | #d7bdff | 0/1 | 55.24–110.49 d6.76 | Box s-25/25 VelPar | 4x4 Loop 14.7fps | 1.3 | -90 | 0.3 |  | 18326080169 |
| LightThrust/fx/waa |  | 4 | 0.27–0.48 | 0:1.48 1:1.48 | 0 | #c767ff | 0.3/3 | 0.02 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| LightThrust/fx/waa |  | 15 | 0.27–0.48 | 0:1.48 1:1.48 | 0 | #c767ff | 0.3/10 | 0.02 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.3 |  | 13771592635 |
| LightThrust/fx/moving lightning | 0 | 7 | 0.2–0.35 | 1.39 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #c767ff | 0/12 | 0 d7 | Box s-360/360  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| LightThrust/fx/ToonLightning | 0 | 7 | 0.2–0.35 | 1.21 | 0 | #c767ff | 0.3/6 | 0 d7 | Box s-360/360  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| LightThrust/fx/doseofcontrast |  | rate 30 | 0.49–0.55 | 0:1.69 1:1.88 | 0:1 0.08:0 0.83:0 1:1 | #583b8c | -1/2 | 1.93–3.87 d2 | Box s-360/360  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 13254162832 |
| LightThrust/fx/reallystylized |  | rate 28 | 0.54–0.6 | 0:1.84 1:2.04 | 0:0.02 0.63:0.32 1:1 | #c466ff | 0.65/2 | 0.94–1.88 d2 | Box s-15/15 VelPar | 8x8 OneShot 1fps | 0 | 0 | -0.35 |  | 18455273735 |
| LightThrust/fx/reallystylized |  | rate 28 | 0.51–0.57 | 0:1.63 1:1.81 | 0:0.44 1:1 | #683db2 | 0.15/6 | 2.97–5.94 d2 | Box s-30/30  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 18227138407 |
| LightThrust/fx/doseofcontrast2 |  | rate 30 | 0.49–0.55 | 0:1.15 1:1.28 | 0:1 0.08:0 0.83:0 1:1 | #583b8c | -0.2/2 | 1.93–3.87 d2 | Box s-360/360  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 11841348746 |
| LightThrust/initial/indication |  | 0 | 0.27–0.39 | 5.2 | 0:1 0.5:0.43 1:1 | #371d48 | 0/1 | 1.74–13.94 d2 | Box VelPar | 4x4 Random 0fps | 2 | 90 | 0:1.35 1:3 |  | 15083750522 |
| LightThrust/initial/Lines | 0 | 0 | 0.6–0.75 | 5.2 | 0:1 0.5:0.18 1:1 | #48265f | 0/1 | 5–13 | Box VelPar |  | 0 | -90 | 0:-0.2 0.7:0.69 1:0.65 | L | 15311758625 |
| LightThrust/initial/waa |  | 0 | 0.2–0.35 | 0:3.28 1:3.28 | 0 | #c466ff | 0.3/10 | 16.04–23.1 d6.76 | Box s-15/15 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 13771592635 |
| LightThrust/initial/waa |  | 0 | 0.2–0.35 | 0:3.28 1:3.28 | 0 | #c466ff | 0.3/3 | 16.04–23.1 d6.76 | Box s-15/15 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| initial/Attachment/Ring3 |  | 0 | 0.37–0.48 | 0:2.92 1:12.67 | 0:1 0.1:0.93 1:0.92 | #ffffff | 0/3 | 0.01 d4 | Box s-6/6 VelPerp | 4x4 OneShot 1fps | -0.15 | -720–720 ω-10–10 |  |  | 13830994797 |
| initial/Attachment/Slash |  | 0 | 0.37–0.48 | 0:2.92 1:12.67 | 0:1 0.1:0.93 1:1 | #ffffff | 1/3 | 0.01 d4 | Box s-6/6 VelPerp |  | -0.15 | -720–720 ω200–300 |  |  | 15728405620 |
| initial/Attachment/Smoke1 |  | 0 | 0.45–0.65 | 0:3.69 1:3.59 | 0:0.8 1:1 | #bababa | 0/2 | 11.49–45.96 d3 | Box s0/180  | 4x4 OneShot 1fps | -0.15 | -360–360 ω-75–75 |  | L | 18600269507 |
| initial/Attachment/Circle | 0 | 0 | 0.25–0.37 | 0:2.28 1:9.91 | 0:1 0.1:0.88 1:1 | #ffffff | 0/3 | 0.01 d4 | Box s-6/6 VelPerp |  | -0.15 | -720–720 ω-10–10 |  |  | 13470580424 |
| LightThrust/initial/Rocks2 | 0 | 0 | 0.57–0.73 | 0:1.67 0.85:0 1:0 | 0 | #767676 | 0/1 | 11.66–17.48 d3 | Box s-15/15  | 4x4 Random 0fps | 1.2 | -360–360 ω-90–90 |  |  | 18569840034 |
| LightThrust/initial/Rocks3 | 0 | 0 | 0.57–0.73 | 0:0.73 0.85:0 1:0 | 0 | #5b5b5b | 0/3 | 11.66–17.48 d3 | Box s-15/15  | 2x2 Random 0fps | 1.2 | -360–360 ω-90–90 |  |  | 11353163220 |
| initial/floor/Ripple | 0 | 0 | 0.4–0.65 | 0:3.71 1:11.73 | 0:1 0.12:0.89 1:1 | #c466ff | 1/1 | 0.2 d7 | Box VelPerp | 4x4 OneShot 3.9fps | 0.3 | -360–360 |  | L | 13560395718 |
| initial/floor/shock2 |  | 0 | 0.3 | 0:0 1:11 | 0:1 0.18:0 0.9:1 1:1 | #c466ff | 0/5 | 0 d7 | Box VelPerp |  | 0.67 | 0–360 |  | L | 13051695094 |
| initial/floor/splash | 0 | 0 | 0.25–0.3 | 10.2 | 0 | #3f2153 | 0/1 | 0 d7 | Box VelPerp | 4x4 OneShot 1fps | 0.36 | -360–360 |  | L | 13643813642 |
| initial/floor/splash | 0 | 0 | 0.25–0.3 | 10.2 | 0 | #c466ff | 0/3 | 0 d7 | Box VelPerp | 4x4 OneShot 1fps | 0.36 | -360–360 |  | L | 13643813642 |
| initial/emit/Glare | 0 | 2 | 0.29–0.41 | 0:3.74 1:15.56 | 0:0.69 0.51:0.81 1:1 | #c466ff | 1/2 | 0 d5 | Box s-5/5  |  | 0.1 | 0 |  | L | 12189101933 |
| initial/emit/SmallweirdDotted | 0 | 15 | 0.41–0.54 | 0:1.8 0.08:1.29 0.13:1.91 0.36:1.01 0.41:2.13 0.62:0.95 0.68:2.3 0.72:1.12 0.77:0.84 0.82:1.68 0.84:0.72 0.87:0.99 0.89:0.45 0.92:1.01 0.94:0.45 0.95:0.9 0.96:0.31 0.98:0.67 0.99:0.4 1:0 | 0:1 0.1:0 1:0 | #c466ff | 1/25 | 36.59–60.98 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| initial/emit/Sparkflipx2 | 0 | 13 | 0.25–0.33 | 0:2.96 1:2.96 | 0 | #c466ff | 0/8 | 52.53–105.07 d6.76 | Box s-80/80 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 13997926164 |
| initial/emit/actualflare | 0 | 1 | 0.16 | 0:37.96 1:0 | 0 | #c466ff | 1/3 | 0.08 d5 | Box  | 4x4 OneShot 1fps | 2.2 | 0 ω240 |  |  | 18600375096 |
| initial/emit/extremelybright | 0 | 4 | 0.16–0.32 | 0:0.99 1:12.85 | 0:0 0.65:0.07 1:1 | #c466ff | 0/8 | 0.01 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254205521 |
| initial/emit/extremelydark | 0 | 4 | 0.16–0.32 | 0:1.35 1:17.54 | 0:0 0.65:0.07 1:1 | #582e74 | 0/2 | 0.01 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18281363731 |
| initial/emit/black |  | 4 | 0.06–0.38 | 0:0 0.1:7.18 0.2:10.62 0.3:13.18 0.4:15.27 0.5:17.06 0.6:18.62 0.7:20.01 0.8:21.24 0.9:22.34 1:23.29 | 0:0.19 0.14:0.04 0.23:0.55 0.37:0.84 0.49:0.91 1:1 | #582e74 | 0/1 | 0.12 | Box s3/3  |  | 1.3 | -360–360 |  |  | 17729696629 |
| initial/emit/rotblues | 0 | 35 | 0.57–0.89 | 0:0.56 1:0 | 0 | #c466ff | 0/6 | 3.18–41.95 d5 | Box s-360/360  |  | 0 | -360–360 ω-300–300 |  |  | 18252909156 |
| initial/emit/weirdershock | 0 | 5 | 0.29 | 0:0.77 1:9.95 | 0:0.46 0.67:0.48 1:1 | #c466ff | 0/8 | 0.01 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18281460865 |
| initial/emit/weirdshock | 0 | 4 | 0.32 | 0:0.51 1:6.62 | 0:0.46 0.67:0.48 1:1 | #582e74 | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254147973 |
| initial/emit/extremelybright | 0 | 4 | 0.15–0.2 | 0:1.39 1:18.12 | 0:0 0.65:0.07 1:1 | #c466ff | 0/8 | 0.01 d5 | Box s-8/8  | 2x2 OneShot 1fps | 1 | -360–360 |  |  | 18457400581 |
| LightThrust/initial/windemits | 0 | 20 | 0.15–0.22 | 0:6.2 1:0 | 0 | #2d173b | 0/1 | 40.78–160.21 d7.55 | Box VelPar |  | 0.85 | 90 | 0:1.95 1:0.35 |  | 9657526205 |
| LightThrust/initial/windemits | 0 | 20 | 0.15–0.22 | 5.52 | 0 | #c466ff | 0/7 | 36.51–143.42 d7.55 | Box VelPar | 4x4 OneShot 1fps | 0.85 | 90 | 0:0.65 1:0.35 |  | 18355792124 |
| LightThrust/initial/Lines | 0 | 0 | 0.35–0.4 | 5.2 | 0:1 0.5:0.76 1:1 | #c466ff | 1/8 | 9.53–27.81 | Box VelPar |  | 0 | -90 | 0:-0.2 0.7:0.69 1:0.65 | L | 8415143764 |


## Beams (8)

| path | delay dur | width | curve | seg | transp | colour | LE/Br | texture len/mode/speed | face Z | texture |
|---|---|---|---|---|---|---|---|---|---|---|
| main/three/darkpurplewind |   | 0→3 | 6/2 | 100 | 0:0.44 0.83:0.66 1:1 | #26183d | 0/1 | 0.2 m0 v1 | F 0 | 18568183566 |
| main/one/darkpurplewind |   | 0→3 | 6/2 | 100 | 0:0.44 0.83:0.66 1:1 | #26183d | 0/1 | 0.2 m0 v1 | F 0 | 18568183566 |
| main/two/darkpurplewind |   | 0→3 | 6/2 | 100 | 0:0.44 0.83:0.66 1:1 | #26183d | 0/1 | 0.2 m0 v1 | F 0 | 18568183566 |
| main/five/darkpurplewind |   | 0→3 | 6/2 | 100 | 0:0.44 0.83:0.66 1:1 | #26183d | 0/1 | 0.2 m0 v1 | F 0 | 18568183566 |
| main/four/darkpurplewind |   | 0→3 | 6/2 | 100 | 0:0.44 0.83:0.66 1:1 | #26183d | 0/1 | 0.2 m0 v1 | F 0 | 18568183566 |
| main/six/darkpurplewind |   | 0→3 | 6/2 | 100 | 0:0.44 0.83:0.66 1:1 | #26183d | 0/1 | 0.2 m0 v1 | F 0 | 18568183566 |
| initial/a0/thankszonito |   | 12.5→12.5 | 0/0 | 10 | 0:1 0.37:0.3 1:1 | #c466ff | 1/3 | 15 m2 v2 | F 0 | 16892453445 |
| initial/a0/pouringhoney |   | 12.5→12.5 | 0/0 | 10 | 0:1 0.37:0.3 0.74:1 1:1 | #c466ff | 1/3 | 20 m2 v3 | F 0 | 16892453445 |

## Trails (11)

| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |
|---|---|---|---|---|---|---|---|---|
| SpinPart/LSide/wispy | 0.3 | 0:0 0.15:1 1:0.36 | 0:0.37 0.67:0.61 1:0.99 | #b879ff | 0/8 | 0/0 | F m0 1.4 | 18568048335 |
| SpinPart/LSide/maincontrast | 0.38 | 0:0.62 1:0 | 0 | #26183d | 0/1 | 0/0 | F m0 1 | 18568378162 |
| SpinPart/LSide/maybenotwispy | 0.3 | 0:0 0.19:1 1:0.29 | 0:0.43 0.66:0.71 1:1 | #b879ff | 0/8 | 0/0 | F m0 1.4 | 18568183566 |
| SpinPart/LSide/wow this looks terrible unscripted | 0.32 | 0:1 0.5:1 1:0 | 0:0 0.2:0 0.2:1 0.2:0 0.4:0 0.4:1 0.6:1 0.6:0.01 1:0 | #b879ff | 0/2.76 | 0/0 | F m2 18 | 18604729281 |
| SpinPart/RMain/wispy | 0.3 | 0:0 0.19:1 1:0.36 | 0:0.37 0.67:0.61 1:0.99 | #b879ff | 0/8 | 0/0 | F m0 1.4 | 18568048335 |
| SpinPart/RMain/maincontrast | 0.38 | 0:0.83 0:0.62 1:0 | 0 | #26183d | 0/1 | 0/0 | F m0 1 | 18568378162 |
| SpinPart/RMain/maybenotwispy | 0.3 | 0:0 0.2:1 1:0.29 | 0:0.43 0.66:0.71 1:1 | #b879ff | 0/8 | 0/0 | F m0 1.4 | 18568183566 |
| SpinPart/RMain/wow this looks terrible unscripted | 0.32 | 0:1 0.4:1 1:0 | 0:0 0.2:0 0.2:1 0.2:0 0.4:0 0.4:1 0.6:1 0.6:0.01 1:0 | #b879ff | 0/2.76 | 0/0 | F m2 18 | 18604729281 |
| fx/trailsmnall/Trail | 0.32 | 0:0.77 1:0 | 0 | #c767ff | 0/4 | 0/0 |  m0 1 |  |
| fx/trail2/new2 | 0.25 | 1 | 0:0 1:1 | #c767ff | 0/2.85 | 0/0 |  m0 0.8 | 18227878318 |
| fx/trail2/new2 | 0.25 | 1 | 0:0 1:1 | #c767ff | 0/2.85 | 0/0 |  m0 0.8 | 18227822694 |

## Lights (2)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| LightThrust/SpinPart/PointLight | PointLight | #ba7eff | 9 | 12 | on |
| LightThrust/initial/PointLight | PointLight | #c466ff | 20 | 12 | on |

## Other (7)

| path | class | info |
|---|---|---|
| Assets/LightThrust/gravactualthrust | Sound | id 18595156420 vol 6 speed 1 |
| Assets/LightThrust/gravrealfixed | Sound | id 18595643607 vol 7.5 speed 1 |
| Assets/LightThrust/gravthrust | Sound | id 18595156135 vol 6 speed 1 |
| SpinPart/WindBeamOld/Decal | Decal | tex 14543379496 tr 0.35 face 1 uv  |
| SpinPart/WindBeamOld/Mesh | SpecialMesh | mesh 14543611213 tex  type 5 scale (0.13,0.13,0.22) |
| Assets/LightThrust/spin | Animation | id 18556777644 |
| Assets/LightThrust/floorland | Sound | id 18595643380 vol 8 speed 1 |

