# TCFreussi

Preparation platform for the **TCF Canada**: timed practice series scored out of 699 with CEFR and NCLC conversion, an **AI speaking examiner with a talking avatar**, and a progress dashboard.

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
2. **Database**: open *SQL Editor*, paste `supabase/migrations/20261206000000_init.sql`, run it. (Or `npx supabase link --project-ref <ref> && npx supabase db push`.)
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
| `/entrainement/$epreuve` | Reading / listening series list |
| `/entrainement/$epreuve/$serie` | Test engine: timer, question grid, /699 scoring, corrections |
| `/expression-orale` | **AI speaking examiner** (3 tasks, talking avatar, /20 grade, NCLC, corrections) |
| `/connexion` | Sign in (email or username + password, Google) and sign up |
| `/mot-de-passe-oublie`, `/nouveau-mot-de-passe` | Password reset by email, password change |
| `/tarifs`, `/paiement/$plan` | DZD plans, BaridiMob / CCP details, payment declaration form with receipt upload |
| `/tableau-de-bord` | The student's own space: plan and expiry, scores and NCLC per skill, history, payments and their status, account |
| `/admin` | Admins only: check payments (reference, payer, receipt) and approve or refuse |
| `/api/auth/*` | Public Supabase config, username sign-in, username availability, email/OAuth callback |
| `/api/me`, `/api/attempts`, `/api/payments` | The signed-in student's account, practice history, payment declarations |
| `/api/admin/payments` | Admin list / approve / reject |
| `/api/eo/start` | Spends one speaking simulation and opens a 2-hour exam pass |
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
- Scenarios (task 2) and topics (task 3) are original and live in `src/lib/eo/content.ts`.

## Known limits
- Username sign-in goes through the app's server, so Supabase's per-IP sign-in rate limit applies to the server's address: raise it in *Auth → Rate Limits* as traffic grows. Email and Google sign-in go straight from the browser to Supabase.
- **Answer keys** for the reading/listening series ship to the browser; grade on the server for production.
- Paid series content is not built yet: locked series are placeholders.
