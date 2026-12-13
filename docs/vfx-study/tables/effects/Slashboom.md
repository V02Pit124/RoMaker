# Slashboom — layer tables

Classes: {"AssetService":1,"Atmosphere":1,"Attachment":14,"AvatarSettings":1,"Beam":4,"BloomEffect":1,"BubbleChatConfiguration":1,"CSGDictionaryService":1,"Camera":1,"ChannelTabsConfiguration":1,"Chat":1,"ChatInputBarConfiguration":1,"ChatWindowConfiguration":1,"CollectionService":1,"ContextActionService":1,"CookiesService":1,"DataStoreService":1,"Debris":1,"Decal":1,"DepthOfFieldEffect":1,"Folder":1,"GamePassService":1,"GuidRegistryService":1,"HttpService":1,"ImageLabel":1,"InsertService":1,"Instance":4,"Lighting":1,"LocalScript":1,"LocalizationService":1,"LodDataService":1,"LuaWebService":1,"MaterialService":1,"ModuleScript":1,"NonReplicatedCSGDictionaryService":1,"Packages":1,"Part":2,"ParticleEmitter":48,"PermissionsService":1,"PhysicsService":1,"PlayerEmulatorService":1,"Players":1,"PointLight":1,"ProcessInstancePhysicsService":1,"ProximityPromptService":1,"ReplicatedFirst":1,"ReplicatedStorage":1,"ScriptService":1,"Selection":1,"SerializationService":1,"ServerScriptService":1,"ServerStorage":1,"ServiceVisibilityService":1,"Sky":1,"SoundService":1,"SpawnLocation":1,"StarterCharacterScripts":1,"StarterGui":1,"StarterPack":1,"StarterPlayer":1,"StarterPlayerScripts":1,"StringValue":1,"StudioData":1,"SunRaysEffect":1,"Teams":1,"TeleportService":1,"Terrain":1,"TestService":1,"TextChatService":1,"Texture":1,"TimerService":1,"TouchInputService":1,"Trail":1,"TweenService":1,"UGCAvatarService":1,"UICorner":1,"UIGradient":1,"UIPadding":1,"VRService":1,"VideoCaptureService":1,"VideoService":1,"VirtualInputManager":1,"VoiceChatService":1,"Workspace":1}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (48)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Slash/Effects/Cloud Left |  | 0 dur 0.8 | 0.25–1.35 | 0:0.56 1:4.04 | 0:0.3 0.37:0.24 0.77:0.35 0.9:0.57 1:1 | #d18039 | 0.8/0.63 | 0–5 a(0,0.25,0) | Box s35/35  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 135225004857852 |
| Slash/Effects/Style Smoke 20 |  | 0 dur 0.8 | 0.25–1.35 | 0:0.56 1:4.04 | 0:0.3 0.37:0.24 0.77:0.35 0.9:0.57 1:1 | #d18039 | 0.8/0.63 | 0–5 a(0,0.25,0) | Box s35/35  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 92487337375861 |
| Slash/Effects/Style Smoke 19 |  | 0 dur 0.8 | 0.25–1.35 | 0:0.56 1:4.04 | 0:0.3 0.37:0.24 0.77:0.35 0.9:0.57 1:1 | #d18039 | 0.8/0.63 | 0–5 a(0,0.25,0) | Box s35/35  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 94299836143369 |
| Effects/Specs/Flickering impact |  | 0 dur 0.8 | 0.4–0.5 | 0:1.5 1:4.73 | 0 | #ebb136 | 1/3.28 | 0.5–40 d5 a(5,0,0) | Box s30/30 VelPar | 4x4 OneShot 1fps | 0.1 | 0 | 0:-0.25 1:-1.16 |  | 15343221274 |
| Effects/Specs/Downwards Impact |  | 0 dur 0.8 | 0.4–0.5 | 0:1.5 1:4.73 | 0 | #47da4f | 0/5.47 | 0.5–40 d5 a(5,0,0) | Box s30/30 VelPar | 4x4 OneShot 1fps | 0.1 | 90 |  |  | 129378836572027 |
| Effects/Specs/Off centered blurred dot |  | 0 dur 0.8 | 0.2–0.8 | 0:0 0.21:2.56 0.5:2.63 1:0 | 0 | #ebb136 | 1/7.82 | 0.08–40 d5 a(-5,0,0) | Box s90/90  |  | 0.1 | -360–360 |  |  | 124005197513236 |
| Effects/Specs/OffCentered Spec 77 |  | 0 dur 0.8 | 0.2–0.5 | 0:0 0.2:3.37 0.5:3.75 1:0 | 0 | #53ce5a | 0.85/1.25 | 0.08–40 d5 a(-5,0,0) | Box s90/90 VelPar |  | 0.1 | 90 |  |  | 7294479235 |
| Effects/Specs/Downward Impact |  | 0 dur 0.8 | 0.4–0.5 | 0:2.5 1:5.73 | 0 | #ffb822 | 1/2.5 | 0.5–40 d5 a(5,0,0) | Box s30/30 VelPar | 4x4 OneShot 1fps | 0.1 | 90 |  |  | 13997926164 |
| Effects/Specs/Downwards Impact |  | 0 dur 0.8 | 0.4–0.5 | 0:1.5 1:4.73 | 0 | #ffb822 | 1/2.5 | 0.5–40 d5 a(5,0,0) | Box s30/30 VelPar | 4x4 OneShot 1fps | 0.1 | 90 |  |  | 129378836572027 |
| Effects/Specs/Downward Impact |  | 0 dur 0.8 | 0.4–0.5 | 0:2.5 1:5.73 | 0 | #47da4f | 0/5.47 | 0.5–40 d5 a(5,0,0) | Box s30/30 VelPar | 4x4 OneShot 1fps | 0.1 | 90 |  |  | 13997926164 |
| Effects/Specs/Flickering impact |  | 0 dur 0.8 | 0.4–0.5 | 0:1.5 1:4.73 | 0 | #47da4f | 1/4.84 | 0.5–40 d5 a(5,0,0) | Box s30/30 VelPar | 4x4 OneShot 1fps | 0.1 | 0 | 0:-0.25 1:-1.16 |  | 15343221274 |
| Effects/Specs/Off centered blurred dot |  | 0 dur 0.8 | 0.2–0.8 | 0:0 0.21:2.56 0.5:2.63 1:0 | 0 | #5ac760 | 1/10 | 0.08–40 d5 a(-5,0,0) | Box s90/90  |  | 0.1 | -360–360 |  |  | 124005197513236 |
| Effects/Specs/OffCentered Spec 77 |  | 0 dur 0.8 | 0.2–0.5 | 0:0 0.2:3.37 0.5:3.75 1:0 | 0 | #ffb822 | 0.85/1.88 | 0.08–40 d5 a(-5,0,0) | Box s90/90 VelPar |  | 0.1 | 90 |  |  | 7294479235 |
| Slash/Effects/Smoke13 |  | 0 dur 0.8 | 0.25–1.35 | 0:0.56 1:4.04 | 0:0.3 0.37:0.24 0.77:0.35 0.9:0.57 1:1 | #d18039 | 0.8/0.63 | 0–5 a(0,0.25,0) | Box s35/35  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 16867375106 |
| Impact/Floor/Blurred Spec 1 | 0.225 | 1 | 0.1 | 0:0 0.1:6.29 0.2:10.83 0.3:14.65 0.4:17.9 0.5:20.65 0.6:22.9 0.7:24.67 0.8:25.95 0.9:26.73 1:27 1:27 | 0:0 0.83:0 1:1 | #ffb822→#efbe21→#3aff17 | 1/3.75 | 0 | Box VelPerp |  | 0 | 0 |  |  | 12591789267 |
| Impact/Floor/ParticleEmitter | 0.22499999999999998 | 1 | 0.1 | 0:0 0.1:6.29 0.2:10.83 0.3:14.65 0.4:17.9 0.5:20.65 0.6:22.9 0.7:24.67 0.8:25.95 0.9:26.73 1:27 1:27 | 0:0 0.83:0 1:1 | #ffb822→#f9bc22→#a6f523→#98ff23 | 1/10 | 0 | Box VelPerp |  | 0.2 | 0 |  |  | rbxasset://textures/particles/sparkles_main.dds |
| Impact/Floor/Slightly glowing | 0.225 | 0 | 0.75 | 0:-11.05 0.1:8.04 0.2:12.56 0.3:15.03 0.4:16.56 0.5:17.53 0.6:18.16 0.7:18.56 0.8:18.8 0.9:18.92 1:18.95 1:18.95 | 0:0 0.48:0.49 1:1 | #ffb822 | 1/4.69 | 0 | Box VelPerp | 4x4 OneShot 1fps | -0.1 | -360–360 |  |  | 14152113700 |
| Impact/Floor/Star102 | 0.225 | 1 | 0.75 | 0:0 0.1:7.27 0.2:9.65 0.3:11.22 0.4:12.36 0.5:13.21 0.6:13.86 0.7:14.35 0.8:14.7 0.9:14.92 1:15 1:15 | 0:0 0.1:0 0.2:0.02 0.3:0.05 0.4:0.11 0.5:0.2 0.6:0.31 0.7:0.45 0.8:0.61 0.9:0.8 1:1 | #47da4f→#80da44 | 1/5.78 | 0 | Box VelPerp |  | 0 | -360–360 ω-25–25 |  |  | 17391818367 |
| Impact/Floor/BlackCircles | 0.225 | 1 | 2 | 0:12 1:14.12 | 0:0.76 0.14:0.74 0.64:0.76 1:1.2 | #ffffff | 0/0 | 0 | Box VelPerp |  | 0 | 0.4 |  |  | 14005262616 |
| Impact/Floor/Slightly glowing | 0.225 | 1 | 0.85 | 0:15.79 1:17.69 | 0:1 0.49:0.22 1:1 | #ffb822 | 1/4.69 | 0 | Box VelPerp | 4x4 OneShot 1fps | -0.1 | -360–360 |  |  | 14152113700 |
| Floor/Smoke/Smoke13 | 0.225 | 7 | 0.25–1.35 | 0:0.56 0.62:4.12 1:4.04 | 0:0.5 0.37:0.44 0.77:0.55 0.9:0.77 1:1.2 | #d18039 | 0.8/0.63 | 5–70 d5 a(0,0.25,0) | Box s0/180  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 16867375106 |
| Floor/Smoke/Cloud Left | 0.225 | 7 | 0.25–1.35 | 0:0.56 0.62:4.12 1:4.04 | 0:0.5 0.37:0.44 0.77:0.55 0.9:0.77 1:1.2 | #d18039 | 0.8/0.63 | 5–70 d5 a(0,0.25,0) | Box s0/180  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 135225004857852 |
| Floor/Smoke/Style Smoke 19 | 0.225 | 7 | 0.25–1.35 | 0:0.56 0.62:4.12 1:4.04 | 0:0.5 0.37:0.44 0.77:0.55 0.9:0.77 1:1.2 | #d18039 | 0.8/0.63 | 5–70 d5 a(0,0.25,0) | Box s0/180  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 94299836143369 |
| Floor/Smoke/Style Smoke 20 | 0.225 | 7 | 0.25–1.35 | 0:0.56 0.62:4.12 1:4.04 | 0:0.5 0.37:0.44 0.77:0.55 0.9:0.77 1:1.2 | #d18039 | 0.8/0.63 | 5–70 d5 a(0,0.25,0) | Box s0/180  | 4x4 OneShot 1fps | 0.5 | -360–360 ω-20–20 |  |  | 92487337375861 |
| Impact/Impact/YellowImpact | 0.275 | 6 | 0.1–0.15 | 0:6 0.1:9.17 0.2:10.55 0.3:11.61 0.4:12.51 0.5:13.31 0.6:14.01 0.7:14.65 0.8:15.21 0.9:15.69 1:16 1:16 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #ebb136 | 1/10 | 0 | Box s360/360 VelPerp | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 115257157082446 |
| Impact/Impact/BlueImpact | 0.275 | 2 | 0.08 | 0:3 0.1:5.22 0.2:6.18 0.3:6.93 0.4:7.56 0.5:8.11 0.6:8.61 0.7:9.05 0.8:9.45 0.9:9.78 1:10 1:10 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #47da4f | 1/12 | 0 | Box s360/360 VelPerp |  | 1 | -360–360 |  |  | 16892226410 |
| Impact/Impact/YellowImpact | 0.275 | 6 | 0.08 | 0:4 0.1:7.17 0.2:8.55 0.3:9.61 0.4:10.51 0.5:11.31 0.6:12.01 0.7:12.65 0.8:13.21 0.9:13.69 1:14 1:14 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #ebb136 | 1/10 | 0 | Box s360/360 VelPerp |  | 1 | -360–360 |  |  | 12385813444 |
| Impact/Impact/BlueImpact | 0.275 | 2 | 0.1–0.15 | 0:3 0.1:5.22 0.2:6.18 0.3:6.93 0.4:7.56 0.5:8.11 0.6:8.61 0.7:9.05 0.8:9.45 0.9:9.78 1:10 1:10 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #47da4f | 1/12 | 0 | Box s360/360 VelPerp | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 115257157082446 |
| Impact/Impact/Yellow Flare | 0.27 | 2 | 0.1 | 0:-2.05 0.1:-0.05 0.2:1.95 0.3:3.95 0.4:5.95 0.5:7.95 0.6:9.95 0.7:11.95 0.8:13.95 0.9:15.95 1:17.95 1:17.95 | 0:0.52 1:0.8 | #ebb136 | 1/10 | 0 | Box  |  | 1 | -360–360 |  |  | 17230437889 |
| Impact/Impact/BlueImpact | 0.275 | 2 | 0.1–0.15 | 0:5 0.1:8.17 0.2:9.55 0.3:10.61 0.4:11.51 0.5:12.31 0.6:13.01 0.7:13.65 0.8:14.21 0.9:14.69 1:15 1:15 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #47da4f | 1/12 | 0 | Box s360/360 VelPerp | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 13736993818 |
| Impact/Impact/BlueImpact | 0.275 | 2 | 0.08 | 0:4 0.1:7.17 0.2:8.55 0.3:9.61 0.4:10.51 0.5:11.31 0.6:12.01 0.7:12.65 0.8:13.21 0.9:13.69 1:14 1:14 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #47da4f | 1/12 | 0 | Box s360/360 VelPerp |  | 1 | -360–360 |  |  | 12385813444 |
| Impact/Impact/YellowFlare | 0.275 | 1 | 0.1 | 0:-2.05 0.1:-0.05 0.2:1.95 0.3:3.95 0.4:5.95 0.5:7.95 0.6:9.95 0.7:11.95 0.8:13.95 0.9:15.95 1:17.95 1:17.95 | 0:0.3 1:0.8 | #ebb136 | 1/10 | 0 | Box  |  | 1 | -360–360 |  |  | 9509570418 |
| Impact/Impact/YellowImpact | 0.275 | 6 | 0.1–0.15 | 0:5 0.1:8.17 0.2:9.55 0.3:10.61 0.4:11.51 0.5:12.31 0.6:13.01 0.7:13.65 0.8:14.21 0.9:14.69 1:15 1:15 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #ebb136 | 1/10 | 0 | Box s360/360 VelPerp | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 13736993818 |
| Impact/Impact/BlueImpact | 0.275 | 2 | 0.1–0.15 | 0:6 0.1:9.17 0.2:10.55 0.3:11.61 0.4:12.51 0.5:13.31 0.6:14.01 0.7:14.65 0.8:15.21 0.9:15.69 1:16 1:16 | 0:0 0.1:0.03 0.2:0.06 0.3:0.1 0.4:0.16 0.5:0.23 0.6:0.31 0.7:0.41 0.8:0.54 0.9:0.72 1:1 | #47da4f | 1/12 | 0 | Box s360/360 VelPerp | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 115257157082446 |
| Impact/Impact/Blurred Spec 1 | 0.225 | 1 | 1 | 0:0 0.1:13.91 0.2:18.9 0.3:22.21 0.4:24.63 0.5:26.44 0.6:27.8 0.7:28.8 0.8:29.47 0.9:29.87 1:30 1:30 | 0:0.8 0.1:0.82 0.2:0.84 0.3:0.88 0.4:0.92 0.5:0.96 0.6:1.01 0.7:1.06 0.8:1.12 0.9:1.19 1:1.3 | #47da4f→#80da44 | 1/2.03 | 0 | Box  |  | 0 | 0 |  |  | 12591789267 |
| Impact/Specs/OffCentered Spec 84 | 0.32499999999999996 | 5 | 0.75–1.35 | 0:6.75 0.59:4 1:0 | 0 | #47da4f | 5/12 | 10–110 d10 a(0,-0.15,0) | Box s180/180  |  | 1 | -360–360 ω-250–250 |  |  | 13047163430 |
| Impact/Specs/OffCentered Spec 84 | 0.32499999999999996 | 7 | 0.75–1.35 | 0:6.75 0.59:4 1:0 | 0 | #47da4f | 5/12 | 10–110 d10 a(0,-0.15,0) | Box s180/180  |  | 1 | 0 ω-50–50 |  |  | 13047163430 |
| Impact/Specs/OffCentered Spec 84 | 0.3249999999999999 | 5 | 0.75–1.35 | 0:6.75 0.59:4 1:0 | 0 | #ebb136 | 5/12 | 10–110 d10 a(0,-0.15,0) | Box s180/180  |  | 1 | -360–360 ω-250–250 |  |  | 13047163430 |
| Impact/Specs/OffCentered Spec 84 | 0.32499999999999996 | 7 | 0.75–1.35 | 0:6.75 0.59:4 1:0 | 0 | #ebb136 | 5/12 | 10–110 d10 a(0,-0.15,0) | Box s180/180  |  | 1 | 0 ω-50–50 |  |  | 13047163430 |
| Impact/Spikes/Downward Impact | 0.275 | 5 | 0.1–0.28 | 4 | 0 | #47da4f | 5/4.38 | 10–80 d11 | Box s65/65 VelPar | 4x4 OneShot 1fps | 0 | 90 | 0.5 |  | 13997926164 |
| Impact/Spikes/Downwards Impact | 0.275 | 8 | 0.1–0.28 | 4 | 0 | #ebb136 | 5/2.19 | 10–80 d11 | Box s65/65 VelPar | 4x4 OneShot 1fps | 0 | 90 | 0.5 |  | 129378836572027 |
| Impact/Spikes/Downwards Impact | 0.275 | 8 | 0.1–0.28 | 4 | 0 | #47da4f | 5/4.38 | 10–80 d11 | Box s65/65 VelPar | 4x4 OneShot 1fps | 0 | 90 | 0.5 |  | 129378836572027 |
| Impact/Spikes/Downward Impact | 0.275 | 5 | 0.1–0.28 | 4 | 0 | #ebb136 | 5/2.19 | 10–80 d11 | Box s65/65 VelPar | 4x4 OneShot 1fps | 0 | 90 | 0.5 |  | 13997926164 |
| Impact/Start/Slightly glowing | 0.17500000000000004 | 1 | 0.15 | 0:14.9 0.1:12.9 0.2:10.9 0.3:8.9 0.4:6.9 0.5:4.9 0.6:2.9 0.7:0.9 0.8:-1.1 0.9:-3.1 1:-5.1 1:-5.1 | 0 | #ebb136 | 0.15/4.07 | 0 | Box  | 4x4 OneShot 1fps | 1.5 | -360–360 ω-100 |  |  | 14152113700 |
| Impact/Start/Star33 | 0.22499999999999998 | 1 | 0.08 | 0:-1.1 0.1:0.9 0.2:2.9 0.3:4.9 0.4:6.9 0.5:8.9 0.6:10.9 0.7:12.9 0.8:14.9 0.9:16.9 1:18.9 1:18.9 | 0 | #ebb136 | 1/10 | 0 | Box VelPar |  | 1.5 | 90 | 1 |  | 17062454806 |
| Impact/Start/Star33 | 0 | 1 | 0.15 | 0:-1.1 0.1:0.9 0.2:2.9 0.3:4.9 0.4:6.9 0.5:8.9 0.6:10.9 0.7:12.9 0.8:14.9 0.9:16.9 1:18.9 1:18.9 | 0 | #ebb136 | 1/1.57 | 0 | Box  |  | 1.5 | -360–360 ω-750 |  |  | 17062454806 |
| Impact/Start/Slightly glowing | 0 | 3 | 0.15 | 0:-2.1 0.1:-0.1 0.2:1.9 0.3:3.9 0.4:5.9 0.5:7.9 0.6:9.9 0.7:11.9 0.8:13.9 0.9:15.9 1:17.9 1:17.9 | 0 | #ebb136 | 1/15 | 0 | Box  | 4x4 OneShot 1fps | 1.5 | -360–360 ω-750 |  |  | 14152113700 |
| Impact/Start/Star33 | 0.22499999999999998 | 1 | 0.08 | 0:-1.1 0.1:0.9 0.2:2.9 0.3:4.9 0.4:6.9 0.5:8.9 0.6:10.9 0.7:12.9 0.8:14.9 0.9:16.9 1:18.9 1:18.9 | 0 | #47da4f | 1/10 | 0 | Box VelPar |  | 1.5 | 90 | -1 |  | 17062454806 |


