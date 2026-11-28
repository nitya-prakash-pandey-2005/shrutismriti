# ShrutiSmriti: design

Date: 28 Nov 2026. Team Dhwani, Scaler × Wispr Flow "India Runs on Voice", Round 2 (Healthcare access). The build is due 30 Nov 2026 at 11:59 pm IST.

## 1. Intent

India has no fair memory or hearing check for elders who cannot read. In the official path, the ASHA asks one yes/no memory question on the CBAC form. Then the Medical Officer gives the MMSE, which needs reading and writing, and 56.5% of elders never went to school. Hearing loss is common, is mistaken for forgetting, and goes untreated: only 4.3% of elders with hearing loss use an aid.

ShrutiSmriti is a voice-only check, about 8 minutes long, based on WHO ICOPE Step 1. It adds a deeper hearing and memory module. It ends by sending each person to the help they are entitled to.

The pitch line for Wispr: **Flow lets people who cannot type use a medical check.**

## 2. Goals, non-goals, anti-goals

**Goals (prototype by 30 Nov)**

1. One complete, polished flow. It must be voice-first: the elder answers only by speaking.
2. Real clinical content from published sources: 10/66 Hindi word list, GDS-5 Hindi wording, brief CSI-D informant items, ICOPE Step 1 items, and the DIN protocol.
3. Deterministic scoring in code, covered by unit tests.
4. A result card covering the six ICOPE domains, a spoken summary, a bilingual doctor note, an entitlement router, and an ASHA follow-up list.
5. A family remote mode with no server storage of health data.
6. The app runs with `docker compose up` and no keys. It is deployed on the user's own Vercel account.

**Non-goals**

- Diagnosis.
- Login and accounts.
- A server database.
- Native apps.
- Real ABHA integration (it appears as a roadmap item only).
- A district dashboard (roadmap).

**Anti-goals**

- The app never says "dementia" to the family.
- An LLM never decides a score.
- No elder audio or health data goes to Gemini's free tier, because its terms forbid it.
- The look is never childish or game-like.

## 3. Constraints

- **Hackathon rules:**
  - Public GitHub repo, no secrets, `.env.example` included.
  - `docker compose up` shows the main screen without keys; a missing key shows "key not set".
  - A YouTube demo of at most 3 minutes.
  - A deck PDF covering market, dependencies and risks, and go-to-market.
  - An optional live link, here on Vercel.
- **Cost:** free tiers only.
  - Sarvam's ₹100 signup credit is spent once, at build time, to pre-render audio.
  - Optional runtime STT goes through a server proxy.
- **Data:** stays on the device (IndexedDB). Family mode returns the result inside the URL fragment, so the server never stores it.

## 4. Approaches considered (voice stack)

| Option | Trade-off | Decision |
|---|---|---|
| A. Wispr Flow only | Strongest story for the sponsor. But Flow Pro is a dictation app, not an API: we cannot start, stop or time it, and the 24-round hearing test would need about 48 taps on the bubble. Flow does not speak. | Flow is the **primary input** for free speech. |
| B. Sarvam only (STT + TTS) | Best Indic coverage. But it is a paid runtime dependency, and in Wispr's hackathon it reads as "we used someone else". | Used for **build-time pre-rendered voice** (11 languages), plus an optional runtime STT adapter for weak languages. |
| C. Browser Web Speech only | Free and auto start/stop, but Chrome-only, about 10 Indic codes, and audio goes to Google. | Used for the **auto-timed hearing rounds** and as a fallback when Flow is not installed. |

The user chose **A + B + C combined**, with Wispr wherever possible. A Wispr API adapter slot exists and shows "key not set" until Wispr grants API access.

## 5. The check (what the elder does)

The helper is an ASHA or a family member. The helper holds the phone and taps only setup items and fallbacks.

1. **Setup (helper):**
   - Language: all 22 scheduled languages plus English are listed.
   - Name, age, gender, schooling band (none, 1–5, 6+ years), and earphones yes/no.
2. **Consent (voice):** "This is a hearing and memory check, not a diagnosis. The results stay on this phone. To understand your answers, a listening service turns your speech into words. Shall we begin?" The elder says yes or no. (Corrected after final review: speech does leave the phone for transcription.)
3. **Hearing (DIN):** see section 6.
4. **Memory (10/66 CERAD-adapted list):**
   - 3 trials, 1 word every 2 s, fixed trial orders.
   - Score each trial 0–10.
5. **Animal naming:** 60 s.
   - Chips appear as words arrive (Flow pastes at the end; Web Speech shows them live).
   - Cross-language synonyms are merged and counted once.
   - Also count repeats, intrusions and Indian cluster switches (village/farm, jungle/wild, water, birds, insects, pets). Switches are exploratory and do not feed the flag.
