# TCFreussi

Preparation platform for the **TCF Canada**: timed practice series scored out of 699 with CEFR and NCLC conversion, an **AI speaking examiner with a talking avatar**, and a progress dashboard.

Stack: TanStack Start (React 19, Vite) on Cloudflare Workers, hosted on **Whop** · Tailwind CSS 4 · Claude API · ElevenLabs (optional).

## Run

```bash
npm install
cp .dev.vars.example .dev.vars   # add your keys (optional, see below)
npm run dev                      # http://localhost:3000
npm run build && npm run preview # production build on the Workers runtime
```

## Deploy on Whop

```bash
npm i -g @whop/cli && whop login
whop apps init --app <app_id>           # or: whop apps deploy --app <app_id> to link this folder
whop apps secrets set --secret ANTHROPIC_API_KEY=sk-ant-...
whop apps secrets set --secret ELEVENLABS_API_KEY=...      # optional
whop apps deploy
```

The `whop()` Vite plugin packs `dist/client` + `dist/server` into the archive Whop serves at `<name>.whop.site`.

## Environment

| Variable | Needed for | Without it |
|---|---|---|
| `ANTHROPIC_API_KEY` | Examiner replies and /20 grading (Claude) | Demo mode: scripted questions, no grade |
| `ELEVENLABS_API_KEY` | Natural examiner voice and server transcription | Browser voice + browser speech recognition (Chrome, Edge, Safari) |
| `ELEVENLABS_VOICE_ID` | Choose another ElevenLabs voice | Default premade voice |

## Features

| Route | What it does |
|---|---|
| `/` | Landing, NCLC calculator, pricing |
| `/entrainement/$epreuve` | Reading / listening series list |
| `/entrainement/$epreuve/$serie` | Test engine: timer, question grid, /699 scoring, corrections |
| `/expression-orale` | **AI speaking examiner** (3 tasks, talking avatar, /20 grade, NCLC, corrections) |
| `/tableau-de-bord` | Best scores, NCLC per skill, history, remaining speaking sessions |
| `/api/eo/*` | Server routes: `config`, `turn`, `evaluate` (Claude), `tts`, `stt` (ElevenLabs) |

### Speaking examiner (`src/components/eo`, `src/lib/eo`)
- Follows the TCF Canada format: Tâche 1 entretien dirigé (2 min), Tâche 2 interaction (2 min prep + 3 min 30), Tâche 3 point de vue (4 min 30).
- The avatar's mouth is driven every frame by the real audio volume (ElevenLabs audio through a Web Audio analyser) or by word-boundary events (browser voice). It blinks, nods while listening and reacts to the microphone level.
- A turn ends on "J'ai terminé", after 2.5 s of silence, or when the task timer runs out. Keyboard input is available for browsers without speech recognition.
- Claude (`claude-opus-5-5`) plays the examiner at low effort for fast replies and grades at high effort with a JSON schema. Server-side refusal fallbacks are enabled.
- Scenarios (task 2) and topics (task 3) are original and live in `src/lib/eo/content.ts`.

## Before launch
- **Accounts and payments**: sign-in, plans and the speaking allowance are still local demo stand-ins (`src/lib/store.ts`). Next step: Whop OAuth sign-in, membership checks on the server, and Whop checkout links for each plan.
- **Protect the AI routes**: `/api/eo/turn` and `/api/eo/evaluate` only bound request sizes. Once Whop sign-in exists, require a valid membership there so the Claude key can't be used anonymously.
- **Answer keys** for the reading/listening series ship to the browser; grade on the server for production.
