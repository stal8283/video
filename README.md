# TCFreussi

Preparation platform for the **TCF Canada**, built for Algerian candidates: 3 dated listening and 3 dated reading series (234 questions, graded on the server, CEFR first with the NCLC equivalent), 11 monthly writing combinations corrected /20 by AI, an **AI speaking examiner with a talking avatar** (70 task 2 situations with fact sheets, 78 task 3 topics), an Algeria guide, and a progress dashboard.

Stack: TanStack Start (React 19, Vite) on Cloudflare Workers, hosted on **Whop** (https://tcfreussi.whop.site, hosting only) · **Supabase** (accounts, database, receipt storage) · Tailwind CSS 4 · Claude API · ElevenLabs (optional).

Students create their own account (email + username + password, or Google). Payment is in **Algerian dinars by BaridiMob or CCP**, checked by hand: the student declares the transfer (reference, payer, date, optional receipt), an admin compares it with the CCP statement on `/admin` and approves it, which activates the plan for its duration.

## Run locally

```bash
npm install
npx supabase start               # local Supabase in Docker (applies supabase/migrations)
cp .dev.vars.example .dev.vars   # fill SUPABASE_* from `npx supabase status`
npm run dev                      # http://localhost:3000
```

Local confirmation and reset emails land in Mailpit at http://127.0.0.1:54324.

## Supabase setup (once)

1. Create a project at https://supabase.com (free tier is enough to start).
2. **Database**: open *SQL Editor* and run each file of `supabase/migrations/` in order (`20261206000000_init.sql`, `20261207000000_bank.sql`, `20261208000000_mock.sql`, then `20261209000000_grants.sql`, which gives the server role access to the tables — newer Supabase projects no longer do it by default). (Or `npx supabase link --project-ref <ref> && npx supabase db push`.)
3. **Auth → URL Configuration**: Site URL `https://tcfreussi.whop.site`, Redirect URLs `https://tcfreussi.whop.site/**`.
4. **Auth → Providers → Google**: enable it with a Google OAuth client (Google Cloud Console → Credentials → OAuth client ID, type *Web*, authorized redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`).
5. **Auth → SMTP**: plug in an email provider (Resend, Brevo…). Supabase's built-in sender only sends a couple of emails per hour, which is not enough for sign-up confirmations.
6. Optional, recommended: in *Auth → Email Templates*, make the confirm-signup and reset-password links point to `{{ .SiteURL }}/api/auth/callback?token_hash={{ .TokenHash }}&type=email` (and `type=recovery` for resets) so the links also work when opened on another device.
7. **First admin**: sign up on the site, then in SQL Editor run `update profiles set role = 'admin' where username = '<your username>';`
8. Give the app its keys (Project Settings → API), from your own terminal:

```bash
npx whop apps secrets set --secret SUPABASE_URL=https://<ref>.supabase.co --secret SUPABASE_ANON_KEY=... --secret SUPABASE_SERVICE_ROLE_KEY=...
```

## Deploy on Whop

Whop only hosts the site. The folder is linked to the app by `whop.app.json` (app `app_2lK2NquTAAJRAx`, account Stallion Inbox).

```bash
npx whop login
npx whop apps secrets set --secret ANTHROPIC_API_KEY=sk-ant-...
npx whop apps secrets set --secret ELEVENLABS_API_KEY=...        # optional
npx whop apps secrets set --secret PAY_HOLDER="Nom Prénom" --secret PAY_RIP=007999990... --secret PAY_CCP="0012345678 clé 90"
npx whop apps deploy
```

The `whop()` Vite plugin packs `dist/client` + `dist/server` into the archive Whop serves at `<name>.whop.site`.

## Environment

| Variable | Needed for | Without it |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Accounts and sign-in | Sign-in shows "pas encore activée" |
| `SUPABASE_SERVICE_ROLE_KEY` | Server access to the database (never sent to browsers) | Same |
| `ANTHROPIC_API_KEY` | Examiner replies and /20 grading (Claude) | Demo mode: scripted questions, no grade |
| `ELEVENLABS_API_KEY` | Natural examiner voice and server transcription | Browser voice + browser speech recognition (Chrome, Edge, Safari) |
| `ELEVENLABS_VOICE_ID` | Choose another ElevenLabs voice | Default premade voice |
| `PAY_HOLDER`, `PAY_RIP`, `PAY_CCP` | Payment details shown on `/paiement/<plan>` | "Coordonnées bientôt disponibles" |

## Features

| Route | What it does |
|---|---|
| `/` | Landing, NCLC calculator, pricing |
| `/entrainement/$epreuve` | Reading / listening: the 3 dated series (Série 1 free, 2 and 3 with a plan), the next one suggested |
| `/entrainement/$epreuve/$serie` | Test engine: official timer, question grid, one listen per document, graded on the server, justified corrections |
| `/expression-ecrite`, `/expression-ecrite/$combo` | Monthly writing combinations: 3 tasks, 60-minute timer, word meters, AI correction per criterion /20 with corrected version |
| `/guide-algerie` | Taking the TCF in Algeria: the 5 IFA centres, IFAL booking, fee range, scams, exam day, CEFR vs NCLC |
| `/examen-blanc` | **Full mock exam (2 h 47)**: training convocation, preparation checklist (sound and mic test, fullscreen), entry into an illustrated exam room with the supervisor's spoken instructions, then listening 35 min → reading 60 min → writing 60 min → speaking 12 min in a row, and a final verdict (overall CEFR = weakest skill, NCLC 7 check, all corrections) |
| `/expression-orale` | **AI speaking examiner** (3 tasks, talking avatar, /20 grade, NCLC, corrections) |
| `/connexion` | Sign in (email or username + password, Google) and sign up |
| `/mot-de-passe-oublie`, `/nouveau-mot-de-passe` | Password reset by email, password change |
| `/tarifs`, `/paiement/$plan` | DZD plans, BaridiMob / CCP details, payment declaration form with receipt upload |
| `/tableau-de-bord` | The student's own space: plan and expiry, scores and NCLC per skill, history, payments and their status, account |
| `/admin` | Admins only: check payments (reference, payer, receipt) and approve or refuse |
| `/api/auth/*` | Public Supabase config, username sign-in, username availability, email/OAuth callback |
| `/api/me`, `/api/attempts`, `/api/payments` | The signed-in student's account, practice history (read-only), payment declarations |
| `/api/series`, `/api/grade` | Series without their answers; server-side grading that also saves the attempt |
| `/api/ee/combinations`, `/api/ee/correct` | Writing combinations; AI correction (1 free per account, 30 per day with a plan) |
| `/api/eo/topics` | Task 2 situations and task 3 topics, without the examiner's fact sheets |
| `/api/admin/payments` | Admin list / approve / reject |
| `/api/eo/start` | Spends one speaking simulation and opens a 2-hour exam pass |
| `/api/mock/start` | Spends one speaking simulation and opens a 4-hour mock pass that also covers the mock's 3 writing corrections (they don't touch the free / daily writing allowance) |
| `/api/eo/*` | `turn`, `evaluate` (Claude), `tts`, `stt` (ElevenLabs): only answer inside an exam pass |

### Plans (`src/lib/plans.ts`)
| Plan | Price | Duration | Speaking simulations |
|---|---|---|---|
| Gratuit | — | — | 1 |
| Essentiel | 1 500 DA | 7 days | 3 |
| Intensif | 3 500 DA | 30 days | 10 |
| Premium | 7 000 DA | 90 days | 25 |

### Data and security (`supabase/migrations`)
- Tables: `profiles` (username, role, free-simulation counter, exam pass), `payment_requests`, `plan_grants` (one per approved payment, with its own simulation counter), `attempts`. Private storage bucket `receipts`.
- Row-level security is on for every table with no policies, so the public anon key cannot read or write anything. All data goes through the app's server routes, which check the session and then use the service-role key.
- A transfer reference can back only one live payment request. Approving is a conditional update, so a double click cannot grant twice.

### Speaking examiner (`src/components/eo`, `src/lib/eo`)
- Follows the TCF Canada format: Tâche 1 entretien dirigé (2 min), Tâche 2 interaction (2 min prep + 3 min 30), Tâche 3 point de vue (4 min 30).
- The avatar's mouth is driven every frame by the real audio volume (ElevenLabs audio through a Web Audio analyser) or by word-boundary events (browser voice). It blinks, nods while listening and reacts to the microphone level.
- A turn ends on "J'ai terminé", after 2.5 s of silence, or when the task timer runs out. Keyboard input is available for browsers without speech recognition.
- Claude (`claude-opus-5-5`) plays the examiner at low effort for fast replies and grades at high effort with a JSON schema. Server-side refusal fallbacks are enabled.
- The candidate picks a task 2 situation and a task 3 topic, or lets the app draw them. The examiner's fact sheet (task 2) and brief (task 3) are added on the server from the content bank: a stated price never changes, and objections are handled from the sheet.
- The grader follows the FEI grid (CEFR from the /20 mark) and never gives a punitive zero: a short but comprehensible answer is marked on what was said.

### Full mock (`src/components/mock`, `ExamRoom`, `WritingExam`)
- The 4 tests run back to back with the official durations; each timer starts when the candidate clicks, and a short pause is allowed between tests. Site header and footer are hidden and leaving the page asks for confirmation.
- Series not yet done are picked first (Série 1 only on the free plan). Every attempt saved during the mock is marked `mode: "simulation"`; training attempts are `"entrainement"`.
- Each test can still be taken on its own from `/entrainement/*`, `/expression-ecrite` and `/expression-orale`.
- Élise is a hand-drawn SVG portrait in a blurred office (video-call framing): lip-sync from the audio level, blinking, gaze and head motion, name plate and live audio meter.

### Content bank (`src/lib/bank`)
- `content.server.ts` and `series2.server.ts` are imported as-is from the TCF Canada Simulator beta (mohammedtoufik10-beep/Tcf-prep-app, "Beta v18"). The `.server` suffix keeps them out of the browser bundle: answers, justifications and examiner fact sheets only leave the server after correction.
- Listening and reading series are original "type examen" documents, labelled by month of publication (Série 1 — septembre 2026, …), never as real exam sessions. Writing and speaking topics reported by candidates keep their origin label; only the two FEI examples are labelled official.
- Comprehension scores are an estimate: correct answers / 39 × 699 (the real TCF weights questions by difficulty).

## Known limits
- Username sign-in goes through the app's server, so Supabase's per-IP sign-in rate limit applies to the server's address: raise it in *Auth → Rate Limits* as traffic grows. Email and Google sign-in go straight from the browser to Supabase.
- **Listening audio**: the 117 recorded MP3s of the beta are not in its repository, so documents are read aloud by the browser's French voices (two voices for dialogues). Host the recordings and point the player at them for exam-quality audio.
- The 2 h 47 full mock (all four tests in a row) from the beta is not ported yet; each test can be taken on its own.