## Beams (4)

| path | delay dur | width | curve | seg | transp | colour | LE/Br | texture len/mode/speed | face Z | texture |
|---|---|---|---|---|---|---|---|---|---|---|
| Slash/Up/Beam Slash 1 |   | 2.35→2.35 | 0/3 | 20 | 0.8 | #47da4f→#80da44 | 0/0 | 0.63 m0 v0 |  -0.26 | 132896267631926 |
| Slash/Up/Beam Slash 1 |   | 2.25→2.25 | 0/3 | 20 | 0 | #47da4f→#80da44 | 0/10 | 0.63 m0 v0 |  -0.25 | 132896267631926 |
| Slash/Down/Beam Slash 1 |   | 2.35→2.35 | 0/-3 | 20 | 0.8 | #47da4f→#80da44 | 0/0 | 0.63 m0 v0 |  -0.26 | 132896267631926 |
| Slash/Down/Beam Slash 1 |   | 2.25→2.25 | 0/-3 | 20 | 0 | #47da4f→#80da44 | 0/10 | 0.63 m0 v0 |  -0.25 | 132896267631926 |

## Trails (1)

| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |
|---|---|---|---|---|---|---|---|---|
| Slash/Trail/Trail | 0.5 | 0:1 1:0 | 0 | #5e200b | 1/10 | 0.1/0 | F m0 1 |  |

## Lights (1)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| Impact/Specs/PointLight | PointLight | #347858 | 7.32 | 9 | on |

## Other (2)

| path | class | info |
|---|---|---|
| Workspace/SpawnLocation/Decal | Decal | tex rbxasset://textures/SpawnLocation.png tr 0 face 1 uv 1x1 |
| Lighting/Bloom | BloomEffect | int 1 size 24 thr 2 |