6. **Orientation (ICOPE):** "What is today's day / date?" and "Where are you now?" The helper confirms correct or incorrect by tap, because only the helper knows the truth.
7. **Delayed recall** of the 10 words, scored 0–10.
8. **ICOPE quick questions (voice yes/no):**
   - Nutrition: weight loss over 3 kg in 3 months; appetite loss.
   - Vision: trouble seeing far or near; eye problems.
   - Mood: down or hopeless; little interest (PHQ-2 style). Then GDS-5 (Hindi GDS-H wording).
   - Hearing self-report.
9. **Mobility (ICOPE chair rise):** the helper says or taps "start". The elder stands up and sits down 5 times without using their arms. The helper says "done". Fail if over 14 s. A safety note is shown.
10. **Family (brief CSI-D informant, 6 yes/no):**
    - General decline in mental function.
    - Change in thinking or reasoning.
    - Forgets where things were put.
    - Forgets what happened yesterday.
    - Forgets where they are.
    - Difficulty dressing (scored 0 if the cause is physical).
    - Positive at 2 or more.
11. **Result.**

## 6. Hearing test (DIN)

- **Digits:** 1–9 (0 excluded, as in DIN-H). Triplets use three different digits, each digit balanced across positions, and no consecutive runs.
- **Timing:** 500 ms silence before and after each triplet, 200 ms between digits.
- **Noise:** speech-shaped noise built from the digit recordings' long-term spectrum. The approximation is many randomly offset, overlapping digit clips, RMS-normalised. Each trial plays a random segment.
- **Presentation:**
  - Default is **diotic** (same signal in both ears). This matches the only published Indian cutoff.
  - Antiphasic mode (digits phase-inverted in one ear, needs stereo earphones) is an advanced toggle labelled "cutoff not yet validated".
- **Adaptive rule:**
  - 24 trials, starting at 0 dB SNR.
  - Steps of 4 dB for the first 3 trials, then 2 dB.
  - One level harder after a correct triplet (all three digits right), one level easier otherwise.
- **SRT:** mean SNR of trials 5–24.
- **Refer if worse than −5.6 dB (DIN-H).** This cutoff is provisional for languages other than Hindi.
- **Answer capture:**
  - Chrome Web Speech, which auto-stops on silence. Digits are accepted in any language or script.
  - Flow typing into the answer box works too.
  - A 1–9 tap pad for the helper is the last fallback.
- **Self-check mode for the team:** run twice. Results must fall well below the cutoff and within about 2 dB of each other. With the volume lowered, the test must refer.

## 7. Scoring and result

All scoring is deterministic code.

**Memory concern rules (config table by schooling band):**

| Band | Animal concern | Delayed recall concern |
|---|---|---|
| None | below 8 | 2 or fewer |
| 1–5 years | below 9 | 2 or fewer |
| 6+ years | below 11 | 3 or fewer |

- These are provisional values from ICMR-NCTB and LASI-DAD ranges.
- An orientation error and a CSI-D informant score of 2 or more each add a concern.

**Overall:**

- **Red:** two or more memory concerns, or one concern plus a positive informant score.
- **Amber:**
  - one concern;
  - a GDS-5 score of 3 or more, or a PHQ-2 yes;
  - a hearing refer;
  - an ICOPE fail in nutrition, vision or mobility;
  - or a drop since this person's last check (3 or more fewer animals, or 2 or more fewer recalled words).
- **Green:** none of the above.

**ICOPE card:** six domains, each marked pass or needs care, with plain reasons.

**Spoken summary:** in the elder's language, using no frightening words.

**Doctor note:** in English plus the chosen language, printable. It contains:

- all scores, the schooling band, the hearing SRT, mood, the informant score, ICOPE fails and the trend;
- the line "Rule out first: vitamin B12, thyroid (TSH), depression, hearing, medicines".

## 8. Entitlement router (spoken and shown)

| Condition | Route |
|---|---|
| Hearing refer, age 60+, BPL or income ≤ ₹15,000/month | **Rashtriya Vayoshri Yojana**: free hearing aid. Bring Aadhaar and BPL/income proof to an ALIMCO assessment camp. |
| UDID card holder with 40%+ disability (some elders) | ADIP. Renewal after 31 Mar 2026 is unconfirmed, so this is shown with a note. |
| Age 70+ | **Ayushman Vay Vandana** card: ₹5 lakh cover. |
| Memory red or amber | NPHCE geriatric clinic at the district hospital or CHC. |
| Mood flag | **Tele-MANAS 14416** (free, 20 languages). |
| Any age 60+ | **Elderline 14567**. |

Eligibility questions (income/BPL, UDID) are asked by voice only when they are needed.

## 9. Modes

- **ASHA mode:**
  - One phone.
  - "My elders" list (IndexedDB) shows each person's colour, pending referrals and due dates: a 7-day and 30-day follow-up, and a recheck in 6 months using an alternate word list.
