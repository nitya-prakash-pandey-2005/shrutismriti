# ShrutiSmriti · श्रुति स्मृति

**A hearing and memory check that needs no reading.**

ShrutiSmriti runs WHO's healthy-ageing check (ICOPE Step 1) entirely by voice, in the elder's own language, with a deeper hearing and memory module. It takes about 8 minutes. It finds hearing loss first, looks for treatable causes before any label, and sends each person to the help they are entitled to.

It is an **awareness and referral check, not a diagnosis.**

Built for *India Runs on Voice* (Scaler × Wispr Flow), Healthcare access theme. Built by voice with Wispr Flow.

## The problem

- About **88 lakh** Indians over 60 live with dementia (LASI-DAD), and most are never diagnosed.
- In the official pathway, the ASHA asks **one yes/no memory question** on the CBAC form. If the answer is yes, the next step is the **MMSE**, which asks the person to read, write, copy a drawing and subtract sevens.
- **56.5%** of Indians over 60 never went to school (LASI). For them, the test itself is the barrier.
- Hearing loss is one of the largest changeable risk factors for dementia, yet only **4.3%** of elders with hearing loss use a hearing aid.

## What the check does

| Step | What the elder does | Method |
|---|---|---|
| Consent | Says yes or no | Spoken consent |
| Hearing | Hears 3 digits in noise and says them back. 24 adaptive rounds | Digits-in-noise (Smits 2013). Referral cutoff −5.6 dB (Hindi DIN-H, 2024) |
| Ten words | Hears 10 words and repeats them, 3 trials | 10/66 Dementia Research Group adaptation of the CERAD list |
| Animals | Names animals for 60 s, in any mix of languages | Category fluency. Cross-language synonyms are counted once |
| Day and place | Says the day and where they are | ICOPE orientation |
| Words again | Recalls the 10 words | Delayed recall |
| Health questions | Answers yes or no about weight, appetite, eyes, hearing and mood | WHO ICOPE Step 1, PHQ-2, GDS-5 (Hindi GDS-H wording) |
| Chair rise | Stands up and sits down 5 times | ICOPE mobility (care if it takes over 14 s) |
| Family | A family member answers 6 yes/no questions | Brief CSI-D informant items |

**After the check:**
- **Result:** green, amber or red, spoken in the elder's language.
- **WHO ICOPE card:** one entry for each of the six domains.
- **Doctor's note:** a printable referral note that lists what to rule out first (B12, thyroid, depression, hearing, medicines).
- **Entitlement router:**
  - free hearing aid under Rashtriya Vayoshri Yojana;
  - Ayushman Vay Vandana card for people aged 70+;
  - NPHCE geriatric clinic;
  - Tele-MANAS 14416;
  - Elderline 14567.
- **ASHA follow-up list:** a recheck in 6 months uses an alternate word list.
- **Family mode:** a son or daughter in another city sends a link. The parent takes the check on their own phone, and the result comes back inside a link, so no server stores it.

### Fair scoring
- Thresholds depend on schooling. Education changes how well someone scores, but not how fast they decline, so each person is also compared with **their own earlier checks**.
- All scoring is deterministic code with unit tests. **An AI model never decides a result.**

## Voice: built on Wispr Flow

| How the elder answers | When to use it |
|---|---|
| **Wispr Flow** (default for Flow users) | Flow types what the elder says into ShrutiSmriti's focused answer box. Hold `Fn` on a laptop, or tap the Flow bubble on Android. Flow lists Hindi, Bengali, Tamil, Telugu, Kannada and many more languages. |
| **Phone listens** | Chrome's built-in recogniser starts and stops on its own. It is used for the fast hearing rounds and as the fallback when Flow is not installed. |
| **Sarvam** (optional) | The recording is transcribed by Sarvam Saaras, which covers all 22 Indian languages. Needs `SARVAM_API_KEY` on the server; without it, the app says "key not set". |
| **Helper taps** | Always available, for when there is no microphone. |

**What the elder hears:**
- **Pre-rendered voice:** the prompts, digits and words were rendered **once** with Sarvam Bulbul (`npm run voice`) and committed to `public/voice/`. So the running app needs **no key and pays nothing**. Recorded clips cover 11 languages: hi, bn, ta, te, gu, kn, ml, mr, pa, od, en. Hindi, Kannada, Tamil and English have every prompt recorded.
- **Other prompts:** use the phone's own voice.

## Run it

```bash
docker compose up --build
# open http://localhost:8080
```

It works with **no `.env` at all**. Keys only switch on optional features.

For development:

```bash
npm install
npm run dev          # site on http://localhost:5175, API on :8080
npm test             # unit tests: DIN staircase, scoring, parsing, router, share links, content packs, API
npm run shots        # full end-to-end check in Chrome + screenshots to docs/screens/ (needs npm run dev)
node scripts/probes.mjs  # browser regression probes: word playback, mic failure, Flow paste timing, Sarvam, broken links
npm run dev:https    # to use the microphone from a phone on the same Wi-Fi
```

