# Helpers: one lead Chat, focused helper agents that never cross

Owner, 2026-12-04: "instead of doing everything in one chat in order, agents would each focus on one thing, but they must
not cross each other". Choices: quality first ("co nejkvalitněji"), show the split then go, Studio lock + own folder,
side panel with the plan.

## Approaches
- Separate sessions per piece: clean, but nobody keeps the game consistent and the owner talks to many chats. Dropped.
- **One lead Chat with team-* helpers (Claude Code subagents)** inside its process: the owner still talks to one agent,
  each helper gets a clean context and its own skills, RoMaker guards Studio with hooks. Picked.
- Lead does everything itself (today): context fills up, quality drops on long jobs.

## Design
1. **Split card.** For a task with 2+ separable pieces the Chat shows a ```helpers block, one line per piece:
   `helper | piece | Studio folder` (folder `-` when the piece does not touch Studio), then starts at once.
2. **Who runs when (quality first).** Pieces that do not touch Studio (Blender models, library search, UI/scripts as
   files) may run at the same time. Studio pieces run one at a time. After each piece the Chat checks it (screenshot,
   compare_with_reference, team-critic score ≥ 8) and sends it back to the helper or fixes it before the next one.
3. **Studio lease (hook, electron/studioLease.cjs).** PreToolUse on Roblox_Studio and romaker tools, per chat settings:
   - the lead Chat (no agent_id) is never blocked;
   - helpers may not Play, save, snapshot, restore or run the bot (the lead's job): denied with the reason;
   - a helper's Studio write takes the lease; another helper's write waits (polls) until it is free, up to 20 min,
     then is denied with "do your work outside Studio first";
   - reads (screenshots, tree, scripts, console) never wait;
   - the lease frees on SubagentStop of its holder, or after 10 min without a Studio call.
   The lease file (data/studio-lease.json) is global: there is one Studio.
4. **Own folder.** Each Studio piece names its folder in Workspace (or StarterGui/ServerScriptService for UI/scripts);
   the helper's page and a SubagentStart note say: change only inside it, report what you changed and where.
5. **Side panel.** Under the plan: each helper (from the turn's Agent calls), its piece, state (working / waiting for
   Studio / done / failed) and time; which helper holds Studio.

## Left to the builder
Hook overhead (one short node start per Studio call); exact read-only tool list; how the panel matches waiting helpers
(by agent type).
