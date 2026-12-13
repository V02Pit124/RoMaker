# Library models first, and a chat you can talk to while it works

Owner, 2026-12-04: "I told it to use the assets it has. It had beautiful tree models, but for a palm it built ugly,
blocky, weird models instead, and there are lots of those." Then: show in the chat which models it uses and how; let
me write "this is wrong" any time without stopping it, and it should pick that up at once; it stops after about an
hour; the plan list covers the chat.

## What we found

- The library (`library/models`, ~1,945 models, every one with a picture) reaches the agent only as a folder path in
  the prompt. It has to Glob for file names. Pack trees are called `Tree 1` … `Tree 20` inside `TreePack.rbxl`, so
  "palm" finds nothing, and there is no way to put a model from an .rbxm/.rbxl file into Studio.
- The agent saved its own blocky palm into the library (`models/RoMaker/Palm.glb`, "built from Roblox-shaped
  primitives"), so a name search even finds the bad one first.
- Nothing checks after a turn whether objects were built from plain Parts.
- A message written while the agent works waits for the end of the turn (can be an hour). Measured: Claude Code takes
  a user message written to stdin mid-turn into the running turn.
- A long job (which keeps going after a turn) starts only with 6+ open plan steps; a turn of 58 minutes with fewer
  steps simply ended.

## Owner's choices (2026-12-04)

- Tags: free — folder, file name, meta, pack CATALOG, a Czech/English synonym list; find_asset always returns the
  preview pictures so the agent picks by looking.
- Blocky build without a search: sent back once (like the bot check).
- Cleanup: list + replace after the owner's yes (snapshot first).
- "Stops after ~1 h": the agent ends with work left. Keep going while the plan has open steps.
- Plan: a side panel next to the chat.

## Design

1. `electron/assetSearch.cjs` (pure): an index of the library's models from `Library.scan()`; words from title,
   category, sub-folder, file name (camelCase split), tags, meta description; a synonym list (palma → palm, tropical,
   coconut …); search ranks title/tag hits over path hits, adds the meta score, and ranks the agent's own primitive
   builds (meta notes "primitives", category RoMaker) low. Each hit has its picture: the `_preview` file, else the
   Assets screen's cached thumbnail (`library/.romaker/thumbs/<hashKey(id|mtime|v3|v8s|v8p)>.png`).
2. romaker tools: `find_asset` (query → top hits as text + up to 4 pictures), `insert_library_model` (an .rbxm/.rbxl
   item goes into Studio through SerializationService, the same piece-by-piece path as a snapshot restore; placed at a
   position, scaled to a height; recorded in `games/<id>/assets-used.jsonl`), `audit_blocky_models` (lists Models in
   Workspace made only of plain Parts, each with the library model that fits best). .glb items: the tool says to
   upload them (upload_assets) and load the uploaded Model.
3. Gate `assetCheck`: a build turn that made objects from 4+ plain Parts (Studio Luau) or Blender primitives without a
   `find_asset` call is sent back once with that note; joins the compare and bot gates.
4. Prompt (build): library first. Before building objects, call find_asset per object, show a ```models block
   (object → library model → how it is used, or "built: why no model fits"), then build. The chat shows that block as a
   card. Cleanup: audit, show the list, [WAIT], then snapshot and swap.
5. Messages while it works go to the running turn at once, shown in the chat as "sent while working"; "stop" still
   stops. If Claude starts a new turn for it, RoMaker follows that turn.
6. A long job starts when the plan has 3+ steps and 1+ open; the cap stays the Settings value (default 10 h).
7. Chat layout: the latest plan in a side panel to the right of the messages; turns no longer pin the plan on top.

Not in scope: describing pictures with a model (owner chose free tags), deleting the agent's old blocky library items.
