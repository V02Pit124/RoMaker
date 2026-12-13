# Maps study: 13 imported maps (wave 5, 2026-12-05)

For the roblox-map-builder skill. Source data: `library/maps/<slug>/layout.json`, `dump/summary.json`, shots and
scripts; per-map notes in `docs/imports/notes/wave5-maps.json`. Part counts are visible world parts
(Transparency below 0.95, storage excluded). Sizes are the visible bounds in studs (X x Y x Z); where far-away
storage or showcases inflate them, the play area is given in brackets. All 13 are study-only: layout and numbers
are taken, no map is shipped 1:1.

## Comparison

| Map | Genre | Size (studs) | Parts | MeshParts | Unions | Spawns | Zones (biggest) | Perf note | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| backrooms | horror maze | 806 x 18 x 856 | 4,223 | 40 | 112 | 1 | Lights 1,498, Walls 1,192, Details 838, Ceiling 467, Doors 198 | light parts, but 653 PointLights | clean |
| city-of-japan | city / roleplay | 982 x 128 x 1,220 | 9,831 | 6,337 | 0 | 1 | BUILDING 4,003, ZEN POND 1,176, VILLAGE 1,070, Vehicles 955, ROAD 687 | medium; 2,462 unique meshes, 1,851 images, 156 lights | blocked (SaveInstance rip) |
| escape-water-keyboard | speed obby | 698 x 94 x 1,948 | 11,376 | 10,475 | 0 | 1 | Structure, Scene1-11, Treadmill 188 x 1,720, WinBlocks | medium; 10,368 SurfaceGuis needed an anti-lag hack | blocked (remote admin) |
| merge-your-pets | merge tycoon | 383 x 295 x 400 | 934 | 661 | 0 | 1 | 6 Plots, river ring, obby 230 studs up | light | unsafe (foreign teleport) |
| money-sim | collect simulator | 2,292 x 166 x 3,749 (play ~480 x 1,110) | 8,404 | 8,250 | 3 | 2 | 6 worlds, Money 4,480 pickups, Eggs 100 | medium; 635 BillboardGuis | unsafe (client reward claim) |
| ocean-keyboard-v2 | speed obby | 1,584 x 17,929 x 5,173 (ocean ~830 x 1,860) | 22,600 | 13,698 | 0 | 1 | Keys 15,230, sky track ~4,000 long | heavy; 12,436 copied scripts, 13,571 SurfaceGuis | blocked (remote admin) |
| punch-simulator | fighting simulator | 2,211 x 4,108 x 11,946 (hub ~900 x 900) | 2,333 | 1,378 | 33 | 1 | 17 TrainingAreas + Safezones, KOTH, Eggs, Areas | light parts, but 923 emitters, 3,656 textures | blocked (getfenv loader, client damage) |
| simulator-map | simulator hub | 1,150 x 82 x 1,507 (islands ~420 x 520) | 185 | 178 | 0 | 1 | hub + 6 petal plots | very light; 16 unique meshes | clean |
| steal-a-brainrot | base-steal tycoon | 827 x 141 x 622 | 3,319 | 0 | 1,357 | 1 | 8 Bases, commons, forest belt | light parts, heavy CSG | clean |
| steal-a-map | base-steal tycoon | 550 x 89 x 516 | 5,313 | 427 | 0 | 0 | 8 houses, conveyor, Shops | light | clean |
| tds-map | tower defense | 153 x 57 x 155 | 2,766 | 0 | 0 | 1 (at origin) | none (all loose) | dense for its size, 2,900 needless welds | clean |
| throw-food-animals | throw simulator | 839 x 192 x 4,754 | 19,135 | 241 | 0 | 1 | Zones lane 360 x 4,405, Plots 938 x 445, Machines | medium-heavy; 50,754 Textures | clean |
| type-or-die | round party game | 503 x 175 x 716 (lobby ~300 x 300 + voting island 420 N) | 520 | 0 | 104 | 1 | Lobby, arena pit 124 x 124, VotingArea | very light | review (paid, local only) |

## Rules

