# Skill Kit Day 2 (Flame Grant, Golden Vow) — layer tables

Classes: {"Animation":2,"Attachment":11,"Folder":5,"IntValue":26,"Keyframe":18,"KeyframeSequence":2,"ModuleScript":2,"Part":5,"ParticleEmitter":56,"PointLight":4,"Pose":191,"Script":1,"Sound":4,"Trail":2}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (56)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| granting/Attachment/contrast | 0 | 25 | 0.75–1.75 | 0:1.39 1:1.4 | 0:0.5 0.78:0.51 1:0.97 | #560b08 | 0/2 | 0.89–7.98 d3 | Box s-12/12  | 4x4 OneShot 1fps | 0.1 | -360–360 ω-30–30 |  |  | 13013256540 |
| granting/Attachment/Dottedpur | 0 | 15 | 0.57–1.14 | 0:0.37 0.08:0.27 0.13:0.4 0.36:0.21 0.41:0.44 0.62:0.2 0.68:0.48 0.72:0.23 0.77:0.17 0.82:0.35 0.84:0.15 0.87:0.2 0.89:0.09 0.92:0.21 0.94:0.09 0.95:0.19 0.96:0.06 0.98:0.14 0.99:0.08 1:0 | 0:1 0.1:0 1:0 | #ff5d4e | 0/3 | 5.84–9.35 d4.5 a(0,5.84,0) | Box s-70/70  |  | 1 | -360–360 ω-30–30 |  |  | 8238126392 |
| granting/Attachment/pinksmoke | 0 | 4 | 0.65–0.85 | 0:0.69 1:0.69 | 0:0.07 0.77:0.11 1:1 | #f78b59→#f78554→#f7552d | 0/7 | 1.75–6.3 d2 | Box s-20/20  | 4x4 OneShot 1fps | 0.4 | -360–360 ω-70–70 |  |  | 13013256540 |
| granting/Attachment/art | 0 | 4 | 0.65–0.85 | 0:0.87 1:0.88 | 0:0.2 1:1 | #f75737 | 0/12 | 3.51–6.3 d2 | Box s-30/30 VelPar | 4x4 OneShot 0fps | 0.3 | 60–110 |  |  | 18369727963 |
| granting/Attachment/gaga | 0 | 4 | 0.65–0.85 | 0:0.87 1:0.88 | 0 | #f75737 | 0/15 | 2.34–8.18 d3 | Box s-45/45 VelPar | 4x4 OneShot 0fps | 0.3 | -15–15 |  |  | 18369800560 |
| granting/Attachment/fireflame | 0 | 2 | 0.65 | 0:0.46 0.2:1.48 1:1.88 | 0:1 0.2:0 0.5:0 1:0 | #ff5a4b→#ff5234 | 0.2/5 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 2 | 0 |  |  | 18370147332 |
| grantanend/Attachment/pinksmoke | 0 | 14 | 0.65–0.85 | 0:1.44 1:1.45 | 0:0.07 0.77:0.11 1:1 | #f78b59→#f78554→#f7552d | 0/7 | 1.5–5.39 d2 | Box s-360/360  | 4x4 OneShot 1fps | 0.82 | -360–360 ω-70–70 |  |  | 13013256540 |
| grantanend/Attachment/art | 0 | 14 | 0.65–0.85 | 0:1.83 1:1.85 | 0:0.2 1:1 | #f75737 | 0/12 | 3–5.39 d2 | Box s-360/360 VelPar | 4x4 OneShot 0fps | 0.62 | 60–110 |  |  | 18369727963 |
| grantanend/Attachment/gaga | 0 | 14 | 0.65–0.85 | 0:1.83 1:1.85 | 0 | #f75737 | 0/15 | 2–7 d3 | Box s-360/360 VelPar | 4x4 OneShot 0fps | 0.62 | -15–15 |  |  | 18369800560 |
| grantanend/Attachment/contrast | 0 | 12 | 0.65–0.86 | 0:2.44 1:2.46 | 0:0.5 0.78:0.51 1:0.97 | #3e0706 | 0.25/2 | 0.76–6.83 d3 | Box s-360/360  | 4x4 OneShot 1fps | 0.21 | -360–360 ω-30–30 |  |  | 13013256540 |
| grantanend/thebrightstuf/weirdshock | 0 | 4 | 0.36 | 0:0.22 1:2.83 | 0 | #ff5533 | 0/8 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1.46 | -360–360 |  |  | 18254147973 |
| grantanend/thebrightstuf/extremelybright | 0 | 2 | 0.18–0.36 | 0:0.33 1:4.34 | 0:0 0.6:0 1:1 | #ff5533 | 0/7 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1.46 | -360–360 |  |  | 18254205521 |
| grantanend/thebrightstuf/extremelybright | 0 | 2 | 0.18–0.36 | 0:0.46 1:5.92 | 0 | #ff5533 | 0.45/7 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1.46 | -360–360 |  |  | 18281363731 |
| grantanend/thebrightstuf/Dotted2 | 0 | 95 | 1.12–1.47 | 0:0.12 0.08:0.08 0.13:0.12 0.36:0.07 0.41:0.14 0.62:0.06 0.68:0.15 0.72:0.07 0.77:0.05 0.82:0.11 0.84:0.05 0.87:0.06 0.89:0.03 0.92:0.07 0.94:0.03 0.95:0.06 0.96:0.02 0.98:0.04 0.99:0.03 1:0 | 0:1 0.1:0 1:0 | #ff5533 | 0/9 | 1.27–7.01 d2 | Disc s-360/360  |  | 1.46 | -90–90 |  |  | 8238126392 |
| grantanend/thebrightstuf/weirdershock | 0 | 5 | 0.32 | 0:0.25 1:3.28 | 0:0.36 1:1 | #ff5533 | 1/5 | 0 d5 | Box s-8/8  |  | 1.46 | -360–360 |  |  | 18356198599 |
| grantanend/thebrightstuf/Dottedpur | 0 | 15 | 0.41–0.81 | 0:0.65 0.08:0.47 0.13:0.69 0.36:0.37 0.41:0.78 0.62:0.35 0.68:0.84 0.72:0.41 0.77:0.31 0.82:0.61 0.84:0.26 0.87:0.36 0.89:0.16 0.92:0.37 0.94:0.16 0.95:0.33 0.96:0.11 0.98:0.24 0.99:0.15 1:0 | 0:1 0.1:0 1:0 | #ff5d4e | 0/3 | 7.3–11.67 d4.5 a(0,5,0) | Box s-360/360  |  | 2.05 | -360–360 ω-30–30 |  |  | 8238126392 |
| grantanend/thebrightstuf/cartoonydark | 0 | 3 | 0.53 | 0:1 1:4.05 | 0:0.16 0.8:0.23 1:1 | #ff5533 | 0/15 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 2.04 | -360–360 |  | L | 18355955490 |
| grantanend/thebrightstuf/open | 0 | 2 | 0.46 | 0:0.65 1:4.02 | 0:0.09 1:1 | #ff5533 | 1/3 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 2.63 | 0 |  | L | 18356010916 |
| grantanend/thebrightstuf/opendark | 0 | 7 | 0.46 | 0:0.65 1:4.02 | 0:0.1 1:1 | #ff5533 | 0.4/8 | 0 d5 | Box s-8/8  |  | 2.63 | -360–360 |  | L | 18356309922 |
| grantanend/thebrightstuf/Glare | 0 | 2 | 0.61–0.71 | 0:0.52 1:4.17 | 0:0.21 1:1 | #ff5533 | 0/6 | 0 d5 | Box s-5/5  |  | 0.15 | 0 |  | L | 14524112040 |
| goldenstart/Attachment/actualflare | 0 | 2 | 0.85 | 0:0 0.37:2.49 1:2.59 | 0:0 0.68:0 1:1 | #ff7300 | 1/0.35 | 0.01 d5 | Box s-8/8  |  | 1.5 | 0 | -0.7 | L | 18356334814 |
| goldenstart/Attachment/Glare | 0 | 2 | 0.85–1 | 0:0.14 1:1.16 | 0:0.21 1:1 | #fcc773 | 0/1 | 0 d5 | Box s-5/5  |  | 0.1 | 0 |  | L | 14524112040 |
| goldenstart/Attachment/flarepack | 0 | 2 | 0.4–0.65 | 0:2.63 1:0 | 0:1 0.5:0.36 1:1 | #ff9a35 | 1/1 | 0 d5 | Box s-8/8  |  | 1.5 | -360–360 |  | L | 18355979113 |
| goldenstart/Attachment/open | 0 | 2 | 0.45–0.65 | 0:1.16 1:0 | 0:1 0.5:0 1:1 | #905e1c | 1/0.4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | 0 |  | L | 18356010916 |
| goldenstart/Attachment/Rays | 0 | 15 | 0.85–1 | 0:1.87 0.1:1.87 1:0 | 0:1 0.11:0.33 1:1 | #ffaa21 | 1/8 | 0 | Box s-360/360  |  | 0.45 | -360–360 ω-80–80 | 0:-0.82 1:1 | L | 1053548563 |
| goldenstart/Attachment/weirdershock | 0 | 5 | 0.45 | 0:0.79 1:0 | 0:1 0.5:0 1:1 | #ff9a34 | 0/3 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | 0 |  |  | 18281460865 |
| goldenstart/Attachment/extremelybright | 0 | 2 | 0.25–0.5 | 0:0.79 1:0 | 0:1 0.5:0 1:1 | #ffa14e | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254205521 |
| goldenstart/Attachment/extremelybright | 0 | 2 | 0.25–0.5 | 0:1.31 1:0 | 0:1 0.5:0 1:1 | #ff9a34 | 0.45/5 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18281363731 |
| goldenstart/Attachment/chroma | 0 | 8 | 0.3–0.85 | 0:0.79 1:0 | 0:1 0.5:0.77 1:1 | #e3ffae | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254173589 |
| goldenstart/Attachment/weirdershock | 0 | 5 | 0.45 | 0:1.2 1:0 | 0:1 0.5:0 1:1 | #ff9a34 | 0/4 | 0 d5 | Box s-8/8  |  | 0.8 | -360–360 |  |  | 18356198599 |
| GoldenVow/halfbakedvowaura/orangespark |  | 20 | 0.65–0.85 | 0:0.99 1:1 | 0 | #ff7434 | 0/12 | 4.12–6.87 d2 | Box VelPar | 4x4 OneShot 1fps | 1.3 | 90 | 0.5 |  | 18355792124 |
| GoldenVow/halfbakedvowaura/yellowcar |  | 20 | 0.85 | 0.83 | 0:1 0.52:0.18 1:1 | #ffca45 | 0/4 | 3–5 d3.95 | Box VelPar | 4x4 Loop 4.2fps | 2 | 90 | 3 |  | 15083750522 |
| GoldenVow/halfbakedvowaura/yellowidk |  | 20 | 0.85 | 0.72 | 0:1 0.52:0.18 1:1 | #ffca45 | 0/4 | 3–5.01 d3.95 | Box VelPar | 4x4 OneShot 17.7fps | 1.3 | 90 | 2 |  | 18368798930 |
| GoldenVow/halfbakedvowaura/orangewind |  | 20 | 0.85 | 0.72 | 0:1 0.52:0.18 1:1 | #ff9a52 | 0/4 | 3–5.01 d3.95 | Box VelPar | 4x4 OneShot 17.7fps | 1.3 | 90 | 2 |  | 18368798930 |
| GoldenVow/halfbakedvowaura/yellowspark |  | 20 | 0.65–0.85 | 0:0.99 1:1 | 0 | #ffd942 | 0/12 | 4.12–6.87 d2 | Box VelPar | 4x4 OneShot 1fps | 1.3 | 90 | 0.5 |  | 18355792124 |
| GoldenVow/halfbakedvowaura/orangecar |  | 20 | 0.85 | 0.83 | 0:1 0.52:0.18 1:1 | #ff924a | 0/4 | 3–5 d3.95 | Box VelPar | 4x4 Loop 4.2fps | 2 | 90 | 3 |  | 15083750522 |
| goldenvow/a little bit of both/actualflare | 0 | 2 | 0.85 | 0:0 0.37:9.48 1:9.84 | 0:0 0.68:0 1:1 | #ff7300 | 1/0.35 | 0.03 d5 | Box s-8/8  |  | 1.5 | 0 | -0.7 | L | 18356334814 |
| goldenvow/a little bit of both/Glare | 0 | 2 | 0.85–1 | 0:1.06 1:8.56 | 0:0.21 1:1 | #905e1c | 0/1 | 0 d5 | Box s-5/5  |  | 0.1 | 0 |  | L | 14524112040 |
| goldenvow/a little bit of both/golden order | 0 | 2 | 1 | 0:1 0.2:3.19 1:4.06 | 0:1 0.2:0 0.5:0 1:0 | #ffc94c→#ff9335 | 0.2/5 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 2 | 0 |  | L | 18355741830 |
| goldenvow/a little bit of both/LongSparksreal | 0 | 35 | 1–1.35 | 0:2.05 1:0 | 0 | #ff9752 | 0/4 | 18.93–28.39 d4 | Box s-360/360 VelPar |  | 0.26 | 0 | 0:-0.9 1:-2.23 |  | 10233836498 |
| goldenvow/a little bit of both/LongSparksreal | 0 | 35 | 1–1.35 | 0:2.05 1:2.05 | 0 | #ff9752 | 0/4 | 18.93–28.39 d4 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.26 | 90 |  |  | 18355792124 |
| goldenvow/a little bit of both/cartoonydark | 0 | 3 | 0.74 | 0:2.05 1:8.32 | 0:0.71 0.9:0.71 1:1 | #905e1c | 0/2 | 0.01 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1.4 | -360–360 |  | L | 18355955490 |
| goldenvow/a little bit of both/flarepack | 0 | 2 | 0.85 | 0:0 0.37:3.31 1:5.75 | 0:0 1:1 | #ff9a35 | 1/2 | 0.01 d5 | Box s-8/8  |  | 1.5 | 0 |  | L | 18355979113 |
| goldenvow/a little bit of both/open | 0 | 2 | 0.65 | 0:1.33 1:8.26 | 0:0.44 1:1 | #905e1c | 1/0.4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1.8 | 0 |  | L | 18356010916 |
| goldenvow/a little bit of both/opendark | 0 | 7 | 0.65 | 0:1.33 1:8.26 | 0:0.31 1:1 | #905e1c | 0/2 | 0 d5 | Box s-8/8  |  | 1.7 | -360–360 |  | L | 18356099314 |
| goldenvow/a little bit of both/opendark | 0 | 7 | 0.65 | 0:1.33 1:8.26 | 0:0.31 1:1 | #905e1c | 0/2 | 0 d5 | Box s-8/8  |  | 1.8 | -360–360 |  | L | 18356309922 |
| goldenvow/thebrightstuf/weirdershock | 0 | 5 | 0.45 | 0:0.4 1:5.17 | 0 | #ffa14e | 0/3 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | 0 |  |  | 18281460865 |
| goldenvow/thebrightstuf/weirdshock | 0 | 4 | 0.5 | 0:0.26 1:3.44 | 0 | #ffa14e | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254147973 |
| goldenvow/thebrightstuf/extremelybright | 0 | 2 | 0.25–0.5 | 0:0.69 1:8.91 | 0:0 0.6:0 1:1 | #ffa14e | 0/4 | 0.01 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254205521 |
| goldenvow/thebrightstuf/extremelybright | 0 | 2 | 0.25–0.5 | 0:0.94 1:12.17 | 0 | #ff8138 | 0.45/5 | 0.01 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18281363731 |
| goldenvow/thebrightstuf/chroma | 0 | 8 | 0.3–0.85 | 0:0.47 1:6.13 | 0:0.46 0.67:0.48 1:1 | #e3ffae | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1.8 | -360–360 |  |  | 18254173589 |
| goldenvow/thebrightstuf/Dotted2 | 0 | 95 | 1.57–2.05 | 0:0.24 0.08:0.17 0.13:0.25 0.36:0.13 0.41:0.28 0.62:0.13 0.68:0.3 0.72:0.15 0.77:0.11 0.82:0.22 0.84:0.09 0.87:0.13 0.89:0.06 0.92:0.13 0.94:0.06 0.95:0.12 0.96:0.04 0.98:0.09 0.99:0.05 1:0 | 0:1 0.1:0 1:0 | #ff8e2c | 0/9 | 2.62–14.4 d2 | Disc s-360/360  |  | 1 | -90–90 |  |  | 8238126392 |
| goldenvow/thebrightstuf/SmallweirdDotted | 0 | 15 | 1.57–2.05 | 0:0.61 0.08:0.44 0.13:0.65 0.36:0.34 0.41:0.73 0.62:0.33 0.68:0.78 0.72:0.38 0.77:0.29 0.82:0.57 0.84:0.24 0.87:0.34 0.89:0.15 0.92:0.34 0.94:0.15 0.95:0.31 0.96:0.11 0.98:0.23 0.99:0.14 1:0 | 0:1 0.1:0 1:0 | #ff8e2c | 1/25 | 19–31.67 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| goldenvow/thebrightstuf/rotblues | 0 | 35 | 0.9–1.4 | 0:0.29 1:0 | 0 | #ff8e2c | 0.2/3 | 1.65–21.79 d5 | Box s-360/360  |  | 0 | -360–360 ω-300–300 |  |  | 18252909156 |
| goldenvow/thebrightstuf/weirdershock | 0 | 5 | 0.45 | 0:0.52 1:6.75 | 0:0.36 1:1 | #a18223 | 0.45/1 | 0 d5 | Box s-8/8  |  | 1 | -360–360 |  |  | 18356198599 |
| GoldenVow/goldenvow/Rays | 0 | 15 | 0.4–0.5 | 0:6.4 0.1:6.4 1:0 | 0:1 0.11:0.33 1:1 | #ffaa21 | 1/8 | 0 | Box s-360/360  |  | 0.45 | -360–360 ω-80–80 | 0:-0.82 1:1 | L | 1053548563 |