### Environment variables (`.env.example`)

| Variable | Used for | Without it |
|---|---|---|
| `SARVAM_API_KEY` | `npm run voice` (one-off pre-render) and optional `/api/stt` | Pre-rendered voice still plays; Sarvam mode says "key not set" |
| `WISPR_API_KEY` | Reserved for direct Wispr Flow API integration (access is granted by Wispr) | People use the Wispr Flow app |
| `GROQ_API_KEY` / `GEMINI_API_KEY` | Optional: map an unfamiliar single animal word to an animal | Built-in lexicon only |
| `PORT` | Server port | 8080 |

## Languages

All **22 official languages of India plus English** are listed.

| Status | Languages |
|---|---|
| Validated source wording | Hindi (10/66 word list, GDS-H) |
| Team-reviewed | English |
| Full draft pack, awaiting native-speaker review | Kannada, Tamil, Telugu, Bengali, Marathi, Malayalam, Gujarati, Punjabi, Odia, Urdu |
| Uses the closest pack, clearly marked | Assamese (Bengali), Bodo, Dogri, Maithili, Nepali, Sanskrit, Santali, Sindhi (Hindi), Kashmiri (Urdu), Konkani (Marathi), Manipuri (English) |

The animal lexicon covers about 140 animals, with names in 12 languages plus romanised forms, so "naayi", "kutta" and "dog" count as one animal.

## Privacy and safety

- Results stay on the device, in IndexedDB. No account and no server database.
- Speech is turned into text by the listening service in use (Wispr Flow, Chrome or Sarvam), and the consent prompt says so.
- Family results travel inside the link (compressed, after the `#`). They are never sent to a server.
- No elder audio or health data is sent to any LLM. The optional word helper only ever sees single unfamiliar words, and it refuses longer input.
- The family never sees the word "dementia". Every result carries "awareness check, not a diagnosis".
- **Regulatory path:** CDSCO's Medical Device Software guidance (July 2026) classes software by its purpose. A screening and referral tool is likely Class A or B. ShrutiSmriti is framed as an awareness check, and a validation study comes before any clinical claim.

## Honest limits

- **Not yet validated.** The thresholds are provisional, drawn from ICMR-NCTB, LASI-DAD and DIN-H. The planned study has about 465 elders, at least half of whom never went to school. It will be run with a Bengaluru memory clinic (we would approach NIMHANS and CBR-IISc) and compared against specialist diagnosis and audiometry.
- **Hearing cutoff:** the −5.6 dB cutoff comes from Hindi listeners with standard (diotic) presentation. The antiphasic mode has no Indian cutoff yet.
- **Language drafts:** packs other than Hindi and English need native-speaker review.
- **Earphones:** uncalibrated earphones add variance. The self-check page (`#/selfcheck`) lets a team confirm test-retest agreement.

## Project structure

```
src/core/      parse, din (staircase), animals, scoring, router (entitlements), share (result links)   all pure + tested
src/content/   23 languages, 12 packs, shared multilingual animal lexicon
src/audio/     DIN level maths (tested) and Web Audio player
src/voice/     browser listening, Sarvam recording, speaker (pre-rendered voice first)
src/steps/     the nine steps of the check
src/screens/   home, setup, check, result, doctor's note, elders, family link, received result, self-check
server/        framework-free API handlers (shared by Vercel functions in api/ and the Docker server)
scripts/       render-voice (Sarvam, one-off), shots (end-to-end), dev
```

## Sources

Key sources:
- LASI-DAD prevalence: https://pmc.ncbi.nlm.nih.gov/articles/PMC10338640/
- LASI Wave 1 schooling: https://www.iipsindia.ac.in/sites/default/files/other_files/LASI_W1_Elderly_India.pdf
- 10/66 algorithm: https://doi.org/10.1016/S0140-6736(03)12772-9
- ICMR-NCTB: https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2021.661269/full
- Hindi DIN: https://doi.org/10.1007/s12070-024-04606-x
- Antiphasic DIN: https://doi.org/10.1097/aud.0000000000000775
- GDS in rural Hindi speakers: https://pubmed.ncbi.nlm.nih.gov/38689281/
- WHO ICOPE handbook (2nd ed.): https://www.who.int/publications/i/item/9789240103726
- Brief CSI-D: https://pmc.ncbi.nlm.nih.gov/articles/PMC3427892
- Rashtriya Vayoshri Yojana: https://alimco.in/WriteReadData/UserFiles/file/Rashtriya%20Vayoshri%20Yojana.pdf
- CDSCO MDSW guidance: https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf

## Licence

The code is MIT-licensed (see `LICENSE`). Clinical instruments, fonts and voice clips keep their own terms, listed in `THIRD_PARTY_NOTICES.md`.
