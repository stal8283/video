# Les « moments d'examen » — comment on rend la simulation authentique

The examiner is only as real as the moments it knows. This file explains what
is in the corpus (`data/exam-moments.json`), where each piece comes from, and
how we keep collecting new ones.

## What a "moment" is

A moment is anything an examiner says or does that a candidate should not meet
for the first time on exam day:

| Kind | Example in the corpus | Where the simulator uses it |
|---|---|---|
| Instruction (consigne) | "Tâche 2… Vous avez deux minutes pour vous préparer…" | read aloud at the start of each task |
| Follow-up (relance) | candidate says "ingénieur" → "Depuis combien de temps faites-vous ce métier ?" | Tâche 1 |
| Pressure on silence | "Je vous écoute." → "Prenez votre temps, mais continuez." → change of question | every task, after ~7 s of silence |
| Pressure on a thin answer | "C'est-à-dire ?" / "Vous pouvez donner un exemple ?" | answers under ~6 words |
| Interruption | "Pardon, je vous interromps…" + a precise question | after ~40–55 s of non-stop talk (recited answers) |
| Role-play fact sheet | the chalet costs 1,400 $ in July, no pets, 2 h from Montréal | Tâche 2: the examiner only answers what is asked |
| Question back | "Vous seriez combien ?" | Tâche 2, occasionally, like a real person |
| Redirect | "C'est à vous de me poser des questions." | Tâche 2, when the candidate stops asking |
| Counter-argument | "Mais est-ce qu'il ne vaut pas mieux aider les gens près de chez soi ?" | Tâche 3 |
| Probe on a word | "Qu'entendez-vous exactement par « solidarité » ?" | Tâche 3, reuses the candidate's own word |
| Deflection | "Ce qui m'intéresse, c'est votre point de vue à vous." | Tâche 3, when asked "et vous ?" |
| Language switch | "En français, s'il vous plaît." | "okay", "wallah", "yaani"… |
| The clock wins | the task stops mid-sentence, then "Merci, nous passons à la tâche suivante." | end of every timer |

## Sources and honesty rules

- **Timings:** official FEI — 12 min total, T1 2:00 (no prep), T2 5:30 (2:00 prep with
  notes + 3:30 exchange), T3 4:30 (no prep). Not the 12:45 used by Pack Ayoub.
  Checked by an automated test (`test/scripted-brain.test.js`).
- **Official examples:** only two — pet-sitting (T2) and humanitarian activity (T3),
  from the FEI candidate manual. Marked `"source": "officiel_fei"`.
- **Everything else is `"type_examen"`:** written by us in the exam's style. Real
  TCF topics are confidential; never present a training topic as a real one.
- **Examiner behaviour** (neutral, no praise, no correction, one question at a time,
  pushes for detail, plays devil's advocate in T3) comes from the FEI format
  description and prep-site accounts in the research files. It is a reasonable
  model, not a verified script — that is what the collection loop is for.

## The collection loop (keep collecting)

1. **In the product.** After every mock, the results page asks candidates who
   already sat the real TCF to describe one moment (centre, month, task, type,
   free text). Entries land in `data/collected-moments.jsonl` with
   `"statut": "a_verifier"`. We ask for the *type of situation*, never a
   verbatim confidential topic.
2. **Review (weekly).** Read the new entries. A moment goes into the corpus when
   at least two independent candidates describe the same behaviour, or when it
   matches FEI documentation. Algeria-specific logistics (IFA centres, how the
   room is set up, speaking on the same day or the next) go into the centre
   guides, not the examiner.
3. **Add it.** Edit `data/exam-moments.json` — the running server reloads it
   automatically. Run `npm test` to check the file is still well-formed.
4. **Ship monthly.** Like Pack Ayoub's monthly topics, but for examiner
   behaviour as well as subjects.

### What we still want to collect (priority order)

- How often real examiners interrupt in T3, and after how long.
- What examiners do when a T1 candidate runs out of things to say before 2:00.
- Whether T2 examiners ask questions back, and how much they volunteer.
- How the T3 subject is delivered in Algerian IFA centres (read aloud only, or
  also shown on paper?).
- Whether speaking happens the same day as the written tests at each IFA centre
  (still unverified in the research).
- Accent and pace of examiners at IFA Alger / Oran / Constantine / Annaba / Tlemcen.

### Template for a moment found elsewhere (YouTube, forums, interviews)

```json
{ "kind": "relance", "tache": 3, "text": "…", "trigger": "…",
  "source": "candidate account, IFA Oran, 2026-10", "confirmations": 2 }
```
