# TCF Canada simulator — beta status and next steps
Updated 2026-12-01. Built from Toufik's round 1–4 summary. The beta code itself
was not reviewed here (it is not in this repository), so everything below
comes from that summary.

## Where the product stands
A TCF Canada simulator for Algerian candidates, in French only. What it sells
is the live exam room: an avatar examiner that talks, listens and interrupts.
The starting price is 5,000 DA/month, a placeholder until the pricing study.
Payment is by CCP / BaridiMob.

| Round | What shipped |
|---|---|
| 1 | Full exam room: waiting room, IFA centre choice, 4 sections at FEI timings (2 h 47). Live speaking avatar (T1 / T2 / T3). Listening audio plays once. Reading justified with exact quotes. Writing corrected by criterion. NCLC calculator, Algeria guide, dashboard with the weakest skill flagged. |
| 2 | Live on-screen transcription. Interruptions at about 20 s in T3 and 25 s in T1. Two-voice listening dialogues. Full 39-question listening and reading series. The full mock runs end to end. |
| 3 | Candidate-reported topics: 70 T2 situations, 78 T3 subjects, 8 standard T1 questions, a July 2026 writing set. All labelled "rapporté par des candidats". |
| 4 | Results lead with the CECR level for each skill; the weakest skill sets the overall level; NCLC shown small as the immigration equivalent. 3 dated listening/reading series that rotate. |

## Analysis — what to change

### 1. The interruptions come too early (answer to "your verdict")
An interruption at about 20 s in T3 cuts the candidate off before the argument
has formed. T3 lasts 4 min 30 and rewards continuous, structured speech
(opinion, two or three arguments, an example, a reaction to objections). At
20 s a B2 candidate has barely stated their position. If the product keeps
cutting them there, it trains short answers, which costs points on exam day.

The real job of an interruption is to break up a memorised monologue and to
test reactions. Recommended settings:

| Task | Now | Recommended | Logic |
|---|---|---|---|
| T1 (examiner-led Q&A) | ~25 s | **35–45 s** | Let them finish a full self-presentation, then move on. |
| T2 (candidate asks) | — | **~45 s** without a question | Redirect: "C'est à vous de me poser des questions." |
| T3 (opinion) | ~20 s | **60–90 s** for the first one, then every 45–60 s | First let them build the argument, then push back with a counter-argument or "un exemple ?". |

Make it adaptive as well: interrupt sooner when the speech sounds recited (long,
fluent, with no hesitation and no link to the examiner's last question), and
later when the candidate is clearly building an argument. Also never interrupt
during the first 30 s of T3.

This is a calibration from the format, not a measured fact. The collection loop
(the "moments" form) should ask candidates how soon real examiners cut in, and
the thresholds should then follow the answers.

### 2. The real-topics banks are the product's strongest asset and its biggest risk
Candidate-reported subjects are what candidates pay for; Pack Ayoub's monthly
topics show that. Three things to settle:

- **Rules.** TCF content is confidential, and candidates normally commit not to
  disclose it. Publishing reported subjects is common practice, but it carries a
  legal and reputational risk. Before launch, check the FEI candidate rules and
  keep the wording at "type de sujet rapporté", not a verbatim copy.
- **Source and date for each subject.** Keep a month, a country or centre, and
  a number of confirmations for each subject, and rank by recency and frequency.
- **Audience.** "Juillet 2026, Yaoundé" is a Cameroon session. Since the product
  is for Algerians only, tag each subject's origin and favour subjects reported
  from IFA Algérie. Keep the others, but say where they come from.

### 3. "Dated" listening/reading series can mislead
The Sept/Oct/Nov 2026 names suggest these series match real sessions. They are
new training recordings. Even if the app says so, the label alone can make
people think they are past papers. Rename them as "Série 1, 2, 3 (publiée en
novembre 2026)", or keep the month as a *publication* date that is visibly
marked as such.

### 4. Keep NCLC visible: it is why they take the exam
Leading with the CECR level is right for teaching. But the candidate's real
question is "Do I reach NCLC 7 in all four skills?". Recommendation: one line at
the top, "NCLC 7 atteint : 3 compétences sur 4 — il manque l'expression orale",
then the CECR level for each skill. Note too that the real attestation gives no
overall level; IRCC looks at each skill separately. Present "your level = your
weakest skill" as the product's rule, not as the official result.

### 5. What has not been tested yet must be tested before beta users
- Run the 60-minute writing section and the 12-minute speaking section in real
  time, from start to finish, at least once each. Run a full 2 h 47 mock in one
  sitting on a mid-range Android phone over Algerian 4G.
- Score sanity check: 5–10 people with a known recent TCF result take the mock,
  and their scores are compared skill by skill. Without this, scores are a guess.
- /699 scale for listening/reading: document how the weighting by difficulty is
  calculated. Otherwise show the CECR band only.

### 6. The series pool is too small
With 3 series, the 4th mock repeats the first. A paying user doing a mock every
week sees repeats in month one. Target: 1 new series a month as the minimum,
with 6 in stock at launch.

## Next steps — in priority order
1. **Fix before more users:** interruption timings (§1), series labels (§3),
   NCLC 7 line (§4), the real-time runs (§5).
2. **Free full mock with no card.** This is how people sign up: they discover
   their level and weakest skill, then pay to work on it. One free mock per
   phone number.
3. **Practise across the whole topic bank.** Cycle through all ~150 reported
   subjects (filter by task, month and frequency) instead of the same few.
   Mark which ones the user has already done.
4. **Progress tracking.** CECR / NCLC per skill over time, mocks done, the next
   thing to fix. This is what keeps people subscribed after the first month.
5. **More series:** 1 a month (§6).
6. **Booking-wave alerts.** Seats at IFA fill in hours. Alerts by WhatsApp /
   push when a new wave opens. Needs a reliable signal: IFA/IFAL pages and
   official Facebook pages, checked by a person at first. Never sell or reserve
   seats, only alert, as the scam warning says.
7. Phase 2: TEF Canada (separate flow), human examiner via Zoom.

## Decisions waiting on Toufik
- Interruption timings: agree to 35–45 s (T1) / 60–90 s (T3)?
- Real topics: check the FEI rules; Algeria-first ranking.
- Brand name; TEF timing; human examiner at launch or later.
- Pricing study (5,000 DA is a placeholder).
- Pack Ayoub inside dashboard access (phase-2 study).
- Where the beta code lives, so these changes can be made in it.
