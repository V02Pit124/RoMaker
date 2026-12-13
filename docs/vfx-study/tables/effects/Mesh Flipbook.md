# Mesh Flipbook — layer tables

Classes: {"Attachment":2,"Decal":8,"Folder":3,"Highlight":1,"MeshPart":6,"Model":7,"Part":10,"ParticleEmitter":15,"PointLight":1,"RayValue":1,"SpecialMesh":8}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (15)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sphere/Part/Floating Animated Spec |  | 10 | 1–1.5 | 0:3 0.79:3.81 1:0 | 0 | #ff92f6 | 0/0 | 1–60 d5 | Box VelPar | custom OneShot 64fps | 5 | -360–360 |  |  | 15441262724 |
| Sphere/Part/Grey Galaxy Smoke |  | 10 | 1–1.5 | 13.8 | 0:0 1:1 | #ff92f6 | 0/0 | 6.9 | Box  | custom OneShot 16fps | -2 | -360–360 |  |  | 14919880888 |
| Part/Attachment/Dark Lightning |  | 1 dur 0.9 | 0.05–0.1 | 0:0 1:33.2 | 0 | #ff92f6 | 0/5 | 0 | Box s-360/360 VelPar | custom OneShot 16fps | -1 | 90 |  |  | 16034333422 |
| Part/Attachment/LightningNew2 |  | 1 dur 0.9 | 0.05–0.1 | 0:0 1:33.2 | 0 | #ff92f6 | 0/50 | 0 | Box s-360/360 VelPar | custom OneShot 16fps | -1 | 90 |  |  | 86186431822396 |
| Part/Attachment/Erica Water Wave Blur 8x8 |  | 1 | 1.3 | 30 | 0:0 1:1 | #ff92f6 | -10/50 | 0 | Box VelPar | custom OneShot 64fps | -3 | -45 |  |  | 123266658426840 |
| Sphere/Part/spinning triangle 2 |  | 10 | 0.3–0.6 | 0:3 1:0 | 0 | #ff92f6 | -10/500 | 1–100 d5 a(0,-200,0) | Box s40/40 VelPar | custom OneShot 64fps | 5 | -360–360 |  |  | 98762333116575 |
| Sphere/Part/Floating Animated Spec |  | 10 | 1–1.5 | 0:3 0.79:3.81 1:0 | 0 | #ff92f6 | -10/50 | 1–60 d5 | Box VelPar | custom OneShot 64fps | 5 | -360–360 |  |  | 15441262724 |
| Sphere/Part/Fog patch |  | 10 | 1–1.5 | 10 | 0:0 1:1 | #ff92f6 | 0/15 | 5 | Box  | custom OneShot 16fps | -1.9 | -360–360 |  |  | 119405796309356 |
| Beam/Part/Glow | 1.3 |  dur 0.6 | 0.3–0.6 | 20 | 0:0 1:1 | #ff5cdc | 0/50 | 228.6 d2 | Box  | custom OneShot 16fps | -1.99 | 90 |  |  | 13189667061 |
| Part/Attachment/Erica Water Wave Blur 8x8 | 1.3 | 1 | 1.3 | 30 | 0:0 1:1 | #ff5cdc | -10/50 | 0 | Box VelPar | custom OneShot 64fps | -3 | 0 | 0.5 |  | 123266658426840 |
| Part/Attachment/LightningNew2 | 1.3 | 1 dur 0.9 | 0.05–0.1 | 0:0 1:72.04 | 0 | #ff5cdc | 0/50 | 0 | Box s-360/360 VelPar | custom OneShot 16fps | -1 | 90 |  |  | 86186431822396 |
| Part/Attachment/Dark Lightning | 1.3 | 1 dur 0.9 | 0.05–0.1 | 0:0 1:72.04 | 0 | #ff5cdc | 0/5 | 0 | Box s-360/360 VelPar | custom OneShot 16fps | -1 | 90 |  |  | 16034333422 |
| Beam/Part/Black Smoke 3 | 1.3 |  dur 0.6 | 0.3–0.6 | 0:0 0.07:29.53 0.19:54.77 1:76.2 | 0:0 1:1 | #ff5cdc | 0/5 | 228.6 d2 | Box  | custom OneShot 64fps | -2 | 90 | -0.5 |  | 15222191191 |
| Beam/Part/Spiked Spec | 1.3 |  dur 0.6 | 0.03 | 20 | 0 | #ff5cdc | 0/5 | 228.6 d2 | Box s20/20  | custom OneShot 4fps | -1.99 | 90 |  |  | 12800351319 |
| Beam/Part/Flare296New | 1.3 |  dur 0.6 | 0.05–0.1 | 20 | 0:0 1:1 | #ff5cdc | 0/50 | 228.6 d2 | Box  |  | 10 | 90 | 0:3 1:-3 |  | 9504165696 |


## Lights (1)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| DecalMesh/Start/PointLight | PointLight | #862fff | 5000 | 15 | on |

## Other (23)

| path | class | info |
|---|---|---|
| DecalMesh/Start/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| DecalMesh/Start/Mesh | SpecialMesh | mesh 137603874842453 tex  type 5 scale (0.07,0.07,0.07) |
| DecalMesh/End/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| DecalMesh/End/Mesh | SpecialMesh | mesh 137603874842453 tex  type 5 scale (0.11,0.11,0.11) |
| DecalMesh/End/Mesh | SpecialMesh | mesh 137603874842453 tex  type 5 scale (0.12,0.12,0.12) |
| DecalMesh/End/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| DecalMesh/Start/Mesh | SpecialMesh | mesh 137603874842453 tex  type 5 scale (0.07,0.07,0.07) |
| DecalMesh/Start/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| Beam/Model/End | MeshPart | mesh 129778117978668 tex  size (92.84,0.89,95.73) tr 1 mat 288 |
| Beam/Model/Start | MeshPart | mesh 129778117978668 tex  size (60.74,19.79,62.63) tr 1 mat 288 |
| Beam/Model/Start | MeshPart | mesh 71849885439764 tex  size (58.41,62.68,53.82) tr 1 mat 288 |
| Beam/Model/End | MeshPart | mesh 71849885439764 tex  size (121.21,11.58,124.75) tr 1 mat 288 |
| Beam/Model/End | MeshPart | mesh 102470267627424 tex  size (106.37,84.05,100.24) tr 1 mat 288 |
| Model/End/Highlight | Highlight | fill #ff0000 0 out #ffffff 0 |
| Beam/Model/Start | MeshPart | mesh 102470267627424 tex  size (28.51,52.75,26.87) tr 1 mat 288 |
| DecalMesh/End/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| DecalMesh/End/Mesh | SpecialMesh | mesh 106381405601872 tex  type 5 scale (0,0.1,0) |
| DecalMesh/Start/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| DecalMesh/Start/Mesh | SpecialMesh | mesh 106381405601872 tex  type 5 scale (0.1,0.1,0.1) |
| DecalMesh/Start/Decal | Decal | tex  tr 0 face 5 uv 1x1 |
| DecalMesh/Start/Mesh | SpecialMesh | mesh 137685697016553 tex  type 5 scale (0.13,0.2,0.13) |
| DecalMesh/End/Mesh | SpecialMesh | mesh 137685697016553 tex  type 5 scale (0,0.1,0) |
| DecalMesh/End/Decal | Decal | tex  tr 0 face 5 uv 1x1 |

