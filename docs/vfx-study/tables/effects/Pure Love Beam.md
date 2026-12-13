# Pure Love Beam — layer tables

Classes: {"Attachment":25,"Beam":20,"BoolValue":3,"CFrameValue":3,"Folder":31,"IntValue":3,"MeshPart":18,"Model":12,"Part":5,"ParticleEmitter":23,"RayValue":1,"StringValue":6}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (23)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Charge/Main/ParticleEmitter |  |  dur 3 | 0.3–0.6 | 0:0 1:6.25 | 0 | #ac59ff | -2/15 | 1.1 | Disc s-360/360  | custom OneShot 16fps | 0 | -360–360 |  |  | 77001323190674 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.5 | 8.96 | 0:1 0.5:0.52 1:1 | #c728d5 | -4/0 | 0 | Box s-360/3360 VelPar | custom Loop 16fps | 0 | 0 |  |  | 86784509554212 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.5 | 7 | 0:1 0.5:0.52 1:1 | #c627d5 | 1/15 | 0 | Box s-360/3360 VelPar | custom Loop 16fps | 0 | 0 ω30 |  |  | 136054551831239 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.5 | 8.96 | 0:1 0.5:0.52 1:1 | #c728d5 | 1/15 | 0 | Box s-360/3360 VelPar | custom Loop 16fps | 0 | 0 |  |  | 93643824296215 |
| Charge/Main/ParticleEmitter |  |  dur 3 | 0.05–0.2 | 10 | 0 | #c627d5 | 1/15 | 5 | Disc  | custom OneShot 16fps | 0 | -360–360 |  |  | 17061859571 |
| Charge/Main/ParticleEmitter |  |  dur 3 | 0.05–0.2 | 10 | 0 | #ac59ff | -2/15 | 5 | Disc  | custom OneShot 16fps | 0 | -360–360 |  |  | 17005486894 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.2 | 2.5 | 0:1 0.5:0 1:1 | #000000 | 0/0 | 0 | Box  |  | 0 | 0 |  |  | 11037482493 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.3 | 3 | 0:1 0.5:0 1:1 | #c728d5 | -5/50 | 0 | Box  | custom OneShot 64fps | 0 | -45 |  |  | 14635196973 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.3 | 0:1.34 1:5.61 | 0:0 1:1 | #ffffff | 0/0 | 0 | Box  | custom Loop 16fps | 0 | -360–360 |  |  | 13764075574 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.3 | 3 | 0:1 0.5:0 1:1 | #c729d5 | -12/50 | 0 | Box  | custom OneShot 64fps | 0 | 0 ω-100 |  |  | 131715477139301 |
| Main/Attachment/ParticleEmitter |  |  dur 3 | 0.3–0.6 | 2 | 0:1 0.5:0 1:1 | #c728d5 | 0/100 | 0 | Box  | custom Loop 64fps | 0 | -360–360 |  |  | 16511298384 |
| Charge/Main/ParticleEmitter |  |  dur 3 | 0.6–1.2 | 0:1 1:0 | 0 | #c627d5 | 1/15 | 1–3 | Disc s-360/360  | custom OneShot 4fps | 0 | -360–360 |  |  | 82555475355022 |
| ChargeFloorAround/Attachment/ParticleEmitter |  |  dur 3 | 0.3–0.6 | 0:1 1:10 | 0 | #ffffff | 0/2 | 1–5 d2 | Box s20/20 VelPerp | custom Loop 16fps | 0 | 0 |  |  | 13189665112 |
| Charge/ChargeFloorAround/ParticleEmitter |  |  dur 3 | 0.3–0.6 | 0:1 1:10 | 0:1 0.5:0.79 1:1 | #ffffff | 0/2 | 1–5 d2 | Box s0/360 VelPar | custom Loop 16fps | 0 | 0 |  |  | 101535472799928 |
| OutSide/Start/ParticleEmitter |  |  dur 2.8 | 0.1–0.2 | 0:0 0.64:4.35 1:0 | 0 | #c626d5 | -3/50 | 200 | Disc VelPar | custom OneShot 16fps | 0 | 0 | 0:0 1:-3 |  | 14004161351 |
| OutSide/Start/ParticleEmitter |  |  dur 2.8 | 0.1–0.2 | 0:0 0.64:4.35 1:0 | 0 | #c626d5 | 1/15 | 200 | Disc VelPar | custom OneShot 16fps | 0 | 0 | 0:0 1:-3 |  | 14004161351 |
| OutSide/Start/ParticleEmitter |  |  dur 2.5 | 0.3–0.6 | 0:0 0.12:4.88 0.28:8 1:10 | 0 | #c626d5 | 0/50 | 50 a(0,-50,0) | Box  | custom OneShot 64fps | 0 | -360–360 |  |  | 97051019398375 |
| Inside/Start/ParticleEmitter |  |  dur 3 | 0.05–0.1 | 20 | 0 | #c626d5 | 1/15 | 100 | Cylinder s-360/360  | custom OneShot 16fps | 0 | -360–360 |  |  | 126275989641021 |
| Inside/Start/ParticleEmitter |  |  dur 3 | 0.05–0.1 | 20 | 0 | #ac59ff | -2/15 | 100 | Cylinder s-360/360  | custom OneShot 16fps | 0 | -360–360 |  |  | 17005486894 |
| YutaPureLoveBeam/ScreenEffect/D | 0 | 0 dur 3 | 0.05–0.1 | 0:0 1:2.45 | 0 | #ffffff | 0/0 | 0 | Disc VelPar | custom OneShot 16fps | 0 | 90 | 0:0 1:3 | L | 140022812011597 |
| YutaPureLoveBeam/ScreenEffect/C | 0 | 0 dur 3 | 0.05–0.1 | 0:0 1:2.45 | 0 | #de23ff | 0/50 | 0 | Disc VelPar | custom OneShot 16fps | 0 | 90 | 0:0 1:3 | L | 140022812011597 |
| YutaPureLoveBeam/ScreenEffect/D | 0 | 0 dur 3 | 0.2–0.3 | 0.6 | 0 | #ffffff | 0/0 | 0 | Disc  | custom OneShot 64fps | 0 | 90 |  | L | 17510992903 |
| YutaPureLoveBeam/ScreenEffect/C | 0 | 0 dur 3 | 0.2–0.3 | 0.6 | 0 | #de23ff | 0/50 | 0 | Disc  | custom OneShot 64fps | 0 | 90 |  | L | 17510992903 |


