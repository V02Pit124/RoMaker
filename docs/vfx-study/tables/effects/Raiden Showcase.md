# Raiden Showcase — layer tables

Classes: {"Accessory":16,"AccessoryDescription":12,"AnimationController":1,"Animator":12,"AssetService":1,"Atmosphere":1,"Attachment":448,"AvatarAbilityRules":1,"AvatarAccessoryRules":1,"AvatarAnimationRules":1,"AvatarBodyRules":1,"AvatarClothingRules":1,"AvatarCollisionRules":1,"AvatarRules":1,"AvatarSettings":1,"Beam":48,"BloomEffect":1,"BlurEffect":1,"BodyColors":4,"BodyPartDescription":60,"BoolValue":130,"BubbleChatConfiguration":1,"CFrameValue":84057,"CSGDictionaryService":1,"Camera":1,"ChannelTabsConfiguration":1,"Chat":1,"ChatInputBarConfiguration":1,"ChatWindowConfiguration":1,"Clouds":1,"CollectionService":1,"Color3Value":14,"ColorCorrectionEffect":3,"Configuration":4,"ConfigureServerService":1,"ContextActionService":1,"CookiesService":1,"CylinderMesh":2,"DataStoreService":1,"Debris":1,"Decal":165,"DepthOfFieldEffect":1,"Folder":21414,"GamePassService":1,"GuidRegistryService":1,"HttpService":1,"Humanoid":12,"HumanoidDescription":10,"ImageLabel":1,"InsertService":1,"Instance":1,"IntValue":142,"Keyframe":9466,"KeyframeSequence":23,"Lighting":1,"LocalizationService":1,"LodDataService":1,"LuaWebService":1,"MaterialService":1,"MeshPart":8410,"Model":4263,"Motor6D":127,"NonReplicatedCSGDictionaryService":1,"NumberValue":239,"ObjectValue":26,"Packages":1,"Pants":11,"Part":23012,"ParticleEmitter":219,"PermissionsService":1,"PhysicsService":1,"PlayerEmulatorService":1,"Players":1,"PointLight":1,"Pose":59221,"ProximityPrompt":48,"ProximityPromptService":1,"ReplicatedFirst":1,"ReplicatedStorage":1,"Script":48,"ScriptService":1,"Seat":48,"Selection":1,"ServerScriptService":1,"ServerStorage":1,"ServiceVisibilityService":1,"Shirt":11,"Snap":14,"Sound":20,"SoundService":1,"SpecialMesh":134,"SpotLight":3510,"StarterCharacterScripts":1,"StarterGui":1,"StarterPack":1,"StarterPlayer":1,"StarterPlayerScripts":1,"StringValue":1217,"StudioData":1,"SunRaysEffect":1,"SurfaceAppearance":5829,"SurfaceGui":17,"SurfaceLight":31,"Teams":1,"TeleportService":1,"Terrain":1,"TestService":1,"TextChatService":1,"TextLabel":17,"Texture":2521,"TimerService":1,"TouchInputService":1,"Trail":9,"TweenService":1,"UGCAvatarService":1,"UICorner":1,"UIGradient":1,"UIPadding":1,"UnionOperation":60,"VRService":1,"Vector3Value":35,"VideoCaptureService":1,"VideoService":1,"VoiceChatService":1,"Weld":34113,"WeldConstraint":2,"Workspace":1}

Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture

## ParticleEmitters (219)

| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LightningSteps/Attachment/Thingy |  | 1 | 0.32 | 0:1 1:3.94 | 0:0 1:1 | #ffffff | 0/2 | 7.85 a(0,12.32,0) | Box VelPar | 4x4 OneShot 25.12fps | 0 | -50 |  |  | 101535472799928 |
| Attachment/Attachment/WindDown |  | 4 | 0.19–0.38 | 0:0 0.17:0.94 1:1.71 | 0:0 1:1 | #ffffff | 0/2 | 0 | Box s20/20 VelPerp |  | 0 | -360–360 |  |  | 101543208462261 |
| Attachment/Attachment/Wind2 |  | 4 | 0.19–0.38 | 0:0 0.17:0.94 1:1.71 | 0:0 1:1 | #ffffff | 0/2 | 0 | Box s20/20  |  | 0 | -360–360 |  |  | 101543208462261 |
| Attachment/Attachment/Lightning |  | 2 | 0.19–0.38 | 0:0 0.17:1.28 1:2.34 | 0:0 1:1 | #2a7bff | 1/15 | 0 | Box s20/20  | custom Loop 25.12fps | 0 | -360–360 |  |  | 86186431822396 |
| Kick/Impact/RingsVP |  | 5 | 0.22–0.43 | 0:12.95 1:25.9 | 0:0.79 1:1 | #ffffff | 0/1 | -7.15–0 | Box s10/10 VelPerp | custom Loop 22.08fps | 0 | -360–360 |  |  | 94861951141388 |
| Kick/Impact/WindOut1 |  | 5 | 0.22–0.43 | 0:12.95 1:25.9 | 0:0.51 1:1 | #ffffff | 0/2 | -7.15–0 | Box s10/10  | custom Loop 22.08fps | 0 | -360–360 |  |  | 89925372009251 |
| Kick/Impact/Flare1 |  | 5 | 0.43 | 0:12.95 1:25.9 | 0:0.7 1:1 | #ffffff | 0/2 | -7.15–0 | Box s10/10  | custom Loop 22.08fps | 0 | -360–360 |  |  | 92327462651780 |
| Kick/Impact/Impact1 |  | 10 | 0.05–0.1 | 0:37.3 1:0 | 0 | #ffffff | 0/5 | -10.29–-0.01 | Box s-360/360 VelPar | custom Loop 4fps | 0 | -360–360 | 1 |  | 13801456121 |
| Kick/Impact/Debris1 |  | 10 | 0.6–1.2 | 0:6.31 1:0 | 0 | #ffffff | 0/1 | 2.59–129.5 a(0,-129.5,0) | Box s90/90 VelPar | custom OneShot 16fps | 0 | -360–360 |  |  | 123861359432816 |
| Kick/Impact/Debris1 |  | 2 | 0.5 | 0:0 0.22:9.12 1:16.58 | 0 | #4c91ff | 1/50 | 0 | Box VelPar | custom OneShot 16fps | 0 | -360–360 |  |  | 86186431822396 |
| Kick/Impact/ParticleEmitter | 0.05 |  dur 0.6 | 0.14–0.27 | 6.99 | 0 | #418aff | 0/15 | 222.74 d1.48 | Box VelPar | custom OneShot 16fps | 0 | 90 | 0:0 1:3 | L | 88037510195812 |
| FinisherVFX/Kick/ParticleEmitter | 0.05 |  dur 0.6 | 0.05–0.1 | 0:1 1:9.63 | 0 | #418aff | 1/50 | 1–10 | Box  | custom Loop 16fps | 0 | -360–360 |  |  | 86186431822396 |
| FinisherVFX/Kick/ParticleEmitter | 0.05 |  dur 0.6 | 0.3–0.6 | 0:0 0.5:1.36 1:0 | 0 | #ffffff | 0/2 | 2.17–21.7 a(0,-108.5,0) | Box s90/90  | custom OneShot 16fps | 0 | -360–360 |  | L | 109395736062090 |
| FinisherVFX/Kick/ParticleEmitter | 0.05 |  dur 0.6 | 0.05–0.1 | 0:0 0.48:10 1:0 | 0 | #418aff | 0/15 | 1–500 d4 | Box VelPar | custom OneShot 16fps | 0 | 90 |  | L | 106985701441341 |
| FinisherVFX/Kick/ParticleEmitter | 0.05 |  dur 0.6 | 0.14–0.27 | 5 | 0 | #418aff | 0/5 | 0 d1.48 | Box VelPar | custom OneShot 16fps | 0 | 90 |  | L | 112363783718281 |
| FinisherVFX/Explosion/ParticleEmitter |  | 1 | 5.41–8.11 | 0:18.25 1:36.5 | 0 | #7a7a7a | 0/2 | 0.85–2.56 | Sphere s-360/360  | custom OneShot 110.69fps | 0 | -360–360 |  |  | 13368444414 |
| FinisherVFX/Explosion/ParticleEmitter |  | 1 | 5.41–8.11 | 0:18.25 1:36.5 | 0:0 1:1 | #7a7a7a | 0/2 | 0.85–2.56 | Sphere s-360/360  | custom OneShot 27.67fps | 0 | -360–360 |  |  | 11866794293 |
| Explosion/Attachment/ParticleEmitter |  | 1 | 3.13 | 0:27.99 1:55.97 | 0:0 1:1 | #d3411d→#4b4b4b | 0/25 | 0 | Sphere s-360/360  |  | 1 | 0 |  |  | 125872341901622 |
| Explosion/Attachment/ParticleEmitter |  | 5 | 3.13–4.69 | 0:14.6 1:29.2 | 0:0 1:1 | #d3411d→#000000 | 0/50 | 0–1.01 | Sphere s-360/360  | custom OneShot 23.68fps | 2 | -360–360 |  |  | 11964380207 |
| Explosion/Attachment/ParticleEmitter |  | 5 | 1.62–3.24 | 0:0 1:30.12 | 0:0 1:1 | #d3411d→#4b4b4b | 0/5 | 0–1.65 | Sphere s-360/360  | custom OneShot 16fps | 2 | -360–360 |  |  | 15483343964 |
| Explosion/Attachment/ParticleEmitter |  | 5 | 1.62–3.24 | 0:0.01 1:75.31 | 0:0 1:1 | #d3411d→#4b4b4b | 0/0 | 0–4.12 | Sphere s-360/360  | custom OneShot 16fps | 0 | -360–360 |  |  | 15483343964 |
| FinisherVFX/Explosion/ParticleEmitter |  | 1 | 1.56–2.34 | 0:15.37 1:30.75 | 0:0 1:1 | #cf592a | 0/15 | 3.94–7.87 | Sphere s-360/360  |  | 0 | -360–360 |  |  | 12362837503 |
| Explosion/Attachment/ParticleEmitter |  |  | 2.7 | 0:1.73 0.09:48.94 0.14:61.07 1:69.3 | 0:0 1:1 | #cf592a | 0/15 | 0 | Box  | custom Loop 23.68fps | 0 | 0 |  |  | 79272172165409 |
| FinisherVFX/Explosion/ParticleEmitter |  | 1 | 1–2 | 20 | 0 | #3369ff | 1/50 | 0 | Box s-360/360 VelPar | custom Loop 16fps | 5 | -360–360 |  |  | 86186431822396 |
| Part/Attachment/ParticleEmitter |  |  | 2 | 1 | 0 | #ff5d26 | 0/50 | 0 | Box  |  | 0 | 0 |  | L | 15267958329 |
| FinisherVFX/WindFinisher/2 |  |  | 1–2 | 5 | 0:0.96 1:1 | #ffffff | 1/5 | 0 a(0,20,100) | Box s-369/360  | custom Loop 16fps | 0 | -360–360 |  |  | 117571359644909 |
| MainImpactWall/11/Gr1 |  |  | 3 | 6 | 0:0 1:1 | #ffffff | -1/0 | 0 | Box VelPerp |  | 0 | 0 |  |  | 92875473712388 |
| MainImpactWall/11/Gr2 |  |  | 3 | 6 | 0:0 1:1 | #ffffff | -1/5 | 0 | Box VelPerp |  | 0 | 0 |  |  | 78777197785281 |
| MainImpactWall/1/ParticleEmitter |  | 3 | 0.1–0.2 | 0:0 1:10 | 0 | #ffffff | 0/1 | 0 | Box  |  | 5 | 0 |  |  | 13195681934 |
| MainImpactWall/1/ParticleEmitter |  | 5 | 0.05–0.1 | 0:30 1:0 | 0 | #ffffff | 0/50 | 0 | Box s-360/360  | custom OneShot 16fps | 5 | -360–360 |  |  | 10198439352 |
| MainImpactWall/1/ParticleEmitter |  | 3 | 0.1–0.2 | 0:0 1:10 | 0 | #ffffff | 0/1 | 0 | Box  | custom OneShot 16fps | 5 | 0 |  |  | 13990234027 |
| MainImpactWall/1/ParticleEmitter |  | 10 | 1–2 | 0:1 1:10 | 0:0.72 1:1 | #9a9a9a | 0/2 | 1–20 d3 | Box s0/360 VelPar | custom OneShot 16fps | 0 | 0 |  |  | 11858203067 |
| MainImpactWall/1/ParticleEmitter |  | 10 | 0.1–0.3 | 0:1 1:10 | 0 | #427eff | 1/50 | 1–20 d3 | Box s0/360  | custom OneShot 16fps | 2 | -360–360 |  |  | 86186431822396 |
| FinisherVFX/MainImpactWall/111 |  | 10 | 0.6–1.2 | 0:1 1:10 | 0:0.72 1:1 | #9a9a9a | 0/2 | 1–20 | Box s40/40 VelPar | custom OneShot 16fps | 0 | 0 |  |  | 11858203067 |
| FinisherVFX/MainImpactWall/1111 |  | 10 | 2–3 | 0:1 1:10 | 0:0 1:1 | #9a9a9a | 0/2 | 1–20 d5 | Box s40/40 VelPar | custom OneShot 64fps | 0 | 0 |  |  | 11355872735 |
| Kicks/2to4/ParticleEmitter |  | 3 | 0.06–0.12 | 0:0 1:6.2 | 0 | #ffffff | 0/1 | 0 | Box s-360/360 VelPar |  | 5 | 0 |  |  | 13195681934 |
| Kicks/2to4/ParticleEmitter |  | 3 | 0.06–0.12 | 0:0 1:6.2 | 0 | #ffffff | 0/1 | 0 | Box s-360/360 VelPar | custom OneShot 25.92fps | 5 | 0 |  |  | 13990234027 |
| Kicks/2to4/ParticleEmitter |  | 5 | 0.03–0.06 | 0:18.6 1:0 | 0 | #ffffff | 0/50 | 0 | Box s-360/360 VelPar | custom OneShot 25.92fps | 5 | -360–360 |  |  | 10198439352 |
| Kicks/2to4/ParticleEmitter |  | 10 | 0.06–0.19 | 0:0.62 1:6.2 | 0 | #427eff | 1/50 | 1–20.09 d4.86 | Box s-360/360 VelPar | custom OneShot 25.92fps | 2 | -360–360 |  |  | 86186431822396 |
| Kicks/2to4/ParticleEmitter |  | 10 | 0.62–1.23 | 0:0.62 1:6.2 | 0:0.72 1:1 | #9a9a9a | 0/2 | 1–20.09 d4.86 | Box s-360/360 VelPar | custom OneShot 25.92fps | 0 | 0 |  |  | 11858203067 |
| SlashHalf/Attachment/ParticleEmitter |  |  | 0.5 | 5 | 0 | #3866ff | 0/50 | 0 | Box  | custom OneShot 16fps | 2 | -45 |  |  | 119373840389661 |
| SlashHalf/Attachment/ParticleEmitter |  |  | 0.3 | 5 | 0 | #3866ff | 0/50 | 0 | Box  | custom OneShot 16fps | 2 | 0 | 0:0 1:-3 |  | 13771935078 |
| SlashHalf/Attachment/ParticleEmitter |  |  | 1 | 2.25 | 0:0 1:1 | #3866ff | 0/50 | 0 | Box  | custom OneShot 64fps | 2 | 0 | -1 |  | 79272172165409 |
| SlashHalf/Attachment/ParticleEmitter |  | 10 | 0.05 | 0:10 1:0 | 0:0 1:1 | #3866ff | 0/50 | 0 | Box s-360/360 VelPar |  | 2 | 0 |  |  | 137638481942283 |
| FinisherVFX/SlashHalf/ParticleEmitter |  | 4 | 0.6–1.2 | 0:0.99 1:3.1 | 0 | #990101 | 0/1 | 0.99–29.72 d2 | Box  | custom Loop 16fps | 0 | -360–360 |  |  | 16866058024 |
| FinisherVFX/SlashHalf/ParticleEmitter |  | 4 | 0.6–1.2 | 0:0.99 1:3.1 | 0 | #990101 | 0/1 | 0.99–29.72 d2 | Box  | custom Loop 64fps | 0 | 0 | 0:0 1:-3 |  | 16865991773 |
| WindKickUp1/Attachment/ParticleEmitter |  | 3 | 0.3–0.6 | 0:0 0.08:4.63 0.15:7.63 1:10 | 0:0 1:1 | #ffffff | 0/1 | 1–2 d5 | Box s10/10 VelPerp | custom OneShot 16fps | 0 | -360–360 |  |  | 86398684443004 |
| WindKickUp1/Attachment/ParticleEmitter |  | 3 | 0.3–0.6 | 0:0 0.08:1.71 0.15:2.82 1:3.7 | 0:0 1:1 | #ffffff | 0/1 | 0.37–0.74 d5 | Box s10/10 VelPerp |  | 0 | -360–360 |  |  | 8047533775 |
| WindKickUp1/Attachment/ParticleEmitter |  | 15 | 0.3–0.6 | 0:0 1:3.75 | 0:0 1:1 | #ffffff | 0/1 | 3–45 d5 | Box s0/360 VelPar |  | 0 | -360–360 |  |  | 387288028 |
| WindKickUp1/Attachment/ParticleEmitter |  | 1 | 0.3–0.6 | 0:0 0.08:1.71 0.15:2.82 1:3.7 | 0:0 1:1 | #ffffff | 0/1 | 0.37–0.74 d5 | Box s10/10  | custom OneShot 16fps | 5 | -360–360 |  |  | 103728496037926 |
| Head/Eye/Star |  |  | 0.5 | 1 | 0 | #ff3131 | 0/50 | 0.03 | Box  | 4x4 OneShot 1fps | 2 | 0 | 0:3 1:-3 | L | 70650295042006 |
| Head/Eye/Flare |  |  | 0.5 | 0:0 1:2.75 | 0:1 0.5:0 1:1 | #ff3131 | 1/50 | 0 | Box  | 8x8 OneShot 1fps | 2 | 145 |  | L | 72766370524616 |
| Head/Eye/Blurry Horizontal Flare | 0.05 |  | 2.6 | 0:0 0.1:2.31 1:3 | 0 | #ff3131 | 0/50 | 0.03 | Box  |  | 5 | 0 |  | L | 103854278038347 |
| Head/BreatheOut/1 |  | 4 | 0.3–0.6 | 0:0 1:1 | 0:1 0.5:0.68 1:1 | #ffffff | 0/5 | 1–10 | Box s30/30  | 4x4 OneShot 1fps | 0 | 150–180 |  |  | 101535472799928 |
| katlel7meer/Left Leg/ParticleEmitter |  | rate 30 | 0.05–0.1 | 1 | 0 | #3078ff | 1/50 | 0.01 | Box  | custom Loop 16fps | 0.3 | -360–360 |  |  | 86186431822396 |
| katlel7meer/Right Leg/Glowing Lightning Shock 8x8 |  | 10 | 0.05 | 1 | 0 | #3183ff | 1/50 | 0 | Box  | custom Loop 64fps | 1 | 0 |  |  | 120345380857184 |
| katlel7meer/Right Leg/ParticleEmitter |  | rate 30 | 0.05–0.1 | 1 | 0 | #3078ff | 1/50 | 0.01 | Box  | custom Loop 16fps | 0.3 | -360–360 |  |  | 86186431822396 |
| MesheHandle/1/ImpactSheethe |  | 5 | 0.05–0.1 | 0:0 1:3.9 | 0 | #ff3232 | 0/50 | 0 | Box s-360/360 VelPar | 4x4 OneShot 1fps | 2 | -360–360 | 1 |  | 12800352216 |
| MesheHandle/1/Star1 |  |  | 0.05 | 1 | 0 | #ff3131 | 0/500 | 0 | Box  | 4x4 OneShot 1fps | 2 | 0 | 0:3 1:-3 |  | 16940423887 |
| FlashStealth/Attachment/ParticleEmitter |  |  | 0.12 | 3 | 0 | #ff3131 | 0/50 | 0 | Box VelPar | custom OneShot 27.36fps | 0 | -45 |  | L | 118331368549029 |
| Attachment/Attachment/ParticleEmitter | 0.029239766081871343 |  | 0.29 | 0:0 1:2.4 | 0 | #ff3131 | 1/50 | 0 | Box  | custom OneShot 27.36fps | 5 | 0 |  | L | 17062491705 |
| katana/MesheBlade/Lightning2 |  | rate 30 | 0.05–0.1 | 0.46 | 0 | #ff3232 | 1/50 | 0 | Box VelPar | 4x4 OneShot 1fps | 1 | 0 | -1 | L | 100769589581570 |
| katana/MesheBlade/Lightning1 |  | rate 30 | 0.05–0.1 | 0.3 | 0 | #ff3131 | 1/50 | 0 | Box  | 4x4 OneShot 1fps | 1 | -360–360 |  | L | 86661686280797 |
| katana/MesheBlade/B1 |  | 5 | 0.6–1.2 | 0:0 1:1 | 0 | #7f1313 | 0/1 | 2 a(0,-20,0) | Box  | custom OneShot 16fps | 0 | -360–360 |  | L | 16866058024 |
| CameraPart/Flare1/ParticleEmitter |  |  | 1 | 1.17 | 0:1 0.5:0.83 1:1 | #ffffff | 0/0 | 0 | Box  | 4x4 OneShot 1fps | 0 | 0 | 0:3 0.5:-3 1:3 | L | 110843585988768 |
| CameraPart/IntroFlares/RedHeliLight |  |  | 1 | 0.3 | 0.5 | #ff0000 | 1/1 | 0 | Box  |  | 0 | 0 |  | L | 15022616392 |
| CameraPart/IntroFlares/Flare1 |  |  | 1 | 1 | 0.6 | #ffffff | 0/1 | 0 | Box  |  | 0 | 0 |  | L | 124535207786292 |
| Head/Attachment/1 |  |  | 2 | 0:0 1:18 | 0 | #900f0f | 0/1 | -0.3 d5 | Box VelPerp | custom OneShot 16fps | 0.03 | 0 |  |  | 16866197366 |
| Torso/B/1 |  |  | 0.3–0.6 | 0:0 1:3.69 | 0 | #900f0f | 0/1 | 8.6 | Box s10/10 VelPar | custom OneShot 16fps | 0 | 0 |  |  | 114513472950290 |
| Torso/B/2 |  |  | 0.3–0.6 | 0:0.3 1:3.69 | 0 | #900f0f | 0/1 | 5 | Box s30/30 VelPar | custom OneShot 16fps | 0 | 0 |  |  | 96225392238861 |
| Torso/B/3 |  |  | 0.6–1.2 | 0:0.19 1:0 | 0 | #900e0e | 0/1 | 30 d5 a(0,-100,0) | Box s50/50 VelPar | custom OneShot 16fps | 0 | 0 |  |  | 16866197366 |
| Torso/B/B4 |  | 2 | 0.3–0.6 | 0:0.63 1:2.09 | 0:0 1:1 | #900e0e | 0/1 | 0 | Box s10/10  | custom Loop 16fps | 1 | -360–360 |  |  | 16865869553 |
| Torso/B/B5 |  | 2 | 1 | 0:0.63 1:2.09 | 0:0 1:1 | #900e0e | 0/1 | 0 | Box s10/10  | custom Loop 16fps | 1 | -360–360 |  |  | 16866008294 |
| OutroVFX/WinDebrisUp/GustStreaks |  | 3 | 0.2–0.6 | 0:1 1:9.56 | 0:0.81 1:1 | #ffffff | 0/2 | 1–5 | Box  | 4x4 OneShot 1fps | 0 | -130 | 1 |  | 101535472799928 |
| OutroVFX/WinDebrisUp/GustOut |  | 3 | 0.2–0.6 | 0:1 1:9.56 | 0:0.81 1:1 | #ffffff | 0/2 | 1 | Box  | 2x2 OneShot 1fps | 0 | -30–100 |  |  | 14006737380 |
| OutroVFX/WinDebrisUp/Debris |  | 10 | 0.2–0.6 | 0:0.3 1:0 | 0:0.81 1:1 | #ffffff | 0/2 | 1–50 a(0,30,0) | Box  | 4x4 OneShot 1fps | 0 | -360–360 |  |  | 15553173363 |
| OutroVFX/WindOutro/Wind15 |  |  | 1–2 | 0:0 0.47:4.38 1:0 | 0:1 0.5:0.66 1:1 | #ffffff | 0/2 | -200–-20 | Box  | custom Loop 16fps | 0 | 90 | 0:0 1:3 |  | 101535472799928 |
| WindAr/Attachment/Smoked Crescent |  | 1 | 0.3–0.7 | 0:0 1:10 | 0:0 1:1 | #989898 | 0/5 | 0 | Box VelPar | custom Loop 64fps | 0 | 0 ω-360 |  |  | 16511002856 |
| WindAr/Attachment/Blurry Crescent Water |  | 1 | 0.3–0.7 | 0:0 1:10 | 0:0 1:1 | #989898 | 0/5 | 0 | Box VelPar | custom Loop 16fps | 0 | 0 ω-360 |  |  | 118490842148615 |
| Explosion/Attachment/ParticleEmitter |  |  | 3 | 20 | 0:0 1:1 | #565656 | 0/1 | 0 | Box VelPerp |  | 0 | 180 |  |  | 70743228513511 |
| Explosion/Attachment/ParticleEmitter |  |  | 3 | 20 | 0:0 1:1 | #565656 | 0/1 | 0 | Box VelPerp |  | 0 | 180 |  |  | 135424367934998 |
| Explosion/Attachment/ParticleEmitter |  | 15 | 0.05–0.1 | 0:10 1:0 | 0:0 0.1:0.75 1:1 | #565656 | 0/50 | 0 d3 | Box s-360/360  | custom Loop 16fps | 1 | -360–360 | 1 |  | 101995042384072 |
| IntroVFX/Explosion/ParticleEmitter |  | 15 | 1.2–3 | 0:3 1:30 | 0:0 1:1 | #565656 | 0/1 | 3–90 d3 | Box s90/90  | custom Loop 16fps | 5 | -360–360 |  |  | 16172858603 |
| IntroVFX/Explosion/ParticleEmitter |  | 15 | 1.2–3 | 0:3 1:30 | 0:0 1:1 | #565656 | 0/1 | 3–90 d3 | Box s90/90  | custom Loop 64fps | 5 | -360–360 |  |  | 16503813045 |
| IntroVFX/Explosion/ParticleEmitter |  | 15 | 1.2–3 | 0:3 1:30 | 0:0 1:1 | #565656 | 0/1 | 3–90 d3 | Box s0/360  | custom Loop 16fps | 5 | 0 |  |  | 16867371255 |
| IntroVFX/Explosion/ParticleEmitter |  | 3 | 1.2–3 | 5 | 0:0 1:1 | #396eff | 0/50 | 0 d3 | Box s0/360  | custom Loop 16fps | 5 | 0 |  |  | 86186431822396 |
| IntroVFX/WindOutro/Wind15 |  |  | 1–2 | 10 | 0:1 0.5:0.66 1:1 | #ffffff | 0/2 | -200–-20 | Box  | custom Loop 16fps | 0 | 90 | 0:0 1:3 |  | 101535472799928 |
| Lens/Main/1 |  |  | 0.5 | 3 | 0 | #2e77ff | 0/5 | 0 | Box VelPerp |  | 0 | 0 |  | L | 17211298816 |
| Lens/Main/11 |  |  | 0.5 | 1 | 0 | #ffffff | 0/5 | 0 | Box VelPerp |  | 0 | 0 |  | L | 17211298816 |
| IntroVFX/GOingDown/ParticleEmitter |  |  dur 0.3 | 0.05–0.1 | 0:0 0.5:10.58 1:0 | 0 | #000000 | 0/5 | -558 | Box VelPar | 4x4 OneShot 1fps | 0 | 90 | 0:0 1:2.48 |  | 101791727556836 |
| IntroVFX/GOingDown/ParticleEmitter |  |  dur 0.3 | 0.05–0.1 | 0:0 0.5:5.69 1:0 | 0 | #ffffff | 0/5 | -300 | Box VelPar | 8x8 OneShot 1fps | 0 | 90 | 0:1 1:3 |  | 118270327379340 |
| GOingDown/Attachment/ParticleEmitter |  |  | 1 | 5 | 0 | #ffffff | 0/5 | 0 | Box  | 4x4 OneShot 1fps | 0 | -35 |  | L | 13189667061 |
| GOingDown/Attachment/ParticleEmitter |  |  | 0.1–0.3 | 0:0 1:7.69 | 0:0 1:1 | #ffffff | 0/5 | 0 | Box VelPar |  | 0 | -360–360 |  | L | 14128173698 |
| GOingDown/Attachment/ParticleEmitter |  |  | 1 | 0:30 1:0 | 0:1 0.5:0.89 1:1 | #ffffff | 0/5 | -50 | Box s10/10 VelPar | 4x4 OneShot 1fps | 0 | 0 |  | L | 104126074213264 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| Cherry Blossom M/flower particles/ParticleEmitter |  | rate 6 | 10 | 0:0.69 1:0.37 | 0:0 0.17:0.08 0.35:0.15 0.6:0.26 0.8:0.34 0.95:0.4 1:0.43 | #ffffff | 0.1/1 | 5 | Box s10/10  |  | 0 | 40–50 ω10–15 |  |  | 243160943 |
| city/Part/ParticleEmitter |  | 5 | 2–3 | 0:7.9 1:15.8 | 0 | #7a7a7a | 0/2 | 1–3 | Sphere s-360/360  | custom OneShot 299.17fps | 0 | -360–360 |  |  | 13368444414 |
| city/Part/ParticleEmitter |  | 5 | 2–3 | 0:7.9 1:15.8 | 0:0 1:1 | #7a7a7a | 0/2 | 1–3 | Sphere s-360/360  | custom OneShot 74.79fps | 0 | -360–360 |  |  | 11866794293 |
| Part/Attachment/ParticleEmitter |  | 1 | 1.16 | 0:12.12 1:24.23 | 0:0 1:1 | #d3411d | 0/25 | 0 | Sphere s-360/360 VelPar |  | 1 | 0 |  |  | 125872341901622 |
| Part/Attachment/ParticleEmitter |  | 5 | 1.16–1.73 | 0:6.32 1:12.64 | 0:0 1:1 | #d3411d | 1/25 | 0–1.18 | Sphere s-360/360 VelPar | custom OneShot 18.83fps | 2 | -360–360 |  |  | 11866794293 |
| Part/Attachment/ParticleEmitter |  | 5 | 1.16–1.73 | 0:0 1:8 | 0:0 1:1 | #d3411d | 1/25 | 0–1.18 | Sphere s-360/360 VelPar | custom OneShot 18.83fps | 2 | -360–360 |  |  | 13828988163 |
| city/Part/ParticleEmitter |  | 5 | 0.58–0.87 | 0:6.65 1:13.31 | 0 | #cf592a | 0/15 | 4.6–9.21 | Sphere s-360/360 VelPar | custom OneShot 11.84fps | 0 | -360–360 |  |  | 11845281419 |
| Part/Attachment/ParticleEmitter |  |  | 1 | 0:0.75 0.09:21.19 0.14:26.44 1:30 | 0:0 1:1 | #cf592a | 0/15 | 0 | Box  | custom Loop 64fps | 0 | 0 |  |  | 79272172165409 |
| Debris/Part/ParticleEmitter |  |  | 2 | 1 | 0 | #ff571f | 0/500 | 0 | Box  | custom Loop 16fps | 0 | 0 |  | L | 13189667061 |
| Head/B/ParticleEmitter |  |  | 1 | 3 | 0 | #a81717 | 0/1 | 0 | Box  | custom OneShot 16fps | 0.6 | 0 |  |  | 96225392238861 |
| Attachment/Attachment/WindDown |  | 4 | 0.3–0.7 | 0:0 0.17:0.6 1:1.09 | 0:0 1:1 | #ffffff | 0/2 | 0 a(0,0,64) | Box s20/20 VelPerp |  | 0 | -360–360 |  |  | 101543208462261 |
| Attachment/Attachment/Wind2 |  | 4 | 0.3–0.7 | 0:0 0.17:0.6 1:1.09 | 0:0 1:1 | #ffffff | 0/2 | 0 a(0,0,64) | Box s20/20  |  | 0 | -360–360 |  |  | 101543208462261 |
| Attachment/Attachment/Lightning |  | 2 | 0.3–0.7 | 0:0 0.17:0.82 1:1.5 | 0:0 1:1 | #2a7bff | 1/15 | 0 a(0,0,64) | Box s20/20  | custom Loop 25.12fps | 0 | -360–360 |  |  | 86186431822396 |
| LightningSteps/Attachment/Thingy |  | 1 | 0.3–0.7 | 0:0.64 1:2.52 | 0:0 1:1 | #ffffff | 0/2 | 5.02 a(0,7.89,64) | Box VelPar | 4x4 OneShot 25.12fps | 0 | -50 |  |  | 101535472799928 |


