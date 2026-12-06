# TCFreussi

Preparation platform for the **TCF Canada**: timed practice series scored out of 699 with CEFR and NCLC conversion, an **AI speaking examiner with a talking avatar**, and a progress dashboard.

Stack: TanStack Start (React 19, Vite) on Cloudflare Workers, hosted on **Whop** (https://tcfreussi.whop.site) · Sign in with Whop · Tailwind CSS 4 · Claude API · ElevenLabs (optional).

Payment is in **Algerian dinars by BaridiMob or CCP**, checked by hand. Each plan is a free *waitlist* variant on Whop; the student sends the transfer reference through Whop's page, the owner approves it on `/admin` (or in the Whop dashboard), and Whop grants a membership that expires after the plan's duration.

## Run

```bash
npm install
cp .dev.vars.example .dev.vars   # add your keys (optional, see below)
npm run dev                      # http://localhost:3000
npm run build && npm run preview # production build on the Workers runtime
```

## Deploy on Whop

The folder is linked to the app by `whop.app.json` (app `app_2lK2NquTAAJRAx`, account Stallion Inbox).

```bash
npx whop login
npx whop apps secrets set --secret ANTHROPIC_API_KEY=sk-ant-...
npx whop apps secrets set --secret ELEVENLABS_API_KEY=...        # optional
npx whop apps secrets set --secret PAY_HOLDER="Nom Prénom" --secret PAY_RIP=007999990... --secret PAY_CCP="0012345678 clé 90"
npx whop apps deploy
```

Sign-in only works on the deployed site (the token exchange uses the company key that Whop hosting injects). The callback `https://tcfreussi.whop.site/api/oauth/callback` is registered on the app.

The `whop()` Vite plugin packs `dist/client` + `dist/server` into the archive Whop serves at `<name>.whop.site`.

## Environment

| Variable | Needed for | Without it |
|---|---|---|
| `ANTHROPIC_API_KEY` | Examiner replies and /20 grading (Claude) | Demo mode: scripted questions, no grade |
| `ELEVENLABS_API_KEY` | Natural examiner voice and server transcription | Browser voice + browser speech recognition (Chrome, Edge, Safari) |
| `ELEVENLABS_VOICE_ID` | Choose another ElevenLabs voice | Default premade voice |
| `PAY_HOLDER`, `PAY_RIP`, `PAY_CCP` | Payment details shown on `/paiement/<plan>` | "Coordonnées bientôt disponibles" |

`APP_ID`, `WHOP_ACCOUNT_ID` and `WHOP_API_ORIGIN` are provided by Whop hosting.

## Features

| Route | What it does |
|---|---|
| `/` | Landing, NCLC calculator, pricing |
| `/entrainement/$epreuve` | Reading / listening series list |
| `/entrainement/$epreuve/$serie` | Test engine: timer, question grid, /699 scoring, corrections |
| `/expression-orale` | **AI speaking examiner** (3 tasks, talking avatar, /20 grade, NCLC, corrections) |
| `/tarifs`, `/paiement/$plan` | DZD plans, BaridiMob / CCP instructions, link to submit the transfer reference |
| `/tableau-de-bord` | Plan, expiry, pending payment, best scores, NCLC per skill, remaining speaking sessions |
| `/admin` | Owner only (Whop admins of the account): approve or refuse payment requests |
| `/api/oauth/*` | Sign in with Whop (OAuth 2.1 + PKCE), session cookies, sign-out |
| `/api/me` | Signed-in user, active plan from Whop memberships, allowance, pending requests |
| `/api/eo/start` | Spends one speaking simulation and opens a 2-hour exam pass |
| `/api/eo/*` | `turn`, `evaluate` (Claude), `tts`, `stt` (ElevenLabs): only answer inside an exam pass |

### Plans (`src/lib/plans.ts`)
| Plan | Price | Duration | Speaking simulations | Whop product / variant |
|---|---|---|---|---|
| Gratuit | — | — | 1 | — |
| Essentiel | 1 500 DA | 7 days | 3 | `prod_y6i2GjzEeWAVe` / `plan_1geYSnKePbT5V` |
| Intensif | 3 500 DA | 30 days | 10 | `prod_DLgPSd7b0efnY` / `plan_Y9Kcn5Y3GF3Sh` |
| Premium | 7 000 DA | 90 days | 25 | `prod_umAA7CvQicPgn` / `plan_I46Y2xB47u0WW` |

Simulation counters live in the Whop member's metadata, one counter per membership, so a new purchase starts from zero.

### Speaking examiner (`src/components/eo`, `src/lib/eo`)
- Follows the TCF Canada format: Tâche 1 entretien dirigé (2 min), Tâche 2 interaction (2 min prep + 3 min 30), Tâche 3 point de vue (4 min 30).
- The avatar's mouth is driven every frame by the real audio volume (ElevenLabs audio through a Web Audio analyser) or by word-boundary events (browser voice). It blinks, nods while listening and reacts to the microphone level.
- A turn ends on "J'ai terminé", after 2.5 s of silence, or when the task timer runs out. Keyboard input is available for browsers without speech recognition.
- Claude (`claude-opus-5-5`) plays the examiner at low effort for fast replies and grades at high effort with a JSON schema. Server-side refusal fallbacks are enabled.
- Scenarios (task 2) and topics (task 3) are original and live in `src/lib/eo/content.ts`.

## Known limits
- **Practice history** (reading/listening scores, speaking grades) is still stored in the browser, so it does not follow the student to another device. Moving it server-side needs a database (see the Whop skill's database guide).
- **Answer keys** for the reading/listening series ship to the browser; grade on the server for production.
- Paid series content is not built yet: locked series are placeholders.
