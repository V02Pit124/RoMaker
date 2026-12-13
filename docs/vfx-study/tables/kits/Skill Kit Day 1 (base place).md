# Skill Kit Day 1 (base place) — layer tables

Classes: {"Accessory":4,"Animation":28,"Animator":1,"AssetService":1,"Atmosphere":1,"Attachment":66,"BindableFunction":1,"BloomEffect":1,"BlurEffect":1,"BodyColors":1,"BubbleChatConfiguration":1,"CSGDictionaryService":1,"Camera":1,"Chat":1,"ChatInputBarConfiguration":1,"ChatWindowConfiguration":1,"CollectionService":1,"ColorCorrectionEffect":1,"ContextActionService":1,"CookiesService":1,"DataStoreService":1,"Debris":1,"Decal":3,"DepthOfFieldEffect":1,"Folder":7,"GamePassService":1,"HttpService":1,"Humanoid":1,"HumanoidDescription":1,"ImageLabel":1,"InsertService":1,"Instance":6,"IntValue":17,"Keyframe":16,"KeyframeSequence":1,"Lighting":1,"LocalScript":2,"LocalizationService":1,"LodDataService":1,"LuaWebService":1,"MaterialService":1,"MeshPart":27,"Model":2,"ModuleScript":9,"Motor6D":17,"NonReplicatedCSGDictionaryService":1,"NumberValue":18,"Pants":1,"Part":28,"ParticleEmitter":55,"PermissionsService":1,"PhysicsService":1,"PlayerEmulatorService":1,"Players":1,"PointLight":5,"Pose":223,"ProcessInstancePhysicsService":1,"ProximityPromptService":1,"ReplicatedFirst":1,"ReplicatedStorage":1,"ScreenGui":1,"Script":1,"ScriptService":1,"Selection":1,"ServerScriptService":1,"ServerStorage":1,"ServiceVisibilityService":1,"Shirt":1,"Sky":1,"Sound":4,"SoundService":1,"SpecialMesh":1,"StarterCharacterScripts":1,"StarterGui":1,"StarterPack":1,"StarterPlayer":1,"StarterPlayerScripts":1,"StringValue":25,"StudioData":1,"SunRaysEffect":1,"Teams":1,"TeleportService":1,"Terrain":1,"TestService":1,"TextChatService":1,"TextLabel":1,"Texture":89,"TimerService":1,"TouchInputService":1,"Trail":3,"TweenService":1,"UGCAvatarService":1,"UICorner":1,"UIGradient":1,"UIPadding":1,"VRService":1,"Vector3Value":69,"VideoCaptureService":1,"VirtualInputManager":1,"Weld":10,"Workspace":1,"WrapTarget":15}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (55)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| appear/Attachment/Glare | 0 | 3 | 0.3–0.49 | 0:1.34 1:5.57 | 0:0.32 0.5:0.63 1:1 | #ff8b25 | 1/1 | 0 d5 | Box s-5/5  |  | 0.1 | 0 |  | L | 12189101933 |
| appear/Attachment/weirdershock | 0 | 5 | 0.18 | 0:0.21 1:2.76 | 0:0.46 0.67:0.48 1:1 | #ffa245 | 0/3 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | 0 |  |  | 18281460865 |
| appear/Attachment/weirdshock | 0 | 4 | 0.21 | 0:0.14 1:1.84 | 0:0.46 0.67:0.48 1:1 | #ffa245 | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254147973 |
| appear/Attachment/extremelybright | 0 | 4 | 0.1–0.21 | 0:0.27 1:3.57 | 0:0 0.65:0.07 1:1 | #ffa245 | 0/5 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254205521 |
| appear/Attachment/Sparkflipx2 | 0 | 13 | 0.16–0.21 | 0:0.82 1:0.82 | 0 | #ffa245 | 0/4 | 7.66–15.31 d6.76 | Box s-80/80 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 13997926164 |
| appear/Attachment/SmallweirdDotted | 0 | 15 | 0.27–0.35 | 0:0.5 0.08:0.36 0.13:0.53 0.36:0.28 0.41:0.59 0.62:0.26 0.68:0.64 0.72:0.31 0.77:0.23 0.82:0.47 0.84:0.2 0.87:0.27 0.89:0.12 0.92:0.28 0.94:0.12 0.95:0.25 0.96:0.09 0.98:0.19 0.99:0.11 1:0 | 0:1 0.1:0 1:0 | #ffa245 | 1/25 | 10.16–16.93 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| appear/Attachment/rotblues | 0 | 35 | 0.37–0.57 | 0:0.16 1:0 | 0 | #ffa245 | 0/8 | 0.88–11.65 d5 | Box s-360/360  |  | 0 | -360–360 ω-300–300 |  |  | 18252909156 |
| appear/Attachment/waa |  | 5 | 0.31–0.55 | 0:0.83 1:0.83 | 0 | #ffa245 | 0/4 | 5.58–16.47 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742185568 |
| appear/Attachment/waa |  | 5 | 0.31–0.55 | 0:0.83 1:0.83 | 0 | #ffa245 | 0/4 | 5.58–11.16 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| appear/Attachment/DecFlare | 0 | 4 | 0.1 | 0:7.91 1:0 | 0 | #ffa245 | 1/1 | 0 | Box  |  | 2 | 0 ω140 |  |  | 12219197531 |
| appear/Attachment/waa |  | 15 | 0.31–0.55 | 0:1.27 1:1.27 | 0 | #ffa245 | 0.3/10 | 4.93–7.39 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.3 |  | 13771592635 |
| appear/Attachment/moving lightning | 0 | 7 | 0.2–0.56 | 1.64 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #ffa245 | 0/4 | 9.85–17.24 d7 | Box s-360/360  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| appear/Attachment/ToonLightning | 0 | 7 | 0.21–0.3 | 1.43 | 0 | #ffa245 | 0.3/5 | 9.85–17.24 d7 | Box s-360/360  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| appearhandle/Attachment/ToonLightning | 0 | 7 | 0.23–0.33 | 1.12 | 0 | #ffa245 | 0.3/5 | 10.08–17.63 d7 | Box s-5/5  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| appearhandle/Attachment/waa |  | 15 | 0.34–0.6 | 0:0.99 1:1 | 0 | #ffa245 | 0.3/10 | 5.04–7.56 d6.76 | Box s-5/5 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.3 |  | 13771592635 |
| appearhandle/Attachment/moving lightning | 0 | 7 | 0.22–0.61 | 1.28 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #ffa245 | 0/4 | 10.08–17.63 d7 | Box s-5/5  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| appearhandle/Attachment/SmallweirdDotted | 0 | 15 | 0.41–0.53 | 0:0.39 0.08:0.28 0.13:0.41 0.36:0.22 0.41:0.46 0.62:0.21 0.68:0.5 0.72:0.24 0.77:0.18 0.82:0.36 0.84:0.16 0.87:0.21 0.89:0.1 0.92:0.22 0.94:0.1 0.95:0.19 0.96:0.07 0.98:0.15 0.99:0.09 1:0 | 0:1 0.1:0 1:0 | #ffa245 | 1/25 | 7.93–13.22 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| appearhandle/Attachment/DecFlare | 0 | 4 | 0.14 | 0:6.18 1:0 | 0 | #ff8b38 | 0.86/1 | 0 | Box  |  | 2 | 0 |  |  | 9254285526 |
| appearhandle/Attachment/Glare | 0 | 3 | 0.45–0.75 | 0:0.68 1:2.83 | 0:0.32 0.5:0.63 1:1 | #ff8b25 | 1/1 | 0.01 d5 | Box VelPar |  | 0.1 | 0 | -0.4 | L | 12189101933 |
| disappear/Attachment/Glare | 0 | 3 | 0.3–0.49 | 0:2.45 1:10.18 | 0:0.32 0.5:0.63 1:1 | #ff8b25 | 1/1 | 0 d5 | Box s-5/5  |  | 1 | 0 |  | L | 12189101933 |
| disappear/Attachment/weirdershock | 0 | 5 | 0.18 | 0:0.39 1:5.05 | 0:0.46 0.67:0.48 1:1 | #ffa245 | 0/3 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | 0 |  |  | 18281460865 |
| disappear/Attachment/weirdshock | 0 | 4 | 0.21 | 0:0.26 1:3.36 | 0:0.46 0.67:0.48 1:1 | #ffa245 | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254147973 |
| disappear/Attachment/extremelybright | 0 | 4 | 0.1–0.21 | 0:0.5 1:6.52 | 0:0 0.65:0.07 1:1 | #ffa245 | 0/5 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254205521 |
| disappear/Attachment/Sparkflipx2 | 0 | 13 | 0.16–0.21 | 0:1.5 1:1.5 | 0 | #ffa245 | 0/4 | 13.99–27.98 d6.76 | Box s-80/80 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 13997926164 |
| disappear/Attachment/SmallweirdDotted | 0 | 15 | 0.27–0.35 | 0:0.91 0.08:0.65 0.13:0.97 0.36:0.51 0.41:1.08 0.62:0.48 0.68:1.17 0.72:0.57 0.77:0.43 0.82:0.85 0.84:0.36 0.87:0.5 0.89:0.23 0.92:0.51 0.94:0.23 0.95:0.45 0.96:0.16 0.98:0.34 0.99:0.2 1:0 | 0:1 0.1:0 1:0 | #ffa245 | 1/25 | 18.56–30.93 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| disappear/Attachment/rotblues | 0 | 35 | 0.37–0.57 | 0:0.29 1:0 | 0 | #ffa245 | 0/8 | 1.61–21.28 d5 | Box s-360/360  |  | 0 | -360–360 ω-300–300 |  |  | 18252909156 |
| disappear/Attachment/waa |  | 5 | 0.31–0.55 | 0:1.51 1:1.51 | 0 | #ffa245 | 0/4 | 10.2–30.09 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742185568 |
| disappear/Attachment/waa |  | 5 | 0.31–0.55 | 0:1.51 1:1.51 | 0 | #ffa245 | 0/4 | 10.2–20.39 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| disappear/Attachment/DecFlare | 0 | 4 | 0.1 | 0:14.46 1:0 | 0 | #ffa245 | 1/1 | 0 | Box  |  | 2 | 0 ω140 |  |  | 12219197531 |
| disappear/Attachment/waa |  | 15 | 0.31–0.55 | 0:3.01 1:3.01 | 0 | #ffa245 | 0.3/10 | 11.62–35.43 d6.76 | Box s60/90 VelPar | 4x4 OneShot 1fps | 1.6 | 90 | 0.3 |  | 13771592635 |
| disappear/Attachment/moving lightning | 0 | 7 | 0.2–0.56 | 3.86 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #ffa245 | 0/8 | 23.24–40.68 d7 | Box s60/90  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| disappear/Attachment/ToonLightning | 0 | 7 | 0.21–0.3 | 3.38 | 0 | #ffa245 | 0.3/7 | 23.24–40.68 d7 | Box s60/90  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| disappear/Attachment/WhiteSmoke | 0 | 35 | 0.27–0.45 | 1.74 | 0.85 | #ffffff | 0/1.5 | 9.4–31.32 d3.5 | Box s0/180  | 4x4 OneShot 1fps | 1 | -360–360 ω-120–120 |  |  | 18326476249 |
| disappear/Attachment/WhiteSmoke | 0 | 35 | 0.36–0.72 | 1.74 | 0.85 | #ffffff | 0.2/6 | 9.4–31.32 d3.5 | Box s0/180  | 4x4 OneShot 1fps | 1.1 | -360–360 ω-120–120 |  |  | 18352248152 |
| trail/Attachment/moving lightning | 0 | 7 | 0.2–0.35 | 1.94 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #ffa245 | 0/12 | 15 d7 | Box s-360/360  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| trail/Attachment/waa |  | 4 | 0.2–0.35 | 0:2.21 1:2.21 | 0 | #ffa245 | 0.3/3 | 25–36 d6.76 | Box s-5/5 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.8 |  | 15742179465 |
| trail/Attachment/waa |  | 15 | 0.2–0.35 | 0:2.21 1:2.21 | 0 | #ffa245 | 0.3/10 | 25–36 d6.76 | Box s-5/5 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.8 |  | 13771592635 |
| trail/Attachment/ToonLightning | 0 | 7 | 0.2–0.35 | 1.7 | 0 | #ffa245 | 0.3/12 | 15 d7 | Box s-360/360  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| RealAxe/fx/waa |  | 4 | 0.27–0.48 | 0:1.05 1:1.05 | 0 | #ffa245 | 0.3/3 | 0.01 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| RealAxe/fx/waa |  | 15 | 0.27–0.48 | 0:1.05 1:1.05 | 0 | #ffa245 | 0.3/10 | 0.01 d6.76 | Box VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.3 |  | 13771592635 |
| RealAxe/fx/moving lightning | 0 | 7 | 0.2–0.35 | 1.94 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #ff963a | 0/12 | 0 d7 | Box s-360/360  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| RealAxe/fx/ToonLightning | 0 | 7 | 0.2–0.35 | 1.7 | 0 | #ff963a | 0.3/6 | 0 d7 | Box s-360/360  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |
| reappear/Attachment/Glare | 0 | 3 | 0.17–0.28 | 0:2.45 1:10.18 | 0:0.32 0.5:0.63 1:1 | #ff8b25 | 1/1 | 0 d5 | Box s-5/5  |  | 1 | 0 |  | L | 12189101933 |
| reappear/Attachment/weirdershock | 0 | 5 | 0.1 | 0:0.39 1:5.05 | 0:0.46 0.67:0.48 1:1 | #ffa245 | 0/3 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | 0 |  |  | 18281460865 |
| reappear/Attachment/weirdshock | 0 | 4 | 0.12 | 0:0.26 1:3.36 | 0:0.46 0.67:0.48 1:1 | #ffa245 | 0/4 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254147973 |
| reappear/Attachment/extremelybright | 0 | 4 | 0.06–0.12 | 0:0.5 1:6.52 | 0:0 0.65:0.07 1:1 | #ffa245 | 0/5 | 0 d5 | Box s-8/8  | 4x4 OneShot 1fps | 1 | -360–360 |  |  | 18254205521 |
| reappear/Attachment/Sparkflipx2 | 0 | 13 | 0.09–0.12 | 0:1.5 1:1.5 | 0 | #ffa245 | 0/4 | 13.99–27.98 d6.76 | Box s-80/80 VelPar | 4x4 OneShot 1fps | 1.65 | 90 | 0.4 |  | 13997926164 |
| reappear/Attachment/SmallweirdDotted | 0 | 15 | 0.15–0.2 | 0:0.91 0.08:0.65 0.13:0.97 0.36:0.51 0.41:1.08 0.62:0.48 0.68:1.17 0.72:0.57 0.77:0.43 0.82:0.85 0.84:0.36 0.87:0.5 0.89:0.23 0.92:0.51 0.94:0.23 0.95:0.45 0.96:0.16 0.98:0.34 0.99:0.2 1:0 | 0:1 0.1:0 1:0 | #ffa245 | 1/25 | 18.56–30.93 d6.5 | Box s-360/360  |  | 1 | -90–90 |  |  | 6766245698 |
| reappear/Attachment/rotblues | 0 | 35 | 0.21–0.33 | 0:0.29 1:0 | 0 | #ffa245 | 0/8 | 1.61–21.28 d5 | Box s-360/360  |  | 0 | -360–360 ω-300–300 |  |  | 18252909156 |
| reappear/Attachment/waa |  | 5 | 0.17–0.31 | 0:1.51 1:1.51 | 0 | #ffa245 | 0/4 | 10.2–30.09 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742185568 |
| reappear/Attachment/waa |  | 5 | 0.17–0.31 | 0:1.51 1:1.51 | 0 | #ffa245 | 0/4 | 10.2–20.39 d6.76 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 0.65 | 90 | 0.4 |  | 15742179465 |
| reappear/Attachment/DecFlare | 0 | 4 | 0.05 | 0:14.46 1:0 | 0 | #ffa245 | 1/1 | 0 | Box  |  | 2 | 0 ω140 |  |  | 12219197531 |
| reappear/Attachment/waa |  | 15 | 0.17–0.31 | 0:3.01 1:3.01 | 0 | #ffa245 | 0.3/10 | 11.62–35.43 d6.76 | Box s-120/120 VelPar | 4x4 OneShot 1fps | 1.6 | 90 | 0.3 |  | 13771592635 |
| reappear/Attachment/moving lightning | 0 | 7 | 0.11–0.32 | 3.86 | 0:0 0.1:0 0.1:1 0.1:0 0.47:0 0.48:1 0.48:0 0.81:0 0.81:1 0.81:0 1:0 | #ffa245 | 0/8 | 23.24–40.68 d7 | Box s-120/120  | 4x4 OneShot 30fps | 1.7 | -360–360 |  |  | 13390196434 |
| reappear/Attachment/ToonLightning | 0 | 7 | 0.12–0.17 | 3.38 | 0 | #ffa245 | 0.3/7 | 23.24–40.68 d7 | Box s-120/120  | 4x4 OneShot 32fps | 1.7 | -360–360 |  |  | 11861733639 |