## Beams (48)

| path | delay dur | width | curve | seg | transp | colour | LE/Br | texture len/mode/speed | face Z | texture |
|---|---|---|---|---|---|---|---|---|---|---|
| Front/F1/1 |   | 5→10 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #57aeff | 1/15 | 1 m0 v3 |  0 | 118741503383946 |
| Front/F1/2 |   | 2→20 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #3978ff | 0/0 | 0.5 m0 v3 |  0 | 118741503383946 |
| Front/F2/1 |   | 5→10 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #57aeff | 1/15 | 1 m0 v3 |  0 | 118741503383946 |
| Front/F2/2 |   | 2→20 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #3978ff | 0/0 | 0.5 m0 v3 |  0 | 118741503383946 |
| Front/F3/1 |   | 5→10 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #57aeff | 1/15 | 1 m0 v3 |  0 | 118741503383946 |
| Front/F3/2 |   | 2→20 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #3978ff | 0/0 | 0.5 m0 v3 |  0 | 118741503383946 |
| Front/B4/1 |   | 5→10 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #57aeff | 1/15 | 1 m0 v3 |  0 | 118741503383946 |
| Front/B4/2 |   | 2→20 | 3/0 | 10 | 0:1 0.2:0.75 0.8:0.51 1:1 | #3978ff | 0/0 | 0.5 m0 v3 |  0 | 118741503383946 |
| F1/1/Beam |   | 100→100 | 0/0 | 10 | 0:1 0.51:0.64 1:1 | #ffffff | 0/2 | 1 m0 v1 |  0.1 | 13703813488 |
| F2/1/Beam |   | 100→100 | 0/0 | 10 | 0:1 0.51:0.64 1:1 | #ffffff | 0/2 | 1 m0 v1 |  0.1 | 13703813488 |
| 1/Attachment/BeamWide Spiked smoke |   | 0.5→0.5 | 0/0 | 10 | 0:1 0.5:0.39 1:1 | #ffffff | 0/5 | 1 m0 v2 |  -0.99 | 18762827354 |
| 1/Attachment/1 |   | 2→2 | 0/0 | 10 | 0 | #ff3b3b | 0/0 | 1 m0 v2 |  -1 | 16892471050 |
| 2/Attachment/BeamWide Spiked smoke |   | 0.5→0.5 | 0/0 | 10 | 0:1 0.5:0.39 1:1 | #ffffff | 0/5 | 1 m0 v2 |  -0.99 | 18762827354 |
| 2/Attachment/1 |   | 1→1 | 0/0 | 10 | 0 | #ff3b3b | 0/0 | 1 m0 v2 |  -1 | 16892471050 |
| 1/Attachment/BeamSmoke beam 3 |   | 1→1 | 0/0 | 10 | 0:1 0.5:0.77 1:1 | #ffffff | 0/15 | 1 m0 v0.5 |  -0.99 | 12823611043 |
| 2/Attachment/BeamSmoke beam 3 |   | 1→1 | 0/0 | 10 | 0:1 0.5:0.77 1:1 | #ffffff | 0/15 | 1 m0 v0.5 |  -0.99 | 12823611043 |
| 1/Attachment/B1 |   | 0.1→0.1 | 0/0 | 10 | 0 | #2a7bff | 0/0 | 1 m0 v3 |  0 | 14050984567 |
| 1/Attachment/C1 |   | 0.2→0.2 | 0/0 | 10 | 0 | #4193ff | 0/5 | 4 m0 v3 |  0 | 14050984567 |
| 2/Attachment/B2 |   | 0.1→0.1 | 0/0 | 10 | 0 | #2b7cff | 0/0 | 1 m0 v3 |  0 | 14050984567 |
| 2/Attachment/C2 |   | 0.2→0.2 | 0/0 | 10 | 0 | #4193ff | 0/5 | 4 m0 v3 |  0 | 14050984567 |
| 1/Attachment/B3 |   | 0.1→0.1 | 0/0 | 10 | 0 | #2a7bff | 0/0 | 1 m0 v5 |  0 | 14050984567 |
| 1/Attachment/C3 |   | 0.2→0.2 | 0/0 | 10 | 0 | #4193ff | 0/5 | 4 m0 v5 |  0 | 14050984567 |
| 2/Attachment/B4 |   | 0.1→0.1 | 0/0 | 10 | 0 | #2b7cff | 0/0 | 1 m0 v5 |  0 | 14050984567 |
| 2/Attachment/C4 |   | 0.2→0.2 | 0/0 | 10 | 0 | #4193ff | 0/5 | 4 m0 v5 |  0 | 14050984567 |
| 1/Attachment/1 |   | 0.1→0.1 | 0/0 | 10 | 0 | #ffffff | 0/0 | 1 m0 v10 |  0 | 6091474388 |
| 1/Attachment/2 |   | 0.1→0.1 | 0/0 | 10 | 0 | #ffffff | 0/6 | 1 m0 v10 |  0 | 5830549480 |
| 2/Attachment/1 |   | 0.1→0.1 | 0/0 | 10 | 0 | #ffffff | 0/0 | 1 m0 v10 |  0 | 6091474388 |
| 2/Attachment/2 |   | 0.1→0.1 | 0/0 | 10 | 0 | #ffffff | 0/6 | 1 m0 v10 |  0 | 5830549480 |
| Folder/R1/BeamSmoke beam |   | 30→30 | 10/-10 | 50 | 0:1 0.5:0.62 1:1 | #ffffff | 0/2 | 0.2 m0 v0.1 | F 0 | 15253860988 |
| Folder/Attachment/BeamSmoke beam |   | 200→200 | 0/0 | 10 | 0:1 0.5:0.78 1:1 | #ffffff | 0/2 | 0.1 m0 v0.1 |  0 | 15253860988 |
| Folder/R1/BeamSmoke beam |   | 30→30 | 10/-10 | 50 | 0:1 0.5:0.62 1:1 | #ffffff | 0/2 | 0.2 m0 v0.1 | F 0 | 15253860988 |
| Folder/Attachment/BeamSmoke beam |   | 200→200 | 0/0 | 10 | 0:1 0.5:0.78 1:1 | #ffffff | 0/2 | 0.1 m0 v0.1 |  0 | 15253860988 |
| Folder/Down2/1 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #ffffff | 1/1 | 1 m0 v2 |  0 | 106876997672794 |
| Folder/Down2/2 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #a3a3a3 | 0/0.2 | 0.5 m0 v2 | F 0 | 12823611043 |
| Folder/Down1/1 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #ffffff | 1/1 | 1 m0 v2 |  0 | 106876997672794 |
| Folder/Down1/2 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #a3a3a3 | 0/0.2 | 0.5 m0 v2 | F 0 | 12823611043 |
| Folder/Down4/1 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #ffffff | 1/1 | 1 m0 v2 |  0 | 106876997672794 |
| Folder/Down4/2 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #a3a3a3 | 0/0.2 | 0.5 m0 v2 | F 0 | 12823611043 |
| Folder/Down3/1 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #ffffff | 1/1 | 1 m0 v2 |  0 | 106876997672794 |
| Folder/Down3/2 |   | 0→60 | 10/0 | 30 | 0:1 0.49:0.52 1:1 | #a3a3a3 | 0/0.2 | 0.5 m0 v2 | F 0 | 12823611043 |
| Window_Lights/WindowLight_Fake/Beam |   | 5→5 | 0/1 | 5 | 0.5 | #ff9c45 | 1/3.5 | 10 m2 v0 |  0 | 11096061102 |
| Window_Lights/WindowLight_Fake/Beam |   | 5→5 | 0/1 | 5 | 0.5 | #ff9c45 | 1/3.5 | 10 m2 v0 |  0 | 11096061102 |
| Window_Lights/WindowLight_Fake/Beam |   | 5→5 | 0/1 | 5 | 0.5 | #ff9c45 | 1/3.5 | 10 m2 v0 |  0 | 11096061102 |
| Window_Lights/WindowLight_Fake/Beam |   | 5→5 | 0/1 | 5 | 0.5 | #ff9c45 | 1/3.5 | 10 m2 v0 |  0 | 11096061102 |
| Window_Lights/WindowLight_Fake/Beam |   | 5→5 | 0/1 | 5 | 0.5 | #ff9c45 | 1/3.5 | 10 m2 v0 |  0 | 11096061102 |
| Window_Lights/WindowLight_Fake/Beam |   | 5→5 | 0/1 | 5 | 0.5 | #ff9c45 | 1/3.5 | 10 m2 v0 |  0 | 11096061102 |
| WindIntro/WindL/1 |   | 50→50 | 0/0 | 10 | 0:1 0.5:0.61 1:1 | #ffffff | 0/0 | 0.1 m0 v1 |  0 | 13580357222 |
| WindIntro/WindL/2 |   | 50→50 | 0/0 | 10 | 0:1 0.5:0.61 1:1 | #ffffff | 0/1 | 0.1 m0 v1 |  0 | 12251461261 |

