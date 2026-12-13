# Chat like Claude Code (redesign piece 4) Implementation Plan

> Executed inline (native) in the session that wrote it. Spec: `docs/superpowers/specs/2026-12-03-romaker-redesign-design.md`,
> "New order of work" step 4 and "The owner's additions".

**Goal:** RoMaker's shared chat (Brainstorm, Build, Modeling, Animate, VFX, Reference, Director drawer) gets a model
picker, question cards with a picture and text, pictures shown as the agent works, and a Claude-Code-like composer.

**Already there (pieces 1 and 2b):** plan card from TodoWrite, step trail, "now doing" line, work log, sources,
memory chips, skills strip, auto skill check.

**Tech:** Electron main (`electron/agent.cjs`), React 19 (`src/components/Chat.jsx`, `ChatTurn.jsx`), `node --test`.

## Global constraints
- UI text in English, plain words; the owner reads Czech replies from the agent.
- No new dependencies. Existing design tokens in `src/styles.css`.
- Pictures load only from inside RoMaker (`agent:peek` limits) or arrive as data URLs from tool results.

## Tasks

1. **Per-chat model and effort** — `AgentHub.setChatOptions(id, {model, effort})` (whitelists: model
   `default|opus|sonnet|haiku|fable`, effort `default|low|medium|high|xhigh|max`), saved on the chat;
   `args()` uses `chat.model` / `chat.effort` before Settings and the mode; an idle process restarts, a busy one
   after its turn. IPC `agent:options`, preload `rm.agent.setOptions`. Tests in `electron/agentChats.test.cjs`.
2. **Questions block** — `src/lib/questions.js`: `parseQuestions(text)`, `stripQuestions(text)`,
   `answerText(questions, answers)`; fence ```` ```questions ```` with JSON `{questions:[{header, question, image,
   multi, options:[{label, description, image}]}]}` (or a bare array). Caps: 4 questions, 6 options. Tests in
   `src/lib/questions.test.js`. The system prompt of every mode explains the block (`QUESTIONS_NOTE`, tested).
3. **Question card UI** — `src/components/QuestionCard.jsx`: picture with text under it, option cards (picture,
   label, description), "Other" field, "Send answers"; only the newest unanswered card is active; an answered
   card shows the choices. Chat passes `send` and `answerable` to the turn.
4. **Pictures as it goes** — `collectPictures(blocks)` in `src/lib/chatTurn.js` (tool-result images, in order,
   with their step title) plus local `![caption](path)` images in the agent's text (`splitPictures(text)`), loaded
   through `rm.agent.peek`. Live turn: the newest picture large under the trail. Finished turn: a picture strip
   that stays visible when the work log folds. The prompt asks agents to show pictures (`PICTURES_NOTE`).
5. **Composer like Claude Code** — one rounded box: text on top, a toolbar under it with attach, the model picker
   (popover: model + effort), the MCP dots and the send button.
6. **Verify** — full suite, build, app screenshots of a fixture chat (plan, pictures, question card, model menu),
   fixture removed afterwards.

## Review focus
- A questions block with broken JSON shows nothing broken: the text stays readable, no card.
- Answering twice is impossible (card locks after send; old cards never re-activate).
- A picture path outside RoMaker shows a quiet "picture not available" instead of a broken image.
- Changing the model mid-turn does not kill the running turn.
- The picker shows the model the chat really runs (status) next to the chosen one.