## Trails (2)

| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |
|---|---|---|---|---|---|---|---|---|
| granting/a0/Trail | 0.35 | 0.6 | 0:0 0.6:0 1:1 | #ff5533 | 0/25 | 0/0 | F m0 0.9 | 18370568460 |
| granting/a0/Trail | 0.35 | 0.6 | 0:0 0.6:0 1:1 | #ff5533 | 0/4 | 0/0 | F m0 0.9 | 18370577647 |

## Lights (4)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| FlameGrant/granting/PointLight | PointLight | #ff846e | 1.76 | 6 | on |
| FlameGrant/grantanend/PointLight | PointLight | #ff8161 | 35 | 10 | on |
| GoldenVow/goldenstart/PointLight | PointLight | #ffc45d | 4 | 6 | on |
| GoldenVow/goldenvow/PointLight | PointLight | #ffc45d | 12 | 18 | on |

## Other (6)

| path | class | info |
|---|---|---|
| Assets/FlameGrant/grant | Animation | id 18370963364 |
| Assets/FlameGrant/grantstart | Sound | id 18371254288 vol 5 speed 1 |
| Assets/FlameGrant/grantend | Sound | id 18371254651 vol 5 speed 1 |
| Assets/GoldenVow/vow | Animation | id 18356647902 |
| Assets/GoldenVow/goldend | Sound | id 18357149991 vol 5 speed 1 |
| Assets/GoldenVow/goldstart | Sound | id 18357149705 vol 10 speed 1 |