1. **Size the map to the genre, not to ambition.** TD plateau ~150 x 150 (tds-map); 6-player merge island
   ~270 x 270 (merge-your-pets); 8-player base arena ~600 x 420 (steal-a-brainrot) or a ~550 semicircle
   (steal-a-map); simulator hub with 6 plots ~420 x 520 (simulator-map); horror floor ~800 x 850 (backrooms);
   city ~1,000 x 1,200 (city-of-japan). Long axes only for genres that are about distance: obby 1,500-1,850
   (escape-water-keyboard, ocean-keyboard-v2), throw lane ~4,400 (throw-food-animals).

2. **Spawn where the first view explains the game.** Obby and simulator: at the start, facing the only open
   direction (escape-water-keyboard hub at z 13, money-sim at the first world). Hub games: on a raised centre
   (punch-simulator pillar ~200 studs up, simulator-map top step). Base arenas: dead centre with the
   leaderboards (steal-a-brainrot). Horror: inside the maze, away from walls (backrooms, ~255 studs off-centre).
   Round games: ~90 studs from the arena so the lobby is seen first (type-or-die). Never leave the
   SpawnLocation at the origin (tds-map), and skip it entirely when every player teleports home (steal-a-map).

3. **Player plots: 6-8, all facing one shared space, on a 100-135-stud pitch.** steal-a-brainrot: 8 bases
   ~70 x 80 in two rows of 4, pitch ~134, facing a ~177-stud commons. steal-a-map: 8 houses ~82 x 49, pitch
   ~107, set ~62 studs off a 27-stud conveyor. simulator-map and merge-your-pets: 6 plots in a ring around a
   hub, centres ~170-200 studs out. Every plot is then the same walk from spawn.

4. **Path widths by genre.** TD path 4-5 studs (tds-map); door gaps 8-14 (backrooms); bridges ~20 long and ~8
   wide between islands (simulator-map); conveyor 27 (steal-a-map); shopping street ~40 (city-of-japan); obby
   lane ~50-70 (escape-water-keyboard, ocean-keyboard-v2); sky race track ~120 (ocean-keyboard-v2); throw lane
   ~215 with a ~95 centre strip (throw-food-animals).

5. **Long maps progress in bands of 200-500 studs, each visibly different.** Obby stage pads (~50 x 66) every
   ~252 studs (escape-water-keyboard); simulator worlds ~480 wide x 200-260 deep behind purchasable doors
   (money-sim); throw lane colour bands of 200-470 studs (throw-food-animals). Put a checkpoint, door or colour
   change on every band edge so progress is readable at a glance.

6. **Fold long courses instead of stretching them.** escape-water-keyboard drops its second half below the
   water (y -47 to -59) and hairpins back ~105 studs over, keeping the footprint under 700 x 1,950. A TD path
   should be ~1.8x the map width, looping around the build space (tds-map: ~270 studs of path on 153 studs).

7. **Bonus modes go far away vertically and are reached by teleport.** Obby ~230 above the hub
   (merge-your-pets); mining site +338 and stairs down to -3,775 (punch-simulator); race track at y ~17,600
   (ocean-keyboard-v2); voting island 420 studs off (type-or-die). Keep them out of sight of the hub, but keep
   storage and showcases in ServerStorage, not 2,000 studs away in Workspace (money-sim, punch-simulator bounds
   of 3,749 and 11,946 come from leftovers).

8. **Part budget for phones: hub under 8k visible parts, whole map under 20k.** Light: simulator-map 185,
   type-or-die 520, merge-your-pets 934, punch-simulator 2,333. Medium (StreamingEnabled on): money-sim 8,404,
   city-of-japan 9,831, escape-water-keyboard 11,376, throw-food-animals 19,135. Heavy: ocean-keyboard-v2
   22,600. Density guide: ~6 parts per 1,000 sq studs for an empty liminal floor (backrooms) up to ~118 for a
   hand-detailed TD plateau (tds-map).

