# Models study: wave 4 model packs (2026-12-05)

For the `romaker-library` skill and the Modeling page. Source data: `library/imports/models/<slug>/dump/`
(summary, tree, scripts, safety), `library/models/<Title>/polys.json`, `docs/imports/model-polys.json`.
Per-pack notes: `docs/imports/notes/wave4-models-sounds.json`.

The triangle counts come from RoMaker's mesh cache. "Unknown" means the meshes have not been fetched yet: open the
pack once in Modeling, then rerun `node scripts/imports/poly-counts.mjs`. In this wave 197 meshes are not cached yet:
Handguns 15, Gun Meshes 62, Free Katana 9, Medieval Maces 8, Nature Assets 51, Low Poly Mega Pack 400 50,
Free Low Poly Assets 2.

## The packs, one line each

| Pack | Style | Items | Triangles per item (median / heaviest) | Duplicate status | Decision |
|---|---|---|---|---|---|
| Handguns | realistic textured pistols, 1.7-2.3 studs | 4 Tools (15 MeshParts) + 36 scripts | unknown (15 meshes not cached); the 1,080-1,092 counted per Deagle/Tec-9 are 31 hidden brick Parts | none | study-only: meshes yes, scripts no (client-trusted damage, R6) |
| Gun Meshes | realistic, one texture per gun, about 1.7x Handguns scale | 50 guns (62 MeshParts) | unknown (62 not cached) | none | use-as-is as props after rename + 0.58x scale |
| Free Katana | realistic; one katana with 1 texture, one with PBR | 2 katanas (9 MeshParts), 5.3 / 6.2 studs | unknown (9 not cached) | none | use-as-is once welded to a Handle |
| Medieval Maces | realistic PBR (4 maps each) | 8 single-mesh maces, 3.2-5.3 studs | unknown (8 not cached) | none | use-as-is, 8-step weapon ladder |
| Low Poly Mega Pack 400 | flat-colour low poly simulator kit | 142 items (396 Models, 1,106 MeshParts, 1,491 Parts) | 1,163 / 18,092 (106 measured items; 11 over 5,000) | superset of `Low Poly Assets` (493 of 541 meshes shared) | use-as-is, prefer it over Low Poly Assets |
| Free Low Poly Assets | same kit | 81 items | 1,174 / 18,092 | same file as `Low Poly Assets` | exclude |
| Customizable Cartoon Assets | cartoon, flat SmoothPlastic + Highlight outlines | 25 items | 74 / 1,428 (Tree2) | same file as `Cartoon Assets` | exclude |
| Voxel Stud Eggs | voxel/stud eggs, one texture per part | 9 eggs (66 MeshParts) | 792 / 996 (LavaEgg) | same file as the existing `Voxel Stud Eggs/Voxel Stud Egg Pack.rbxl` (both copies sit in one folder) | exclude: use the existing file |
| Nature Assets | stylised low poly, one shared colour atlas | 51 props (ores, trees, rocks, bones, chest) | unknown (51 not cached) | none by hash | use-as-is, anchor on insert |

## Rules

1. **Triangle budgets for mobile.** The owner's hard cap is 1-20,000 triangles per model, in every game.
   Inside that cap, aim for:
   - pickups and coins: 50-300
   - cartoon props: 25-400 (Cartoon Assets median 74)
   - low-poly props: 300-1,500 (Mega pack median 1,163)
   - eggs and pets: 500-1,000 (voxel eggs 540-996)
   - handheld weapons: 300-2,000, hero weapon up to 5,000
   - trees and rocks used as scatter: at most 500, a single hero tree up to 1,500
   - buildings as meshes: 2,000-8,000

   Anything over 5,000 is a hero piece and appears once per view (the Mega pack has 11 of them, up to 18,092).
2. **Scale to a 5-stud R15 character.** Measured from these packs:
   - pistol 1.7-2.3 studs long (Handguns)
   - one-hand melee 3-4 studs, two-hand 4.5-5.5 (Maces 3.2-5.3)
   - anime katana 5.3-6.2
   - egg on its stand 6-8
   - stylised trees 6-12 (Nature), big cartoon trees 20-28 (Cartoon)
   - coins 2-3 studs

   Gun Meshes rifles at 5.3-11.4 studs are too big and need about 0.58x.
3. **One reference item per mix.** Before combining packs, measure one item (for example the Handguns Deagle, 2.28 studs)
   and scale the others to it. Never mix packs at their native scale.
4. **How to group a kit.** Use one Folder per kit and one Model per item with:
   - a real name (not 'Model', not 'pCube3_Metal3_0')
   - a PrimaryPart at the base, or at the grip for weapons
   - gameplay data as attributes: DisplayName, Rarity and Tier, as the voxel eggs already do

   Avoid loose root MeshParts (Maces) and 396 unnamed Models (Mega pack): neither can be searched or prompted.
5. **Anchoring and collision.**
   - World props: Anchored=true, with CollisionFidelity Box for small props and Hull for rocks and trees.
     Nature Assets and the Cartoon gems arrive unanchored and fall.
   - Tools: Anchored=false, welded to a Handle, CanCollide=false.
   - Decoration: also CanQuery=false, and CastShadow=false on small pickups.
6. **Texture cost, cheapest first.**
   1. Flat MeshPart.Color (Mega pack, Cartoon)
   2. One shared colour atlas (Nature Assets: 1 texture for 51 props)
   3. One texture per item (Gun Meshes)
   4. One texture per part (voxel eggs: 66 textures for 9 eggs)
   5. 4-map PBR SurfaceAppearance (Maces: 32 images for 8 maces)

   Use PBR only for the 1-2 hero items the camera sees close.
7. **Outlines.** Roblox draws at most 31 Highlights at once, and the Cartoon pack already uses 24, one per prop.
   Put one Highlight on a parent Model or Folder: it outlines every descendant and counts as one.
8. **No scripts from model packs.** Strip them on insert. The low-poly bob/spin loops become one client TweenService
   loop. Gun kits are rebuilt in RoMaker Combat, because the Handguns server trusts the client's hit.
9. **Duplicates.** Hash every download against the whole library, including files in the same folder. In this
   wave, 3 of 9 packs were byte-identical copies and 1 was a 91% mesh superset. Keep only the superset in prompts.
10. **Weapons ship ready.** Each weapon comes as a Model with a Handle, welds, Anchored=false and CanCollide=false,
    gripped at the hand. For R15 the vault grip is `(0, -0.22, 0) * Angles(-90 deg, 0, 0)`. Loose MeshParts (katanas,
    maces, Gun Meshes) mean a setup step in every game.
11. **Real names.** Rename real firearm trademarks (Glock, Desert Eagle, KRISS Vector, HK416...) to generic names before
    a game ships. Realistic guns also raise the experience's maturity rating.
12. **Which pack for which game style.**
    - Low-poly simulator: Low Poly Mega Pack 400 (coins, egg pedestal, leaderboard, top-3, pads), plus Voxel Stud Eggs or
      Gifts & Eggs for eggs, plus Nature Assets ores for mining zones.
    - Cartoon obby or island: Cartoon Assets (pink trees, mountains, gems).
    - Mining or adventure: Nature Assets (3-tier ores, 5 biomes of trees and rocks, gold chest, portals).
    - Medieval or RPG: Medieval Maces (8-tier ladder) + Free Katana.
    - Anime: Free Katana (PBR one for the hero).
    - Realistic shooter: Handguns meshes for pistols, Gun Meshes (rescaled, renamed) for everything else, sounds from
      SFX 804 Weapons_Guns.