- **Family mode:**
  - The son opens "Check a parent" and gets a link (language plus name in the URL).
  - The parent completes the check on their own phone and taps "Send result back".
  - A WhatsApp share sends a result link whose data sits compressed in the URL fragment.
  - The son opens it and sees the card. Nothing is stored on any server.
- **Team self-check mode** (hidden behind a URL flag): runs the DIN calibration checks.

## 10. Languages and content

- `content/<lang>.json` holds:
  - UI strings and spoken prompts;
  - the word list and alternate list;
  - recognition distractors;
  - the animal lexicon with synonyms and dialect words, mapped to canonical IDs and clusters;
  - digit words;
  - yes/no words;
  - GDS-5, PHQ-2, ICOPE and CSI-D items;
  - a `review` status (`validated-source`, `team-reviewed`, `machine-draft`).
- **Hindi:**
  - 10/66 Hindi word list and trial orders.
  - GDS-H wording (Ganguli 1999), marked `validated-source`.
- **Full drafts for the 11 Bulbul languages:** hi, bn, ta, te, gu, kn, ml, mr, pa, od, en.
- **The other 12 scheduled languages:** content shown as `machine-draft`.
- **Speech output:** pre-rendered audio for the 11 Bulbul languages. Browser speechSynthesis covers the rest.
- **Speech input:**
  - Flow (its docs list hi, bn, ta, te, kn and more; Tamil and Bengali must be selected in Flow).
  - Web Speech codes hi, bn, gu, kn, ml, mr, ta, te, ur, en-IN.
  - Optional Sarvam Saaras for all 22 via `/api/stt`.

## 11. Architecture

- **Frontend:** Vite + React SPA with hand-written CSS and a token-based design. Motion respects reduced-motion.
- **Core modules, all pure and tested:**
  - `din` (staircase, SRT, triplets);
  - `noise` (WebAudio mixing, SNR via gain);
  - `scoring` (bands, colour, ICOPE);
  - `animals` (normalise, merge, clusters);
  - `parse` (digits and words across scripts);
  - `router` (entitlements);
  - `share` (compress/decompress into the URL fragment).
- **Voice adapters (one interface):**
  - `FlowInput`: focused field; Flow types into it; capture on paste/input.
  - `WebSpeechInput`.
  - `ServerSttInput` (Sarvam via `/api/stt`).
  - `TapFallback`.
  - `Speaker`: pre-rendered audio, else speechSynthesis.
- **API:** framework-free handlers in `/api`:
  - `health`;
  - `stt` (Sarvam proxy, "key not set" without a key);
  - `animal-map` (optional LLM, non-personal single words only).
- **Hosting:**
  - Vercel serves the static `dist` plus `/api` functions.
  - Docker serves the same app: a small Node server serves `dist` and mounts the same handlers. Port 8080. `docker compose up` builds and runs it.
- **Build-time script:** `scripts/render-voice.mjs`. It uses `SARVAM_API_KEY` to render digits, words and prompts to `public/voice/<lang>/*.wav` (wav, for WebAudio), level-normalised. The files are committed, so runtime needs no key.

## 12. Visual direction

Calm, clinical and warm, in the spirit of a trusted government health tool.

- Text at least 20 px, high contrast, one action per screen.
- A large voice button with a live level ring.
- A persistent "Flow is listening" hint on every answer box.
- The design is distinct (this is not the old Kriti or Vachan look). It is built with the frontend-design guidance.

## 13. Deliverables and timeline

- **28 Nov night:** scaffold, core modules with tests, Hindi and English content, check-flow skeleton.
- **29 Nov:**
  - full flow UI, DIN audio, result, router, modes;
  - remaining content and voice pre-render (needs the user's Sarvam key);
  - Docker and the Vercel deploy (needs the user's Vercel login).
- **30 Nov:** polish, screenshots, README, deck PDF (problem/solution, market TAM ₹430 cr / SAM ₹243 cr, dependencies and risks, GTM, regulatory path, validation plan), video script. Submit with a buffer.

## 14. Risks

- Flow accuracy in less-resourced languages. Fallbacks: Web Speech, server STT, tap.
- Uncalibrated earphones. Use the DIN design, which is robust to presentation level, plus earphone guidance.
- Provisional cutoffs, stated honestly.
- Free-tier limits.
- CDSCO classification: likely Class A/B. The product is framed as an awareness and referral check.
- The prototype is not validated. The deck includes the validation study plan (465 elders, NIMHANS / CBR-IISc).

## 15. Left to the builder

- Exact visual design.
- File layout inside `src/`.
- The animal lexicon size: at least 120 canonical animals for hi and en, at least 60 for other full languages.
- Test fixtures.
- Copy wording, within the tone rules above.
