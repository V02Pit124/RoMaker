# Throw Spear for Animals: RoMaker game prompt

Paste everything below the line into RoMaker's Director, or into one Claude Code session opened in the RoMaker folder (with the zip attached).

---

Make a Roblox simulator called **Throw Spear for Animals**. It's a bright, blocky R6 game for up to 5 players per server.

**Working alone?** If you are one agent doing everything, play every role named below yourself:
- **Modeler:** follow `library/team/modeler.md` and build in Blender.
- **Animator:** use the romaker-animator skill and Eclipse.
- **Designer:** tune the numbers.
- **Critic:** after each wave, take screenshots in Studio and score them against this prompt; fix anything under 8/10.

Work in Roblox Studio through the Studio MCP and in Blender through the Blender MCP; if one isn't connected, say so before starting.

Players train on pull-up bars to build Strength. Then they step up to a throwing line and throw a spear down a long canyon of biome arenas. The harder the throw, the deeper the arena it lands in and the rarer the animals. Every throw catches an animal. It goes into the player's own pen, where it walks around and earns cash every second. Cash buys better spears, better pull-up bars and bigger pens, which lead to deeper arenas.

## Core loop (this must work before anything else)
train → Strength → throw (with timing) → catch → animal in the pen → cash per second → upgrade → train again

## Rules and starting numbers
These are starting values. The Designer may tune them, but must keep the shapes: doubling bars, growing level steps, multipliers.

**Pull-up bars and Strength**
- Standing in a bar's ring starts reps automatically, one about every 1.2 s, with a pull-up animation.
- Each rep gives Training XP equal to the bar tier. The value doubles with each tier:

  | Tier | XP per rep | Price |
  |---|---|---|
  | 1 | 1 | free |
  | 2 | 2 | 250 |
  | 3 | 4 | 2,500 |
  | 4 | 8 | 25,000 |
  | 5 | 16 | 250,000 |

- Leveling:
  - Level 1 needs 70 XP. Each further level needs 12 % more (rounded).
  - Each level up gives a random amount of Strength, a whole number from (4 + level) to (7 + 1.5 × level).
  - That works out to about +5…8 at first and +9…14 around level 5, so it grows and varies (e.g. +6, +5, +7, +9, +12).
- Show a level-up burst with "+X Strength".

**Throwing**
- Stepping onto the throwing line starts the wind-up and a timing bar running from 1.00x to 1.15x.
- A click or tap locks the value. Without a click, the throw goes off at 1.00x after about 2 s.
- The timing bonus stays small (at most +15 %). Strength and the spear drive progress.
- Throw Power = Strength × spear Range × timing.
- The spear lands in the farthest arena whose threshold that power reaches. The camera follows its flight.
- Arena thresholds in Throw Power:

  | Arena | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Threshold | 0 | 60 | 150 | 350 | 800 | 1,800 | 4,000 | 9,000 | 20,000 | 45,000 |

- Players can never walk past the line. Spears fly over it.

**Spears (10)**

| Spear | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Range | ×1.0 | ×1.5 | ×2.2 | ×3.2 | ×4.6 | ×6.6 | ×9.5 | ×13.5 | ×19 | ×27 |
| Luck (Catch Power) | +0 % | +5 % | +10 % | +20 % | +35 % | +55 % | +80 % | +110 % | +150 % | +200 % |
| Price | free | 150 | 1,200 | 6,000 | 30,000 | 150,000 | 750,000 | 3.5M | 17M | 80M |

- Each spear is "Best for" one biome, with +25 % luck there.
- Names, looks and the biome each one belongs to are up to the team.

**Catching**
- Every throw that lands catches one animal from that arena. No misses: every throw is a reward.
- Each arena has 4 species: Common 1 in 2, Uncommon 1 in 6, Rare 1 in 25, Legendary 1 in 200.
- Luck divides the "1 in X" of the rarer tiers by (1 + luck).
- Size roll:

  | Size | Chance | Scale | Income |
  |---|---|---|---|
  | Normal | most | 1.0 | ×1 |
  | Big | 1 in 10 | 1.5 | ×1.5 |
  | Large | 1 in 40 | 1.85 | ×2.5 |
  | Gigantic | 1 in 250 | 2.5 | ×5 |

