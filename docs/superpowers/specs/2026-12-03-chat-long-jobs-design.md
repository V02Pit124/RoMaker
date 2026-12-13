# Chat: quick edits and long jobs (design)

Status: built 2026-12-03 (electron/longJob.cjs, AgentHub.afterTurn/queueMessage, JobStrip in Chat.jsx, team-* subagents). Not built yet: the Overview report card from the job file.

## Why

The owner, verbatim: "chci aby build přejmenuj na chat, a odeber brainstorming, a mohl jsem tam dělat i úpravy na 10m,
nebo úpravy na 10h". Build is now the Chat; Brainstorming and the Director are gone from the menu. What is missing is a
way to give the Chat a job that runs for hours on its own: no questions, decide and log, keep going until it is done,
and leave a report for when the owner comes back.

## Goals

- The same Chat does both: a 10-minute fix while the owner watches, or a 10-hour job while the owner is away.
- A long job never stops to ask. It decides, writes down why, and puts the things only the owner can do
  (save, publish, uploads, licences) on a "needs you" list.
- The PC stays awake while a long job runs. A Stop button and a time/cost cap are always visible.
- Each visible step is checked against the references (screenshot, then a Critic score) before the next one.
- The team members (Modeler, Scripter, UI designer...) can be called from any chat: "udělej to přes Modelera".

Not goals: a mode switch the owner must click, a separate Director page, fixed phases (Design → World → Scripts → UI), running two long jobs in one game at once.

## Approaches

1. **One Chat agent that keeps going (recommended).** In a long job the agent writes its plan of small steps
   (TodoWrite, which the chat already pins on top), works through it, and when a turn ends with steps still open,
   RoMaker sends "continue with the next step" by itself. It is the same chat the owner talks to, it fits a small edit
   of an existing game as well as a whole new game, and it reuses Claude's own plan.
2. **Run the old phase pipeline (pipelineRunner) from the Chat.** Proven budget, checkpoints and Critic, but the fixed
   phases suit only "build a whole new game", not "rework the shop for 10 hours". It is the Director the owner said no to.
3. **A separate background session per job.** Isolated, but the owner cannot simply talk to it in the chat they started.

## Design (approach 1)

**Starting (no switch).** The owner clicks nothing (the owner, 2026-12-03: "nemusel jsem nic zaklikávat"). The Chat decides: when its plan has more than about 5 steps or will clearly take longer than ~30 minutes, it says one line ("Beru to jako dlouhý úkol: 12 kroků, asi 4 h. Stop zastaví.") and runs it as a long job. Small requests stay quick chats.

**Short messages during a long job.** The owner can type at any time without stopping the job ("jo", "ten plot hnědý", "přeskoč obchod"). RoMaker queues the message and hands it over at the next step boundary together with the continue message: "The owner wrote: ... Answer in one line, change the plan if needed, then continue." The agent answers briefly in the chat and keeps going. Only Stop (or "stop" typed) ends the job.

**Long job prompt.** Added to the Chat's system prompt while a long job runs:
- First write the plan: steps of about 10–30 minutes, each with something you can see or test.
- Never ask (no questions blocks). Decide from the brief, the memory, the skills and the references, and log every
  decision in the job file.
- After every visible step, take a screen_capture, compare it with the references, then call the Critic subagent.
  Under 8/10: fix it once, then move on and note what is left.
- Never save or publish the place. Put that, uploads and licence questions on the "needs you" list.

**The job file.** `games/<id>/jobs/<date>-<slug>.md` holds the request, the plan, a log of what was done, the decisions
("Rozhodl jsem: ... protože ...") and "needs you". The agent writes it as it goes, so a crash or restart can resume.

**Keeping going (RoMaker, main process).** When a long-job turn ends:
- If the plan has open steps, RoMaker waits 5 s and sends "Pokračuj dalším krokem plánu."
- It stops when every step is done, when the owner presses Stop, or when the cap is reached (default 10 h and the cost
  cap from Settings).
- It also stops after 3 turns in a row with no step completed, and writes "stuck at: ..." to the job file.
- If the agent crashes or the usage limit is hit, it waits (reusing pipelineRunner's limit and crash handling) and
  resumes from the job file.

**Staying awake.** `powerSaveBlocker.start("prevent-display-sleep")` while a long job runs, released when it ends.

**Team as subagents.** The `romaker-library` plugin already turns `library/agents/*.md` into subagents. Add
`library/team/*.md` the same way: one subagent per member, given its page as its instructions. Every chat gets them,
so "udělej to přes Modelera" works in a quick chat too. The Critic is one of them.

**Seeing it.** The chat bar shows "Long job · step 4/12 · 2 h 10 min · Stop". When the job ends, Overview's Report
card shows the job file's summary (Done / Decided / Needs you), and "Waiting for you" lists the needs-you items.

**Cleanup after it works.** Remove the unused Brainstorm.jsx, Director.jsx, src/director/* and PhaseLine. Keep the
parts of pipelineRunner and pipeline.cjs the long jobs use (limits, crashes, budget, notify), and delete the rest.

## Left to the builder

The exact wording of the continue message and the prompt lines. The step/time/Stop strip matches the model picker.
Where the cap lives in Settings: next to the existing cost limit.