## Trails (9)

| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |
|---|---|---|---|---|---|---|---|---|
| Attachment/Attachment/Trail | 0.5 | 0:1 1:0 | 0 | #ff5d26 | 1/5 | 0.1/0 |  m0 1 |  |
| Attachment/Attachment/Trail | 1 | 0:1 1:0 | 0 | #838383 | 0/1 | 0.1/0 | F m0 1 | 12251461261 |
| TrailStealth/Attachment/Trail | 1 | 0:1 1:0 | 0:0.75 1:1 | #ffffff | 0/5 | 0/0 |  m0 1 | 13526884654 |
| LegTrailsFinisher/Attachment/Trail | 0.4 | 0:1 1:0 | 0:0.73 1:1 | #ffffff | 0/15 | 0/0 |  m0 1 | 13315699616 |
| TrailStealth/Attachment/Trail | 1 | 0:1 1:0 | 0:0.75 1:1 | #ffffff | 0/5 | 0/0 |  m0 1 | 13526884654 |
| Folder/trail smear (move object around)/Trail | 0.1 | 1 | 0 | #000000 | 0/1 | 0.1/0 |  m0 1 | 7953178806 |
| Folder/double trail smear (move object around)/Trail | 0.1 | 1 | 0 | #000000 | 0/1 | 0.1/0 |  m0 1 | 7953178806 |
| Folder/double trail smear (move object around)/Trail | 0.1 | 1 | 0 | #000000 | 0/1 | 0.1/0 |  m0 1 | 7953178806 |
| Attachment/Attachment/Trail | 0.3 | 0:1 1:0 | 0.5 | #ff571f | 1/5 | 0.1/0 | F m0 1 |  |