- Mutation roll:

  | Mutation | Chance | Income |
  |---|---|---|
  | Emerald | 1 in 12 | ×1.5 |
  | Golden | 1 in 30 | ×3 |
  | Diamond | 1 in 150 | ×8 |
  | Molten | 1 in 400, only in the Volcano and from the egg | ×12 |
  | Rainbow | 1 in 800 | ×20 |

- Rare catches and up get a reveal: a "1 in X" banner, a light beam and confetti.

**Money**
- An animal's income per second = arena base × rarity × size × mutation.
  - Arena base: $1/s in arena 1, ×3 for each arena after that.
  - Rarity: Common ×1, Uncommon ×2.5, Rare ×8, Legendary ×40.
- Pens:
  - A pen starts with 6 places. Five upgrades add +2 places each, starting at 500 and costing ×4 each time.
  - The pen look changes with the upgrades, from wood to crystal.
- Selling gives 60 seconds of that animal's income.
- Offline earnings: up to 2 hours at 50 %.

**Pacing targets** (playtest against these)
- First catch within 60 s.
- Arena 2 in about 5 minutes, arena 3 in about 15 minutes, arena 5 in about an hour, arena 10 in many hours.

## World: everything 3D is modeled in Blender
- The Modeler builds every 3D object in Blender and imports it into Studio: the arena chunks, lobby, pens, pull-up bars, spears, booths, props and animals.
- Nothing is built by scripts at runtime. Scripts only spawn the animals and place each player's caught animals in their pen.
- **Style:** bright, chunky low-poly with a classic stud feel. Clean daytime light; Neon only for thin accents, without bloom blowout. Use the `bright-toy` style kit from `library/styles/`.
- **Our own look:** the reference screenshots show the genre and mood (bright, chunky, readable, juicy reveals). Don't copy any layout, UI or name from them one to one.
- **Lobby:** a hub with the 5 pens around it (one per player, assigned on join). It also has a pull-up bar station at each pen, a spear shop, a sell spot, an egg pedestal and three leaderboards. The throwing line is at the canyon entrance.
- **Canyon:** 10 biome arenas in a row, each a clear chunk with a sign. In order:
  1. Forest
  2. Savanna
  3. Desert
  4. Jungle
  5. Coast
  6. Mountains
  7. Volcano
  8. Crystal Cave
  9. Sakura Valley
  10. Arctic

  Build the arena list as data, so more arenas can be added later, up to 30.
- **Triangle budgets:** 1–20,000 per model; an arena chunk at most 20k; animals 1–4k.

## Animals (our own, modeled in Blender)
- 4 species per arena, 40 in total: blocky, cute, with clear silhouettes. Starting list (swaps are OK):

  | Arena | Species |
  |---|---|
  | Forest | Bunny, Fox, Owl, Bear |
  | Savanna | Zebra, Hyena, Giraffe, Lion |
  | Desert | Meerkat, Camel, Scorpion, Desert Wolf |
  | Jungle | Frog, Toucan, Jaguar, Gorilla |
  | Coast | Crab, Turtle, Dolphin, Shark |
  | Mountains | Goat, Eagle, Snow Wolf, Yeti |
  | Volcano | Salamander, Lava Hound, Obsidian Rhino, Magma Drake |
  | Crystal Cave | Glow Bat, Geode Turtle, Crystal Fox, Crystal Stag |
  | Sakura Valley | Tanuki, Crane, Koi Spirit, Kitsune |
  | Arctic | Penguin, Seal, Polar Bear, Mammoth |

- Each animal is modeled in Blender as separate parts (body, head, legs, tail, wings) and joined in Studio with Motor6D.
- Each animal has an idle (breathing, looking around) and a walk or hop. Key them in Eclipse on the animal's rig, or use a light shared animation controller.
- **Mutation looks** (Emerald, Golden, Diamond, Molten, Rainbow) are material and colour swaps on the same model, plus a small effect.
- **Only as a fallback:** the library has a ready animal pack (`library/models/Animals/`). It is not what the owner wants. Use one of its animals only as a temporary stand-in when a Blender model fails, and put that on the morning list.
- In the pen, a label above each animal shows its name, size, mutation and $/s.

