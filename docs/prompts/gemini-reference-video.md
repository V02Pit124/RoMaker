# Gemini prompt: break down a reference game video

Use: open Gemini (2.5 Pro or newer), attach the video (file or YouTube link), paste everything between the lines,
send. Paste Gemini's whole answer into RoMaker's Chat (or into the game's `references/` folder as a .md file).

---

You are a senior Roblox game designer and technical artist. I am attaching a gameplay video of a Roblox game I use as a
**reference**. We are making **our own original game in the same genre** (our own name, characters and art), built in
Roblox Studio by an AI agent that cannot watch videos. Your breakdown is the only thing it will see, so it must be
complete, exact and measurable. Watch the **whole** video, including menus and popups that appear only briefly.

Rules:
- Describe only what the video shows. Mark anything you infer with "(guess)". Never invent numbers.
- Give timestamps as mm:ss for everything.
- Copy numbers exactly as shown (prices, timers, multipliers, odds, levels, damage, counts).
- Positions on screen: use a 3×3 grid (top-left … bottom-right) plus a size as a share of the screen width/height
  (e.g. "bottom-center, 60 % wide, 12 % tall").
- Colours as approximate hex (#RRGGBB). Fonts as a description (e.g. "heavy rounded cartoon, white with a 3 px black
  outline").
- Sizes in the world relative to the player character (a Roblox character is about 5 studs tall).
- Write in English. Use the headings below, in this order. No intro, no summary of the task.

## 1. The game in one paragraph
Genre, the core loop in one sentence ("do X → get Y → spend on Z → do X faster"), who it is for, what a 10-minute session
looks like.

## 2. Timeline
A table: `time | what the player does | what the game shows or changes`. One row for every event, at least one row every
10 seconds.

## 3. Core loop and systems
For every mechanic: how it starts, what the player does, what they get, cooldowns and timers, how it scales. Cover
collecting, combat or throwing, upgrades, pets or items, rarities, rebirth/prestige, zones or worlds, quests, events.

## 4. Numbers
A table: `thing | value | where seen (time)`: currencies, prices, upgrade costs and their growth, rewards, rarity odds,
multipliers, timers, HP/damage, zone unlock costs. Then: how fast the player progresses in the first 5 minutes.

## 5. UI, screen by screen
For the HUD and for every menu or popup: when it appears (time), what opens it, position and size, every element (top to
bottom: titles, buttons, cards, icons, bars, counters, labels), colours, font, outlines and shadows, corner roundness,
how it animates in and out (pop, slide, bounce; how long), sounds it makes, how it closes. Note what stays on screen all
the time. Be thorough: the UI is rebuilt from this description alone.

## 6. World and map
Layout from spawn outward (what is where, distances in studs (guess) or in character heights), zones and how they
unlock, landmarks, props, terrain, scale of buildings and objects next to the character, lighting (time of day, fog,
bloom), sky, the colour palette, the art style (low poly, voxel/stud, realistic, cartoon, outlines yes/no).

## 7. Characters, animations and camera
Rig (R6 blocky or R15), custom animations (what, how long, how exaggerated), tools held, NPCs and enemies (look, size,
behaviour), camera (default, locked, shift-lock, zoom), controls used (mouse, keys, mobile buttons).

## 8. Effects (VFX)
Every effect: time, what triggers it, shape (burst, ring, trail, beam, sparkles, numbers popping up), colours, size next to
the character, how long it lasts, screen shake or flash.

## 9. Sound and music
Music style and when it changes; sounds for clicks, rewards, hits, level-ups, rare drops.

## 10. Monetisation
Game passes and developer products (name, price in Robux, what they give), when and how purchase prompts appear,
starter packs, VIP, auto-features, x2 boosts, premium benefits.

## 11. Retention and social
Daily rewards, playtime rewards, codes, quests, leaderboards, friend boosts, groups, events, notifications, anything that
brings players back.

## 12. Why it works
The 5 strongest hooks (what makes it satisfying or addictive), how the first 60 seconds pull a new player in, and what
feels weak or annoying.

## 13. What the video did not show
Systems or screens you could not see or are unsure about.

## 14. Summary for the build agent (JSON)
One fenced ```json block:
{
  "genre": "", "core_loop": "", "rig": "R6|R15",
  "art_style": "", "palette": ["#..."],
  "currencies": [{"name": "", "earned_by": "", "spent_on": ""}],
  "systems": [{"name": "", "how_it_works": "", "numbers": {}}],
  "screens": [{"name": "", "opens_by": "", "position": "", "size": "", "elements": [""], "colours": ["#..."], "animation": ""}],
  "zones": [{"name": "", "unlock": "", "look": ""}],
  "effects": [{"name": "", "trigger": "", "look": "", "duration_s": 0}],
  "monetisation": [{"name": "", "type": "gamepass|product", "robux": 0, "gives": ""}],
  "retention": [""],
  "first_60_seconds": [""],
  "unknowns": [""]
}