## Lights (3542)

| path | class | colour | brightness | range | enabled |
|---|---|---|---|---|---|
| Workspace/Terrain/SpotLight | SpotLight | #ead5ff | 10.88 | 16 | on |
| Model/s/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/s/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/s/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |
| Model/Part/SpotLight | SpotLight | #ffffff | 5 | 60 | on |

## Other (8733)

| path | class | info |
|---|---|---|
| katlel7meer/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| katlel7meer/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| katlel7meer/Torso/roblox | Decal | tex  tr 0 face 5 uv 1x1 |
| katlel7meer/Accessory (r7Accessory)/Handle | MeshPart | mesh 140588449332029 tex 76970481919380 size (1.6,1.68,1.81) tr 0 mat 256 |
| katlel7meer/Accessory (Front)/Handle | MeshPart | mesh 102457416026946 tex 113146470405087 size (2.17,1.14,1.21) tr 0 mat 256 |
| katlel7meer/Accessory (defaultAccessory)/Handle | MeshPart | mesh 117002497006461 tex 101169387470918 size (0.53,0.76,0.93) tr 0 mat 256 |
| katlel7meer/Accessory (sword)/Handle | MeshPart | mesh 116448278419452 tex 82090096566695 size (4.12,4.91,1.39) tr 0 mat 256 |
| Murasama/katana/Meshes/murasama1 | MeshPart | mesh 9041840988 tex 9041841079 size (0.15,0.36,1.4) tr 0 mat 1088 |
| Murasama/katana/MesheHandle | MeshPart | mesh 9041841270 tex 9041841375 size (0.17,0.4,1.37) tr 0 mat 1088 |
| Murasama/katana/Meshes/murasama4 | MeshPart | mesh 9041841628 tex 9041841707 size (0.04,0.05,0.37) tr 0 mat 1088 |
| Murasama/katana/Meshes/murasama5 | MeshPart | mesh 9041841916 tex 9041842084 size (0.48,0.49,0.21) tr 0 mat 1088 |
| Murasama/katana/MesheBlade | MeshPart | mesh 9041851054 tex 9041851160 size (0.03,0.36,4.91) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama10 | MeshPart | mesh 9041843372 tex 9041843496 size (0.03,0.19,0.08) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama11 | MeshPart | mesh 9041843641 tex 9041843728 size (0.09,0.15,0.42) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama12 | MeshPart | mesh 9041843815 tex 9041843893 size (0.02,0.09,0.16) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama13 | MeshPart | mesh 9041843989 tex 9041844065 size (0.14,0.51,0.44) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama14 | MeshPart | mesh 9041844198 tex 9041844305 size (0.15,0.45,2.77) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama6 | MeshPart | mesh 9041842309 tex 9041842394 size (0.33,0.64,2.4) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama7 | MeshPart | mesh 9041842509 tex 9041842630 size (0.37,0.76,2.24) tr 0 mat 1088 |
| Sheath/sheeath/Meshes/murasama8 | MeshPart | mesh 9041842804 tex 9041842913 size (0.23,0.34,0.7) tr 0 mat 1088 |
| Model/1/1 | MeshPart | mesh 125136558186226 tex 80087460058884 size (0.63,0.78,0.58) tr 0 mat 256 |
| Model/2/2 | MeshPart | mesh 123083213755626 tex 80087460058884 size (0.34,0.83,0.84) tr 0 mat 256 |
| Model/3/default | MeshPart | mesh 138332159767015 tex 80087460058884 size (0.37,0.29,0.81) tr 0 mat 256 |
| Model/3/default | MeshPart | mesh 130493992298386 tex 80087460058884 size (0.63,0.37,1.14) tr 0 mat 256 |
| Model/4/default | MeshPart | mesh 106092284107508 tex 80087460058884 size (0.96,0.28,0.32) tr 0 mat 256 |
| Model/5/default | MeshPart | mesh 72217645233446 tex 80087460058884 size (0.85,0.58,0.41) tr 0 mat 256 |
| Model/6/default | MeshPart | mesh 127241120749460 tex 80087460058884 size (0.45,0.73,0.34) tr 0 mat 256 |
| Model/7/default | MeshPart | mesh 74267870021670 tex 80087460058884 size (0.3,0.79,0.38) tr 0 mat 256 |
| Model/9/default | MeshPart | mesh 97064063866330 tex 80087460058884 size (0.2,0.57,0.2) tr 0 mat 256 |
| Model/10/default | MeshPart | mesh 70821913570816 tex 80087460058884 size (0.69,0.3,1.25) tr 0 mat 256 |
| Model/11/default | MeshPart | mesh 135910590947265 tex 80087460058884 size (0.28,0.52,0.58) tr 0 mat 256 |
| Model/12/default | MeshPart | mesh 100032202604815 tex 80087460058884 size (0.28,0.47,0.47) tr 0 mat 256 |
| Model/13/default | MeshPart | mesh 70808295012812 tex 80087460058884 size (0.19,0.41,0.73) tr 0 mat 256 |
| Model/14/default | MeshPart | mesh 84573378206091 tex 80087460058884 size (0.43,0.65,0.76) tr 0 mat 256 |
| Model/15/default | MeshPart | mesh 86664083529539 tex 80087460058884 size (0.56,0.4,0.61) tr 0 mat 256 |
| Model/16/default | MeshPart | mesh 92074954555729 tex 80087460058884 size (0.44,0.4,1.15) tr 0 mat 256 |
| Model/17/default | MeshPart | mesh 108652577763299 tex 80087460058884 size (0.68,0.29,0.64) tr 0 mat 256 |
| Model/18/default | MeshPart | mesh 94419965411393 tex 80087460058884 size (0.29,0.47,0.58) tr 0 mat 256 |
| Model/19/default | MeshPart | mesh 135516941303028 tex 80087460058884 size (0.7,0.59,0.56) tr 0 mat 256 |
| Model/20/default | MeshPart | mesh 136437635018154 tex 80087460058884 size (0.51,0.25,0.56) tr 0 mat 256 |
| Model/21/default | MeshPart | mesh 123116086590702 tex 80087460058884 size (0.37,0.18,0.51) tr 0 mat 256 |
| Model/22/default | MeshPart | mesh 123757886206882 tex 80087460058884 size (0.3,0.53,1.38) tr 0 mat 256 |
| Model/23/default | MeshPart | mesh 138779530585614 tex 80087460058884 size (0.2,0.62,0.73) tr 0 mat 256 |
| Model/24/default | MeshPart | mesh 116328155362301 tex 80087460058884 size (0.17,0.69,0.42) tr 0 mat 256 |
| Model/25/default | MeshPart | mesh 88285723483651 tex 80087460058884 size (0.28,0.47,0.47) tr 0 mat 256 |
| Model/26/default | MeshPart | mesh 80803567621702 tex 80087460058884 size (0.38,0.4,1.05) tr 0 mat 256 |
| Model/27/default | MeshPart | mesh 87507788272810 tex 80087460058884 size (0.33,0.3,1.27) tr 0 mat 256 |
| Model/28/default | MeshPart | mesh 103510146740334 tex 80087460058884 size (0.29,0.47,0.58) tr 0 mat 256 |
| Model/29/default | MeshPart | mesh 102603146228849 tex 80087460058884 size (0.25,0.37,1.05) tr 0 mat 256 |
| Model/30/default | MeshPart | mesh 109949331930540 tex 80087460058884 size (0.27,0.79,0.88) tr 0 mat 256 |
| Model/31/default | MeshPart | mesh 126621191860841 tex 80087460058884 size (0.27,0.32,1.08) tr 0 mat 256 |
| Model/32/default | MeshPart | mesh 139588437393540 tex 80087460058884 size (0.3,0.79,0.38) tr 0 mat 256 |
| Model/33/default | MeshPart | mesh 121048352909870 tex 80087460058884 size (0.67,0.42,1.08) tr 0 mat 256 |
| Model/34/default | MeshPart | mesh 98323882061798 tex 80087460058884 size (0.81,0.66,1.38) tr 0 mat 256 |
| Model/35/default | MeshPart | mesh 90337106656026 tex 80087460058884 size (0.17,0.69,0.42) tr 0 mat 256 |
| Model/36/default | MeshPart | mesh 110225987910676 tex 80087460058884 size (0.2,0.62,0.73) tr 0 mat 256 |
| Model/37/default | MeshPart | mesh 89128256649768 tex 80087460058884 size (0.45,0.73,0.34) tr 0 mat 256 |
| Model/38/default | MeshPart | mesh 82568268169624 tex 80087460058884 size (0.29,0.62,0.24) tr 0 mat 256 |
| Model/39/default | MeshPart | mesh 92123612744235 tex 80087460058884 size (0.19,0.41,0.73) tr 0 mat 256 |
| Model/40/default | MeshPart | mesh 118669669826460 tex 80087460058884 size (0.29,0.62,0.24) tr 0 mat 256 |
| Model/41/default | MeshPart | mesh 131562910487178 tex 80087460058884 size (0.2,0.57,0.2) tr 0 mat 256 |
| Model/42/default | MeshPart | mesh 134066184267039 tex 80087460058884 size (0.25,0.52,0.35) tr 0 mat 256 |
| Model/43/default | MeshPart | mesh 103840394019246 tex 80087460058884 size (0.75,0.57,1.24) tr 0 mat 256 |
| Model/44/default | MeshPart | mesh 123385696360270 tex 80087460058884 size (0.38,0.4,1.05) tr 0 mat 256 |
| Model/45/default | MeshPart | mesh 136024171661957 tex 80087460058884 size (0.36,0.25,0.98) tr 0 mat 256 |
| Model/46/default | MeshPart | mesh 86778362351559 tex 80087460058884 size (0.36,0.25,0.98) tr 0 mat 256 |
| Model/47/default | MeshPart | mesh 119740036298496 tex 80087460058884 size (0.33,0.3,1.27) tr 0 mat 256 |
| Model/48/default | MeshPart | mesh 110974306334284 tex 80087460058884 size (0.27,0.32,1.08) tr 0 mat 256 |
| Model/49/default | MeshPart | mesh 114191783986466 tex 80087460058884 size (0.25,0.37,1.05) tr 0 mat 256 |
| 1/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| 1/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| 2/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| 2/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| 3/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| 3/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| 4/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| 4/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| 5/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| 5/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| 6/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| 6/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| TemplateR6/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| TemplateR6/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| Workspace/Folder/Smear2 | MeshPart | mesh 14405093858 tex  size (3.91,0.02,11.54) tr 0 mat 288 |
| Workspace/Folder/Smear11 | MeshPart | mesh 14583532172 tex  size (6.37,0.28,12.12) tr 0 mat 288 |
| Workspace/Folder/Smear1 | MeshPart | mesh 14404934289 tex  size (3.64,0.01,10.99) tr 0 mat 288 |
| Workspace/Folder/Smear2 | MeshPart | mesh 14405093858 tex  size (3.91,0.02,11.54) tr 0 mat 288 |
| Workspace/Folder/Smear4 | MeshPart | mesh 14405059966 tex  size (3.87,0,6.03) tr 0 mat 288 |
| Workspace/Folder/Smear5 | MeshPart | mesh 14405139635 tex  size (10.04,0.07,2.44) tr 0 mat 288 |
| Workspace/Folder/Smear3 | MeshPart | mesh 14405288645 tex  size (9.36,0,8.05) tr 0 mat 288 |
| Workspace/Folder/Smear6 | MeshPart | mesh 14405029402 tex  size (1.59,0,4.07) tr 0 mat 288 |
| Workspace/Folder/Smear7 | MeshPart | mesh 14405286795 tex  size (9.65,0,8.03) tr 0 mat 288 |
| Workspace/Folder/Smear7 | MeshPart | mesh 14405286795 tex  size (9.65,0,8.03) tr 0 mat 288 |
| Workspace/Folder/Smear5 | MeshPart | mesh 14405139635 tex  size (10.04,0.07,2.44) tr 0 mat 288 |
| Workspace/Folder/Smear6 | MeshPart | mesh 14405029402 tex  size (1.59,0,4.07) tr 0 mat 288 |
| Workspace/Folder/Smear1 | MeshPart | mesh 14404934289 tex  size (3.64,0.01,10.99) tr 0 mat 288 |
| Workspace/Folder/katana smears | MeshPart | mesh 14584061315 tex  size (4.64,0.27,6.15) tr 0 mat 2304 |
| Workspace/Folder/Smear4 | MeshPart | mesh 14405059966 tex  size (3.87,0,6.03) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583893021 tex  size (5.44,0.21,9.45) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583935845 tex  size (9.59,0.22,9.14) tr 0 mat 288 |
| Workspace/Folder/Smear3 | MeshPart | mesh 14405288645 tex  size (9.36,0,8.05) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583218918 tex  size (12.24,0.12,8.11) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583995210 tex  size (8.93,0.08,9.15) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583594233 tex  size (6,0.14,11.29) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583585859 tex  size (5.98,0.12,11.18) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583986149 tex  size (4.5,0.18,4.58) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583674768 tex  size (7.13,0.06,9.69) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583906882 tex  size (8.93,0.08,9.15) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14583836659 tex  size (8.93,0.08,9.15) tr 0 mat 288 |
| Workspace/Folder/Smear10 | MeshPart | mesh 14584033560 tex  size (4.42,0.17,6.36) tr 0 mat 288 |
| Folder/Smear8 Alt/Smear1 | MeshPart | mesh 14583127267 tex  size (6.54,0.03,2.87) tr 0 mat 288 |
| Folder/Smear8 Alt/Smear1 | MeshPart | mesh 14583128741 tex  size (7.85,0.03,5.42) tr 0 mat 288 |
| Workspace/Folder/Smear 9 | MeshPart | mesh 14583128741 tex  size (7.85,0.03,5.42) tr 0 mat 288 |
| Workspace/Folder/Smear 8 | MeshPart | mesh 14583112535 tex  size (6.54,0.06,4.52) tr 0 mat 288 |
| Yhnbhbhg/Head/Mesh | SpecialMesh | mesh  tex  type 0 scale (1.25,1.25,1.25) |
| Yhnbhbhg/Head/face | Decal | tex rbxasset://textures/face.png tr 0 face 5 uv 1x1 |
| Yhnbhbhg/Torso/roblox | Decal | tex  tr 0 face 5 uv 1x1 |
| Accessory (backwards hat)/Handle/SpecialMesh | SpecialMesh | mesh 17813358001 tex 18371056290 type 5 scale (1,1,1) |
| Accessory (Meshes/newpresakebandagesAccessory)/Handle/SpecialMesh | SpecialMesh | mesh 133502296314634 tex 122069998366183 type 5 scale (1,1,1) |
| Accessory (MeshPartAccessory)/Handle/SpecialMesh | SpecialMesh | mesh 76805037046347 tex 107206295071443 type 5 scale (1,1,1) |
| Accessory (assassin)/Handle/SpecialMesh | SpecialMesh | mesh 103764615938109 tex 126873202974510 type 5 scale (1,1,1) |
| Accessory (MeshPart)/Handle/SpecialMesh | SpecialMesh | mesh 73237257243629 tex 120719687313339 type 5 scale (1,1,1) |
| Accessory (defaultAccessory)/Handle/SpecialMesh | SpecialMesh | mesh 111324256200455 tex 87460470011341 type 5 scale (1,1,1) |
| Accessory (Meshes/2.2messyscene-mesh (1)Accessory)/Handle/SpecialMesh | SpecialMesh | mesh 74000729452003 tex 96794281999925 type 5 scale (1,1,1) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
| Cherry blossom 1/Dead tree-squid game/MeshPart | MeshPart | mesh 740991432 tex 740989141 size (46.64,48.19,43.11) tr 0 mat 256 |
| Cherry blossom 1/pink tree/Leaf | MeshPart | mesh 5547037928 tex  size (66.96,57.09,50.73) tr 0 mat 256 |
| Cherry Blossom M/flower pile/Mesh | SpecialMesh | mesh 4665707228 tex 4665748451 type 5 scale (9.47,0.02,10.91) |
…8533 more