## Player (R6)
- R6 only. Until the owner sets Game Settings › Avatar › R6, use an R6 StarterCharacter.
- The Animator makes the player's clips with the romaker-animator skill and Eclipse, and wires them in:
  - a pull-up loop, with the hands on the bar and no clipping;
  - the throw wind-up and release;
  - carrying an animal overhead;
  - walk, run and idle.

## UI (mobile and PC)
- **HUD:** cash, Strength and the level bar. Buttons:
  - Animals: the pen and its inventory;
  - Shop: spears, bars and pen upgrades;
  - Index: the collection per arena, with an icon of each animal rendered from its Blender model, and silhouettes for animals not found yet.
- **Icons:** take UI icons (cash, Strength, buttons, eggs, shop) from `library/icons/`.
  - Prefer packs whose licence in `library/_licenses/` allows game use.
  - Icons with unknown terms (e.g. Shop UI) are fine in Studio; put them on the owner's list to check before publishing.
- **Pop-ups:** the timing bar for the throw, and the level-up and catch reveals.
- **Leaderboards** in the lobby: Top Robux, Top Money, Luckiest Catches (the rarest "1 in X").
- **Egg:** one special egg on the lobby pedestal. It costs cash, and there's a Robux version. It gives a random animal from the unlocked arenas, with a boosted mutation chance, and its odds must be visible.
- **Robux shop:** placeholders only (starter pack, 2x cash, a lucky spear). The owner sets the prices.

## Sound
- An upbeat, light music loop.
- Effects for: a rep, a level up, the throw whoosh, the landing, the catch reveal (by rarity), cash ticking, a purchase and UI clicks.

## Systems
- Assemble from the tested modules in `library/systems/`: player data, currency, shop, inventory, leaderboard, monetization. Write the tutorial if there's no module for it. Start from `library/genres/simulator.md`.
- The server is the authority. It does the catch rolls, the Throw Power and landing arena, the line check, purchases and money. The client never decides these.
- Saved data: cash, Strength, level, XP, bar tier, the spears owned and equipped, the pen's animals and upgrades, the index, the best catch and Robux spent.

## A new player's first 60 seconds
1. Spawn by your own pen; an arrow points to your pull-up bar.
2. A few reps, then the first level up (+Strength).
3. An arrow points to the throwing line; you throw.
4. You catch a Bunny, and it walks into your pen. Cash starts ticking.
5. An arrow points to the shop. The first spear upgrade is affordable within about 3 minutes.

## Build in three waves
This way the game is playable even if the night ends early. Each wave ends with a playtest and the Critic.
1. **Playable core:**
   - the lobby and the 5 pens;
   - bars tier 1–3 and spears 1–4;
   - arenas 1–3 with their 12 animals;
   - all systems, the HUD, the tutorial and saving.
2. **Wave 2:** arenas 4–7 with their animals, spears 5–7, bars tier 4–5, the egg and the leaderboards.
3. **Wave 3:** arenas 8–10, spears 8–10, sounds, polish and a mobile check.

**Keep going until the game is done.** Work through the waves on your own until the "Done means" list is met. Don't stop to ask between waves. Stop only for something only the owner can do; put everything else on the morning list and carry on.

## Done means
- A new player gets through the first 60 seconds without help.
- Strength, cash, pen animals, spears and bars survive leaving and rejoining.
- A 10-minute playtest shows no errors in the console.
- No player can get past the line. The client can't fake catches or money.
- Everything that needs the owner is on the morning list: uploads, Avatar R6, Robux prices.

## References
- `library/references/throw-spear-for-animals/` holds 40 screenshots from games in this genre (the same files are in `references/` in the attached zip), with `notes.md`. Use them for mood and readability only, not as layouts, UI or names to copy.
