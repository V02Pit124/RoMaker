# RoMaker animator — design (approved 2026-12-01)

## Intent
The owner wants a simple but genuinely good animation tool inside RoMaker that they, a beginner, can use
themselves. Claude helps from a chat in the same tab ("dolaď…"). Everything is R6 (owner's decision,
2026-12-01). Finished animations go to the library and, with one button, into the open Roblox Studio.

## Goals
- Pose an R6 character by clicking a body part and rotating it, or by dragging a hand, foot or head.
- Keyframes on a timeline: play, loop, speed, scrub, move keys, copy/paste, mirror left↔right, undo/redo.
- Simple mode (poses, drag, timeline) and Advanced mode (exact angles, easing per key, onion skin).
- Starter animations and poses that are RoMaker's own (not copied from any pack).
- Chat in the tab edits the open animation; the editor reloads it at once and Ctrl+Z undoes it.
- Save to `library/animations/RoMaker/`; "Insert into Studio" puts a KeyframeSequence into the open place and
  a preview R6 dummy.
- Open existing R6 KeyframeSequences from the library (.rbxm/.rbxmx) to edit them.

## Non-goals
R15, other rigs (pets, objects), cameras, IK chains (R6 limbs are single parts), uploading through Open Cloud,
facial animation.

## Anti-goals
A tool a beginner cannot use without reading docs; output that looks different in Roblox than in RoMaker.

## Approaches considered
1. **Own editor + JSON source file that both the editor and Claude edit (chosen).** The editor auto-saves
   `<name>.anim.json` (friendly angles in degrees); Claude edits the same file; the editor watches the
   library and reloads. Export to `.rbxmx` on save/insert. Simple, robust, undoable.
2. Claude drives the editor through tools (an MCP server inside RoMaker). More moving parts, no benefit for
   a single open file.
3. Use Roblox Studio's own Animation Editor. Not beginner-friendly, no chat, and the vault forbids it.

## Decisions
- **Rig math = Roblox R6:** parts HumanoidRootPart/Torso 2×2×1, Head 2×1×1, limbs 1×2×1; standard Motor6D
  C0/C1 (RootJoint, Neck, Right/Left Shoulder, Right/Left Hip). `Part1 = Part0 · C0 · Transform · C1⁻¹`.
- **Friendly angles:** per joint `rot: [pitch, yaw, roll]` in degrees, in the character's axes (X right,
  Y up, Z back), Euler order YXZ, applied in the parent part's frame. `Transform = Rj⁻¹ · R · Rj` where `Rj`
  is the rotation of C0. +pitch swings a hanging limb forward; +roll swings the right arm out (left arm in);
  +yaw turns left. The Torso (root) may also have `pos: [x, y, z]` in studs.
- **Keys** are sparse per joint, like Roblox Poses. A key's easing applies to the segment after it.
  Styles: Linear, Constant, Cubic, Elastic, Bounce; directions In, Out, InOut.
- **Export:** KeyframeSequence (Loop, Priority) → Keyframe (Time) → Pose tree HumanoidRootPart (Weight 0) →
  Torso → Head/arms/legs; unkeyed parent poses Weight 0; Pose.CFrame = Transform.
- **Files:** `library/animations/RoMaker/<name>.anim.json` (source) + `<name>.rbxmx` (Roblox file, shows in
  Assets).
- **Chat:** new chat mode `animate` (Read/Edit/Write/Glob/Grep/Skill, no MCP), bound to the open file; skill
  `romaker-animator` documents the format and animation craft.
- **Studio:** main-process IPC runs `execute_luau` to create `ServerStorage › RoMaker Animations › <name>` and
  a `Workspace › RoMaker Preview (R6)` dummy whose script plays it in Play mode
  (AnimationClipProvider:RegisterKeyframeSequence; Studio-only temporary id). The owner publishes the sequence
  from Studio to get a real id.
- **Vault rule:** "animations only in Blender" changes to: R6 animations are made in RoMaker's animator.

## Left to the builder
Exact layout and styling (RoMaker's existing look), preset contents, snapping (1/30 s), keyboard shortcuts.