## Trails (3)

| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |
|---|---|---|---|---|---|---|---|---|
| fx/trailsmnall/Trail | 0.35 | 0:0.77 1:0 | 0 | #ff9f5a | 0/5 | 0/0 |  m0 1 |  |
| fx/trail2/new2 | 0.3 | 1 | 0:0.37 1:1 | #ff9f5a | 0/4 | 0/0 |  m0 0.8 | 18227878318 |
| fx/trail2/new2 | 0.3 | 1 | 0:0.36 1:1 | #ff9f5a | 0/4 | 0/0 |  m0 0.8 | 18227822694 |

## Lights (5)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| LightAxes/appear/PointLight | PointLight | #ffbf70 | 14 | 24 | off |
| LightAxes/appearhandle/PointLight | PointLight | #ffbf70 | 14 | 24 | off |
| LightAxes/disappear/PointLight | PointLight | #ffba66 | 30 | 12 | on |
| RealAxe/fx/PointLight | PointLight | #ffb35c | 3 | 5 | on |
| LightAxes/reappear/PointLight | PointLight | #ffba66 | 30 | 12 | off |

## Other (65)

| path | class | info |
|---|---|---|
| Map/timetravelqueen/Decal | Decal | tex 18463327222 tr 0 face 5 uv  |
| Mat. Square/Part/Decal | Decal | tex 15397497354 tr 0 face 1 uv  |
| StarterPlayer/StarterCharacter/Head | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430070993 tex  size (1.2,1.2,1.2) tr 0 mat 256 |
| StarterCharacter/Head/face | Decal | tex 144080495  tr 0 face 5 uv  |
| StarterPlayer/StarterCharacter/LeftHand | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430070991 tex  size (0.7,0.27,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/RightHand | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430070997 tex  size (0.7,0.27,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/LeftLowerArm | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071005 tex  size (0.7,0.95,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/RightLowerArm | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071013 tex  size (0.7,0.95,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/LeftUpperArm | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071044 tex  size (0.7,1.05,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/RightUpperArm | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071041 tex  size (0.7,1.05,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/LeftFoot | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071039 tex  size (0.7,0.27,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/LeftLowerLeg | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071049 tex  size (0.7,1.07,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/UpperTorso | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071038 tex  size (1.4,1.44,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/LeftUpperLeg | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071065 tex  size (0.7,1.09,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/RightFoot | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071082 tex  size (0.7,0.27,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/RightLowerLeg | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071105 tex  size (0.7,1.07,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/LowerTorso | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071109 tex  size (1.4,0.36,0.85) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/RightUpperLeg | MeshPart | mesh https://assetdelivery.roblox.com/v1/asset/?id=7430071119 tex  size (0.7,1.09,0.85) tr 0 mat 256 |
| Animate/cheer/CheerAnim | Animation | id 507770677 |
| Animate/climb/ClimbAnim | Animation | id 507765644 |
| Animate/dance/Animation1 | Animation | id 507771019 |
| Animate/dance/Animation2 | Animation | id 507771955 |
| Animate/dance/Animation3 | Animation | id 507772104 |
| Animate/dance2/Animation1 | Animation | id 507776043 |
| Animate/dance2/Animation2 | Animation | id 507776720 |
| Animate/dance2/Animation3 | Animation | id 507776879 |
| Animate/dance3/Animation1 | Animation | id 507777268 |
| Animate/dance3/Animation2 | Animation | id 507777451 |
| Animate/dance3/Animation3 | Animation | id 507777623 |
| Animate/fall/FallAnim | Animation | id 507767968 |
| Animate/idle/Animation1 | Animation | id 507766388 |
| Animate/idle/Animation2 | Animation | id 507766666 |
| Animate/jump/JumpAnim | Animation | id 507765000 |
| Animate/laugh/LaughAnim | Animation | id 507770818 |
| Animate/point/PointAnim | Animation | id 507770453 |
| Animate/sit/SitAnim | Animation | id 2506281703 |
| Animate/toollunge/ToolLungeAnim | Animation | id 522638767 |
| Animate/toolnone/ToolNoneAnim | Animation | id 507768375 |
| Animate/toolslash/ToolSlashAnim | Animation | id 522635514 |
| Animate/wave/WaveAnim | Animation | id 507770239 |
| Animate/run/RunAnim | Animation | id 913376220 |
| Animate/swim/Swim | Animation | id 913384386 |
| Animate/swimidle/SwimIdle | Animation | id 913389285 |
| Animate/walk/WalkAnim | Animation | id 913402848 |
| Animate/mood/Animation1 | Animation | id 7715096377 |
| StarterCharacter/Accessory (Saber Hair)/Handle | MeshPart | mesh 15157037995 tex 15157038015 size (1.4,2.35,1.75) tr 0 mat 256 |
| StarterCharacter/Accessory (SaberFace)/Handle | MeshPart | mesh 15107920648 tex 15156909136 size (1.21,1.21,1.21) tr 0 mat 256 |
| StarterCharacter/Accessory (SaberArmor)/Handle | MeshPart | mesh 15157037940 tex 15157038090 size (1.43,1.52,1.11) tr 0 mat 256 |
| StarterCharacter/Accessory (Saber Skirt)/Handle | MeshPart | mesh 15161044598 tex 15161044828 size (2.72,1.92,2.45) tr 0 mat 256 |
| StarterPlayer/StarterCharacter/Excaliba | MeshPart | mesh 10271538561 tex  size (0.23,0.3,1.38) tr 0 mat 1088 |
| StarterCharacter/Excaliba/MeshPart | MeshPart | mesh 10271540363 tex  size (1.86,0.28,0.38) tr 0 mat 1088 |
| StarterCharacter/Excaliba/MeshPart | MeshPart | mesh 10271536699 tex  size (0.6,0.14,6.76) tr 0 mat 1088 |
| StarterCharacter/Excaliba/MeshPart | MeshPart | mesh 10271537800 tex  size (0.39,0.15,1.05) tr 0 mat 1088 |
| StarterCharacter/Excaliba/MeshPart | MeshPart | mesh 10271535602 tex  size (0.18,0.02,0.77) tr 0 mat 1088 |
| StarterCharacter/Excaliba/MeshPart | MeshPart | mesh 10271539290 tex  size (0.25,0.25,0.15) tr 0 mat 1088 |
| StarterCharacter/Excaliba/MeshPart | MeshPart | mesh 10271541397 tex  size (2.06,0.32,1.51) tr 0 mat 1088 |
| Assets/LightAxes/axe | Animation | id 18332809068 |
| LightAxes/RealAxe/Mesh | SpecialMesh | mesh 49846828  tex  type 5 scale (1.9,1.9,1.9) |
| Assets/LightAxes/lightningdash | Sound | id 18353051952 vol 6 speed 1 |
| Assets/LightAxes/spinaroundsonny | Sound | id 18353052282 vol 6 speed 1 |
| Assets/LightAxes/axestart | Sound | id 18353052586 vol 6 speed 1 |
| Assets/LightAxes/removal | Sound | id 18353051952 vol 2 speed 1 |
| Modules/KILOFUNCTIONS/ShockWindSmall | MeshPart | mesh 7424530006 tex  size (0.93,0.96,8.3) tr 0 mat 288 |
| Lighting/Bloom | BloomEffect | int 0.75 size 27 thr 0.8 |
| Lighting/ColorCorrection | ColorCorrectionEffect | br 0 con 0.15 sat 0.35 tint #ffffff |

