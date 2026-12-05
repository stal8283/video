# TCFreussi

Preparation platform for the **TCF Canada** (Test de connaissance du français): timed practice series in real exam conditions, weighted score out of 699, CEFR level and NCLC (Canadian Language Benchmarks) conversion, progress dashboard.

Stack: Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## What's in the core

| Route | What it does |
|---|---|
| `/` | Landing page, NCLC calculator, pricing |
| `/entrainement/comprehension-ecrite` | Reading series list (free + locked premium placeholders) |
| `/entrainement/comprehension-orale` | Listening series list |
| `/entrainement/[epreuve]/[serie]` | **Test engine**: countdown timer, question grid, auto-submit at 0, detailed correction |
| `/tableau-de-bord` | Best score / NCLC per skill, score trend, attempt history |
| `/tarifs` | Plans (Essentiel / Intensif / Premium) |
| `/connexion` | Sign in / sign up |

### Scoring (`src/lib/scoring.ts`)
- 39 questions weighted by difficulty: A1 3 pts ×4, A2 9 ×6, B1 15 ×9, B2 21 ×10, C1 26 ×6, C2 33 ×4 = **699**.
- Shorter series are scaled proportionally to /699.
- CEFR bands (A1 100–199 … C2 600–699) and IRCC NCLC tables for CE, CO, EE and EO (/20).

### Content (`src/lib/content/`)
- `ce-serie-1.ts`: a full 39-question original reading series (A1 → C2), each with an explanation.
- `co-demo.ts`: a 10-question listening demo. Audio is read by the browser's French speech synthesis from the transcript, playable **once**, like the real exam.
- Options are shuffled deterministically per series so correct answers spread across A–D.
- To add a series: create a file with the same `Series` shape and add it to `SERIES` in `index.ts`. For listening, add an `audio` URL field and swap the TTS player for an `<audio>` element.

## Demo shortcuts to replace before launch
- **Auth** (`src/lib/store.ts`, `/connexion`): profile and attempts are stored in `localStorage`. Replace with Clerk or Auth.js plus a database (e.g. Postgres + Prisma).
- **Payments** (`PricingCards.tsx`): choosing a plan activates it locally. Replace with Stripe Checkout and a webhook that sets the plan and expiry.
- **Answer keys** ship to the browser. In production, grade on the server (route handler / server action) and gate premium series server-side.

## Next steps
- Expression écrite simulator (3 tasks, word count, AI feedback on a /20 rubric)
- Expression orale AI examiner (speech-to-text → LLM role-play → text-to-speech, credit-metered)
- Full mock exam and PDF level certificate
- Monthly speaking/writing topics (CMS)