9. **Count the non-part costs too; they broke more of these maps than parts did.** SurfaceGuis: 10,368
   (escape-water-keyboard needed an anti-lag script) and 13,571 (ocean-keyboard-v2). Textures: 50,754
   (throw-food-animals) and 3,656 (punch-simulator). PointLights: 653 (backrooms). Emitters: 923
   (punch-simulator). BillboardGuis: 635, one per pickup (money-sim). Budgets: lights under ~60 in view,
   emitters ~100-200, one pooled BillboardGui, text and letters in decals or an atlas, one MaterialVariant per
   surface type instead of textures on every face.

10. **Build from kits: 10 or more instances per unique mesh.** simulator-map: 178 MeshParts from 16 meshes
    (11 each); backrooms: 40 from 2. city-of-japan: 6,337 from 2,462 (2.6 each), which is why it is heavy.
    Repeat trees, rocks and props as one mesh with varied scale and rotation.

11. **Repeated decor as MeshParts, not unions.** steal-a-brainrot carries 1,357 unions for cliffs and trees,
    backrooms 112, type-or-die 104. Convert to meshes, or at least set CollisionFidelity to Box and turn
    CanCollide off on decor.

12. **One script per mechanic, driven by tags or attributes.** ocean-keyboard-v2 has 12,436 identical key
    scripts; backrooms has 20 copies of DoorController. The backrooms flicker (one client script reading a
    Flicker attribute on 29 panels, about 2% of the lights) is the right pattern. Organise by zone or layer
    folders (backrooms layers, city-of-japan districts, punch-simulator __MAP); never leave thousands of loose
    parts in the Workspace root (tds-map).

13. **Detail goes where the camera is.** city-of-japan keeps 60% of its parts within 25 studs of street level
    and only landmarks above 75; backrooms puts its detail on walls and ceiling at eye height. One tall landmark
    visible from spawn orients players (Tokyo Tower in city-of-japan, the statue in simulator-map).

14. **Shops, machines and leaderboards sit on the main path near spawn.** steal-a-map puts both shops at the
    conveyor midpoint; throw-food-animals clusters ThrowPad, Sell, Fuse and SeedRoll beside the lobby;
    steal-a-brainrot and punch-simulator put leaderboards next to spawn; simulator-map hangs Shops and Upgrades
    billboards on the hub.

15. **Round games: lobby, pit, vote island.** type-or-die: a ~300-stud lobby with a 124 x 124 arena pit behind
    invisible walls, a voting island 420 studs away with three 26 x 22 pads, towers on a 7-stud footprint and
    15-stud spacing, 6 per row for 12-18 players. Teleport between them; never let players walk into the arena.

16. **Hide the edge with cheap scenery, then wall it.** Water plates (simulator-map, escape-water-keyboard,
    steal-a-map), a ~100-stud cliff and forest belt around a fence (steal-a-brainrot), canyon walls 120-190 tall
    on a long lane (throw-food-animals), decor islands 100-250 studs off the lane (escape-water-keyboard).
    Invisible barriers where falling out would break the game (type-or-die PitBarrier).

17. **Reward exploration and checkpoints in the map itself.** Invisible badge volumes per district
    (city-of-japan, 45-194 studs); timed boosts at obby ends (merge-your-pets: 60 s boost with 180 s cooldown,
    180 s with 360 s); checkpoints bought for wins (escape-water-keyboard, 2 wins up to 300). Cooldown about 2-3x
    the boost length.

18. **Take layouts, never code, from downloaded full games.** 7 of the 13 carry problems in their scripts:
    remote-loaded HD Admin (escape-water-keyboard LoadAsset, ocean-keyboard-v2 require(3239236979)), hidden
    UserId admins (both keyboard games), a teleport to the original game's place 11790934325
    (merge-your-pets), remotes that trust the client for XP, explosions, damage or rewards
    (escape-water-keyboard, punch-simulator, money-sim), a SaveInstance rip (city-of-japan) and a leaked paid
    template (ocean-keyboard-v2). Strip all scripts, replace every place, pass, product and group id, and rebuild
    the logic server-authoritative. Avoid real brands too (car makers in city-of-japan, Steal a Brainrot,
    the Roblox logo in simulator-map).
