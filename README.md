# Simulateur TCF Canada — Expression orale

A virtual exam room for the TCF Canada speaking test, built for Algerian candidates.
The candidate sits across from an examiner avatar that speaks, listens, follows up,
interrupts, plays the role in Tâche 2 and pushes back in Tâche 3, on the official
FEI clock: **12 min — T1 2:00 · T2 2:00 prep + 3:30 · T3 4:30**.

This is the first piece of the product plan (*How we beat Pack Ayoub*): the speaking
room, which is what no competitor has. Listening, reading and writing come next.

## Run it

```bash
npm install
npm start            # http://localhost:3000 — open in Chrome or Edge
```

| Variable | Effect |
|---|---|
| `ANTHROPIC_API_KEY` | Turns on the **live AI examiner** (Claude, `claude-opus-5-5`) and the detailed AI correction. Without it, the examiner runs in offline scripted mode. |
| `EXAMINER_MODEL` | Override the model (e.g. a faster one if replies feel slow). |
| `EXAMINER_MODE=scripted` | Force the offline examiner even with a key. |
| `ELEVENLABS_API_KEY` | Natural examiner voice. Without it, the browser's French voice is used. `ELEVENLABS_VOICE_ID` to change the voice. Fixed lines are cached in `data/tts-cache/`. |
| `PORT` | Default 3000. |

Speech recognition uses the browser's Web Speech API (Chrome / Edge). In other
browsers the candidate can type answers. `?vitesse=10` in the URL runs the clock
10× faster, for testing only.

## How the "in the room" feeling works

- **Turn-taking** (`public/js/app.js`): the mic level and the speech recogniser decide
  when the candidate has finished (≈1.6–2.3 s of quiet), when they are stuck
  (≈7 s of silence → the examiner relaunches) and when they are reciting
  (40–55 s non-stop → the examiner cuts in with a precise question).
- **The clock is the boss**: when a task's time is up, the examiner stops
  everything, even mid-sentence, and moves on — like the real exam.
- **Exam conditions by default**: no transcript or captions on screen, notes only
  during Tâche 2, "REC" light, convocation and waiting room before entering.
- **Examiner brain** (`src/live-brain.js`, `src/scripted-brain.js`): the live mode gives
  Claude the examiner rules, the task brief, the role's fact sheet (T2) or the
  counter-arguments (T3), and the conversation so far; replies are one or two
  spoken sentences. If a live call fails, the scripted examiner answers instead,
  so the exam never stalls.
- **After the exam**: replay of the recording, full transcript, a score /20 per task,
  an NCLC estimate (NCLC 7 = 10/20), and corrections quoting the candidate's own
  sentences (AI mode). Always labelled *indicative, not official*.

## The exam-moments corpus

`data/exam-moments.json` holds every examiner line, follow-up, role-play fact sheet
and Tâche 3 counter-argument. It is the thing to keep growing — see
[`docs/exam-moments.md`](docs/exam-moments.md) for sources, honesty rules
(only 2 official FEI examples; the rest is *type examen*) and the collection loop
(candidates report moments from their real exam on the results page →
`data/collected-moments.jsonl` → weekly review → corpus).

## Tests

```bash
npm test
```

Checks the official timings, and the offline examiner's behaviour: follow-ups,
pushing short answers, answering only what is asked in role, redirecting a
candidate who stops asking questions, counter-arguments and deflection in T3.

## Not done yet

- Listening / reading / writing simulators and the full 2 h 47 mock.
- Accounts, DZD checkout (CCP / BaridiMob), dashboard.
- A video-realistic avatar (the current one is an animated illustration with
  lip movement, blinking, nods and note-taking).
- TEF Canada (different speaking format — needs its own examiner flow).
- Calibrating AI scores against real exam results.
