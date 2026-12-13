# Snap for Animals: map prompt for RoMaker

Paste everything below the line into RoMaker's Chat (or the Director). Map only, no gameplay yet.
Base: the Throw Food for Animals map pack from the library, turned into our own Snap for Animals map.

---

Make the **map** for my new Roblox game **Snap for Animals** for 5 players. Start from the Throw Food for Animals map in our library and turn it into our own map: very similar layout and feel, but clearly a photography game, not a food-throwing one. Map only: no gameplay scripts yet.

**The game, so the map fits it:** each player has a pen. They step onto their photo stand at the start of the long canyon lane with biome bands. They raise a camera, aim down the lane and snap a wandering animal. Photo Power decides how far they can reach; deeper bands mean rarer animals. Snapped animals go into the player's pen. Players never walk into the lane.

**Step 1: the base.** Read `library/maps/throw-food-animals/analysis.md`, then `install_pack` slug `throw-food-animals` into the Studio place I opened for this game. If more than one Studio is open, ask me which one first. Follow the roblox-map-builder skill.

**Step 2: make it ours (keep the layout, change the identity)**
1. **Lobby machines become photo spots:**
   - ThrowPad → **5 photo stands** side by side at the lane start: raised round platforms with a glowing ring and a camera emblem built from stepped blocks. Tag `PhotoStand`, attribute `StandId` 1–5, and an Attachment `CameraPoint` at eye height facing down the lane. Put a low fence and an invisible wall in front so nobody walks into the lane.
   - SeedRollMachine → **Photo Power upgrade machine** (tag `UpgradeMachine`).
   - FuseMachine → **Camera shop** (tag `CameraShop`).
   - SellArea → remove it (animals are kept, not sold).
   - EventCountdown stays (tag `EventBoard`).
   - Leaderboards stay (tag `Leaderboard`).
   - Aura & Trail Shop and GroupRewardChest stay.
2. **Plots → 5 pens:** keep 5 of the plots, evenly spaced and the same walk from spawn, and remove the rest. Each pen gets:
   - a fence and a gate;
   - room for animals to walk;
   - a sign spot for the owner's name.

   Tag each pen `Pen` with attribute `PenId` 1–5, and tag a transparent floor Part inside it `PenArea`.
3. **Lane:** keep the canyon and the colour bands, but regroup them into **10 named biomes**: Meadow, Forest, Savanna, Desert, Swamp, Snow, Jungle, Volcano, Crystal, Cloud.
   - Add a few props per biome so each one reads instantly.
   - Put an arch or colour strip on each edge.
   - Make landmarks taller further down the lane.
   - Folder `Zones` holds one transparent, non-colliding Part per biome named `Biome1`…`Biome10`, with attributes `Order` and `Biome`.
   - Inside each biome, add a transparent Part tagged `AnimalSpawnArea` (same `Order`).
4. **New theme everywhere players look:** photography and nature.
   - Camera, film-roll and flash-bulb details on the lobby props.
   - Rewrite every sign and GUI text for Snap for Animals: no food, throw or seed words left.
   - Use a fresh colour accent of our own and our own landmark at spawn: a giant camera.
   - Spawn faces the lane.
5. **Clean the source:** delete anything that names or links the original (ids, logos, texts). Replace its image ids with ours or remove them.

**Step 3: make it run on phones**
- The pack has ~19,000 parts and ~50,000 Textures: replace the per-face Textures with MaterialVariants (one per biome) and cut hidden floor parts.
- Targets: lobby under 8,000 visible parts, whole map under 20,000.
- Turn StreamingEnabled on. Keep emitters few and lights under 60 in view.

**Rules**
- Folders `Map/Lobby`, `Map/Pens`, `Map/Stands`, `Map/Lane`, `Zones`. Nothing loose in Workspace. Anchor everything.
- No scripts, no uploads, no free models. Never save or publish; I do that.

**When done, show me:**
- screenshots from the top, from the side, from a photo stand down the lane, and of one pen;
- part and Texture counts before and after;
- the folder tree;
- a Critic score against this prompt. Fix anything under 8/10 before you stop.