## Beams (20)

| path | delay dur | width | curve | seg | transp | colour | LE/Br | texture len/mode/speed | face Z | texture |
|---|---|---|---|---|---|---|---|---|---|---|
| Start/11/Beam |   | 3→3 | -15/8 | 10 | 0 | #a02cff | 0/50 | 1 m0 v0 | F 0 | 132896267631926 |
| Start/11/Beam |   | 4→4 | -15/8 | 10 | 0 | #a02cff | 0/0 | 1 m0 v0 | F 0 | 132896267631926 |
| F/F2/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F2/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F3/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F3/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F1/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F1/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F4/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F4/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| Front/F1/Beam1 |   | 1→50 | 0/0 | 10 | 0:1 0.51:0 1:1 | #ffffff | 0/1 | 1 m0 v6 |  0 | 14029063178 |
| Front/F2/Beam1 |   | 1→50 | 0/0 | 10 | 0:1 0.51:0 1:1 | #ffffff | 0/1 | 1 m0 v6 |  0 | 14029063178 |
| F/F4/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F4/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F1/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F1/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F3/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |
| F/F3/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F2/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #de23ff | 0/50 | 1 m0 v5 |  0 | 11938379208 |
| F/F2/Beam |   | 10→15 | -9/9 | 200 | 0:1 0.2:0 0.5:0 1:1 | #ffffff | 0/0 | 1 m0 v5 |  0 | 15939596990 |

## Other (18)

| path | class | info |
|---|---|---|
| ChargeFloorAround/Model/Start | MeshPart | mesh 126799710820004 tex  size (6.43,1.26,6.33) tr 1 mat 288 |
| ChargeFloorAround/Model/End | MeshPart | mesh 126799710820004 tex  size (27.26,1.86,26.84) tr 1 mat 288 |
| ChargeFloorAround/Model/Start | MeshPart | mesh 102470267627424 tex  size (6.46,1.95,6.09) tr 1 mat 288 |
| ChargeFloorAround/Model/End | MeshPart | mesh 102470267627424 tex  size (13.43,1.85,12.66) tr 1 mat 288 |
| YutaBeam/OutSide/Start | MeshPart | mesh 14903227802 tex  size (12.73,12.73,84.28) tr 1 mat 288 |
| YutaBeam/OutSide/End | MeshPart | mesh 14903227802 tex  size (13.47,13.47,89.18) tr 1 mat 288 |
| YutaBeam/Inside/Start | MeshPart | mesh 14903227801 tex  size (10.24,10.24,80.01) tr 1 mat 288 |
| YutaBeam/Inside/End | MeshPart | mesh 14903227801 tex  size (10.92,10.92,85.31) tr 1 mat 288 |
| YutaBeamDissipate/Inside/End | MeshPart | mesh 14903227801 tex  size (0.02,0.02,85.31) tr 1 mat 288 |
| YutaBeamDissipate/Inside/Start | MeshPart | mesh 14903227801 tex  size (10.24,10.24,80.01) tr 1 mat 288 |
| YutaBeamDissipate/OutSide/Start | MeshPart | mesh 14903227802 tex  size (12.73,12.73,84.28) tr 1 mat 288 |
| YutaBeamDissipate/OutSide/End | MeshPart | mesh 14903227802 tex  size (0.07,0.07,89.18) tr 1 mat 288 |
| Yutabeam/BlackOutline/End | MeshPart | mesh 71849885439764 tex  size (25.03,78.86,23.06) tr 1 mat 288 |
| Yutabeam/BlackOutline/Start | MeshPart | mesh 71849885439764 tex  size (12.06,0.03,11.11) tr 1 mat 288 |
| Yutabeam/Wind1/End | MeshPart | mesh 87549972372846 tex  size (18.04,86.79,18.04) tr 1 mat 288 |
| Yutabeam/Wind1/Start | MeshPart | mesh 87549972372846 tex  size (0.27,0.08,0.27) tr 1 mat 288 |
| Yutabeam/RingWind/Start | MeshPart | mesh 750305703 tex  size (0.98,0.08,0.98) tr 1 mat 256 |
| Yutabeam/RingWind/End | MeshPart | mesh 750305703 tex  size (29.01,7.23,29.01) tr 1 mat 256 |

