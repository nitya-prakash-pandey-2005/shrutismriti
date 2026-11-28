# ShrutiSmriti Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a voice-first, about 8-minute hearing, memory and WHO ICOPE check for Indian elders who cannot read, with a result card, a doctor note, an entitlement router, an ASHA follow-up list and a family-link mode. It is deployable on Vercel and runs with `docker compose up`.

**Architecture:**
- A Vite + React SPA.
- Pure, unit-tested core modules: `din`, `parse`, `animals`, `scoring`, `router`, `share`.
- A browser audio engine (WebAudio).
- Voice adapters behind one interface: Wispr Flow typing into focused fields, Web Speech, server STT, and tap.
- Framework-free API handlers. Vercel `/api` functions and a Node server inside Docker both use them.

**Tech Stack:**
- Node 20+, React 19, Vite 6 (with the `@rollup/wasm-node` override on Windows), express 5 (Docker server only).
- `node:test` for unit tests and puppeteer-core for E2E screenshots.
- No database. IndexedDB through a tiny wrapper.

**Spec:** `docs/superpowers/specs/2026-11-28-shrutismriti-design.md`

## Global Constraints

- No commit, file or log ever contains a real key. `.env` is gitignored, and `.env.example` lists `SARVAM_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`, `WISPR_API_KEY` and `PORT`.
- `docker compose up` must show the main screen with no `.env`. Keyed features show "key not set".
- Scoring is deterministic code. An LLM never decides a score. Elder audio and health data never go to Gemini's free tier.
- The family never sees the word "dementia". Every result carries "This is an awareness check, not a diagnosis."
- DIN rules:
  - digits 1–9; 24 trials; start at 0 dB SNR;
  - steps of 4 dB for trials 1–3, then 2 dB;
  - a trial is correct only if all 3 digits are right;
  - SRT = mean SNR of trials 5–24;
  - refer if SRT > −5.6 dB.
- Memory concern thresholds:

  | Schooling band | Animals | Delayed recall |
  |---|---|---|
  | `none` | < 8 | ≤ 2 |
  | `1-5` | < 9 | ≤ 2 |
  | `6+` | < 11 | ≤ 3 |

- Hindi 10/66 list: मक्खन बाजू किनारा चिट्ठी रानी टिकट घास पत्थर किताब डन्डा, with these fixed trial orders:
  - T1: मक्खन बाजू किनारा चिट्ठी रानी डन्डा टिकट घास पत्थर किताब
  - T2: टिकट किताब मक्खन किनारा पत्थर बाजू रानी चिट्ठी डन्डा घास
  - T3: रानी घास बाजू किताब डन्डा किनारा मक्खन पत्थर टिकट चिट्ठी
- Design rules:
  - body text at least 20px; one action per screen;
  - calm and clinical, not game-like;
  - works at 360px width; respects `prefers-reduced-motion`.
- The commit messages carry no Claude or co-author lines (the user's rule).

## Review Focus

1. **Flow pastes a whole sentence at once,** with punctuation and mixed scripts ("चार, 7 aur do"). The parser must still pull out the digits and words. Tests are in Task 2.
2. **The browser has no SpeechRecognition or the mic is denied** (Firefox, Safari, or blocked). Every step must still finish through Flow typing or the tap fallback. Tested in Task 7 (adapter selection) and Task 10 (E2E with `?voice=tap`).
3. **The elder says nothing or says off-task words.** Score 0 or "no response", never crash. Tests are in Tasks 2, 3 and 4.
4. **No keys anywhere.** `/api/stt` returns 503 `{error:"key not set"}`, the UI shows a calm message and the check continues. Tests are in Task 8.
5. **A corrupted or truncated family result link.** Show "This link is incomplete, ask them to send it again", never a blank screen. Test in Task 5.

---

### Task 1: Scaffold, tooling, git

**Files:**
- Create:
  - `package.json`, `vite.config.js`, `index.html`
  - `src/main.jsx`, `src/App.jsx`
  - `.gitignore`, `.env.example`
  - `tests/smoke.test.mjs`

**Interfaces:**
- Produces:
  - npm scripts `dev`, `build`, `test` (`node --test "tests/*.test.mjs"`), `start`, `shots`.
  - The Vite dev server on 5175 proxies `/api` to 8080.

- [ ] Step 1: `git init`. Write `package.json` with dependencies react, react-dom and express, and devDependencies vite, @vitejs/plugin-react, puppeteer-core and @vitejs/plugin-basic-ssl, plus the rollup→`@rollup/wasm-node` override.
- [ ] Step 2: Write `tests/smoke.test.mjs` asserting that `1+1===2` (proves the harness works). Run `npm test` and expect 1 pass.
- [ ] Step 3: `npm install`, then `npx vite build`. Expect "built".
- [ ] Step 4: Commit "chore: scaffold ShrutiSmriti".

### Task 2: `src/core/parse.js`: digits and words across scripts

**Files:**
- Create: `src/core/parse.js`, `tests/parse.test.mjs`

**Interfaces:**
- Produces:
  - `asciiDigits(s:string):string`
  - `parseDigits(text:string, digitWords:Record<string,number>):number[]`. Returns the digits 1–9 in spoken order, read from numerals in any Indic script and from the given language's digit words plus Hindi and English digit words.
  - `matchWords(text:string, list:{id:string, forms:string[]}[]):Set<string>`. Fuzzy (Levenshtein ≤ 1 for forms of 4 or more characters, exact otherwise); ignores punctuation; never counts the same id twice.

- [ ] Step 1: Write the tests:
  - `parseDigits("चार, 7 aur do", hiDigits)` → `[4,7,2]`
  - `parseDigits("೪ ೭ ೨", knDigits)` → `[4,7,2]`
  - `parseDigits("", hiDigits)` → `[]`
  - `parseDigits("pata nahi", hiDigits)` → `[]`
  - `matchWords("मक्खन, रानी… किताबे", hiList)` contains butter, queen and book
  - `matchWords("chai", hiList)` → empty
- [ ] Step 2: Run the tests and expect FAIL.
- [ ] Step 3: Implement. Tokenise on whitespace and punctuation (including "…", "," and "।"), then normalise with `NFC` and lowercase.
- [ ] Step 4: Run the tests and expect PASS.
- [ ] Step 5: Commit "feat(core): parse digits and recall words across scripts".

### Task 3: `src/core/din.js`: triplets, staircase, SRT

**Files:**
- Create: `src/core/din.js`, `tests/din.test.mjs`

**Interfaces:**
- Produces:
  - `makeTriplets(n:number, rand:()=>number):number[][]`. Three different digits from 1–9, with no ascending or descending runs of consecutive digits.
  - `createDin():{snr:number, trial:number, done:boolean, history:{snr,correct}[], answer(correct:boolean):void, srt():number|null}`
  - `DIN_CUTOFF = -5.6`
  - `dinRefer(srt:number):boolean`

- [ ] Step 1: Write the tests:
  - Every one of 24 triplets has 3 unique digits in 1..9 with no `d, d+1, d+2` runs.
  - Staircase: starting at 0, three correct answers in a row give snr −12, and the next correct answer gives −14.
  - After 24 answers, `done` is true and `srt()` equals the mean of trials 5–24.
  - `dinRefer(-5.5)` is true; `dinRefer(-5.6)` is false; `dinRefer(-11)` is false.
- [ ] Step 2: Run and expect FAIL.
- [ ] Step 3: Implement. For the staircase, a correct answer moves the SNR down by the step and a wrong one moves it up.
- [ ] Step 4: Run and expect PASS.
- [ ] Step 5: Commit "feat(core): digits-in-noise staircase and SRT".

### Task 4: `src/core/animals.js` and `src/core/scoring.js`

**Files:**
- Create: `src/core/animals.js`, `src/core/scoring.js`, `tests/animals.test.mjs`, `tests/scoring.test.mjs`

**Interfaces:**
- Consumes: `matchWords` (Task 2).
- Produces:
  - `scoreAnimals(text:string, lexicon:{id,forms[],cluster}[], extra?:Record<string,string>)` returns `{unique:string[], repeats:number, intrusions:string[], switches:number, count:number}`. `extra` maps unknown words to an id (from the LLM, optional). A superordinate ("bird", "पक्षी") counts once.
  - `memoryConcerns({band, animals, delayed, orientationErrors, informant})` returns `string[]` (reason keys).
  - `overall({concerns, informant, gds5, phq2Yes, hearingRefer, icopeFails, dropFromLast})` returns `'red'|'amber'|'green'`.
  - `icopeCard(answers)` returns `{cognition, mobility, nutrition, vision, hearing, mood}`, each `{status:'ok'|'care', reasons:string[]}`.

- [ ] Step 1: Write the tests:
  - `"kutta, dog, naayi, गाय, cow, chai, kutta"` → unique `[dog, cow]`, repeats 2 (kutta repeated, cross-language dog merged), intrusions `[chai]`.
  - Band `none` with animals 7 gives the concern `animals_low`.
  - Band `6+` with delayed 3 gives `recall_low`.
  - Two concerns give red; one concern plus informant ≥ 2 gives red; hearingRefer alone gives amber; nothing gives green.
  - Chair-rise of 15 s gives mobility `care`.
- [ ] Step 2: Run and expect FAIL.
- [ ] Step 3: Implement against the Global Constraints thresholds. Switches count the changes of `cluster` between consecutive unique animals.
- [ ] Step 4: Run and expect PASS.
- [ ] Step 5: Commit "feat(core): animal scoring, memory concerns, ICOPE card".

### Task 5: `src/core/router.js` and `src/core/share.js`

**Files:**
- Create: `src/core/router.js`, `src/core/share.js`, `tests/router.test.mjs`, `tests/share.test.mjs`

**Interfaces:**
- Produces:
  - `routes({age, hearingRefer, bplOrIncomeUnder15k, udid40, memoryColour, moodFlag})` returns `{id, title, why, steps:string[], phone?}[]`. The ids are `rvy`, `adip`, `vayvandana`, `nphce`, `telemanas`, `elderline`.
  - `encodeResult(obj):Promise<string>` uses deflate-raw and base64url through `CompressionStream`.
  - `decodeResult(s):Promise<object|null>` returns null on any error.

- [ ] Step 1: Write the tests:
  - age 72, hearingRefer, BPL → includes `rvy`, `vayvandana` and `elderline`.
  - age 65, mood flag → includes `telemanas` and not `vayvandana`.
  - `decodeResult(await encodeResult(x))` deep-equals x.
  - `decodeResult("abc")` is null.
  - A truncated string gives null.
- [ ] Step 2: Run and expect FAIL. Step 3: implement. Step 4: run and expect PASS.
- [ ] Step 5: Commit "feat(core): entitlement router and result share codec".

### Task 6: Content packs

**Files:**
- Create:
  - `src/content/hi.json`, `en.json`, and drafts `kn ta te bn mr ml gu pa od .json`
  - `src/content/index.js`
  - `tests/content.test.mjs`

**Interfaces:**
- Produces:
  - `LANGS` (23 entries with `code`, `name`, `native`, `speech:{webSpeech?:string, sarvam?:string}`, `review`).
  - `loadContent(code)` returns the full pack. A language without a pack falls back to `en` with a translation flag.
  - Pack keys: `ui`, `prompts`, `wordList[{id,forms}]`, `trialOrders[3][10]`, `altWordList`, `digits{word:number}`, `yes[]`, `no[]`, `animals[{id,forms,cluster}]`, `gds5[5]{q, concernIf}`, `phq2[2]`, `icope{nutrition[2],vision[2],hearing,orientation[2]}`, `csid[6]`, `review`.

- [ ] Step 1: Write the test. Every full pack has a 10-item word list, 3 trial orders that are each permutations of the list, digits 1–9, 5 GDS items, 6 CSI-D items, and at least 60 animals. `hi` has at least 120 animals and the exact 10/66 words. `LANGS.length` is 23.
- [ ] Step 2: Run and expect FAIL.
- [ ] Step 3: Write the packs. The `hi` wording comes from the spec sources (10/66 list, GDS-H). Other languages are marked `machine-draft` unless the team reviews them.
- [ ] Step 4: Run and expect PASS. Step 5: commit "feat(content): language packs".

### Task 7: Audio engine and voice adapters (browser)

**Files:**
- Create: `src/audio/din-audio.js`, `src/voice/input.js`, `src/voice/speaker.js`, `tests/din-audio.test.mjs`

**Interfaces:**
- Produces:
  - `gainForSnr(snrDb:number, speechRms:number, noiseRms:number):number`, a pure function that returns the noise gain.
  - `class DinPlayer { load(code), play(triplet:number[], snrDb:number, {antiphasic}):Promise<void> }`. It uses `public/voice/<code>/d1..d9.wav`, falling back to `en`, then to synthetic tone beeps with a warning.
  - `pickInput({prefer:'flow'|'speech'|'server'|'tap'})` returns an adapter with `{kind, start(opts), stop()}`. `FlowInput` binds to a focused `<textarea>` and resolves on input settle (900 ms with no change). `WebSpeechInput` handles auto-stop on silence. `ServerSttInput` uses MediaRecorder and POST `/api/stt`.
  - `speak(key, code)`: a pre-rendered `public/voice/<code>/<key>.wav` if present, else speechSynthesis, else silent text.

- [ ] Step 1: Write the test: `gainForSnr(-10, 0.1, 0.1) ≈ 3.162` and `gainForSnr(0, 0.2, 0.1) ≈ 2`.
- [ ] Step 2: Run and expect FAIL. Step 3: implement. Speech-shaped noise sums 40 randomly offset digit clips, normalised to the mean digit RMS. Step 4: run and expect PASS.
- [ ] Step 5: Commit "feat(audio,voice): DIN player and voice adapters".

### Task 8: API handlers, Vercel functions, Docker

**Files:**
- Create:
  - `server/handlers.js`, `server/index.mjs`
  - `api/health.js`, `api/stt.js`, `api/animal-map.js`
  - `Dockerfile`, `docker-compose.yml`, `vercel.json`
  - `tests/api.test.mjs`

**Interfaces:**
- Produces handlers `(req) => {status, json}`:
  - `health()` returns `{ok:true, stt: bool, wispr: bool, llm: bool}`.
  - `stt({body, mime, lang})` returns 503 `{error:"key not set"}` without `SARVAM_API_KEY`, else proxies to Sarvam saaras:v4.
  - `animalMap({words, lang})` accepts at most 20 words of 24 characters or fewer. It returns `{map:{}}` without a key, else asks Groq or Gemini for `{word: canonicalId|null}`.
- `server/index.mjs` serves `dist` plus `/api/*` on `PORT` (default 8080).

- [ ] Step 1: Write the tests. With no env: `health()` gives `stt:false`; `stt()` gives status 503 with "key not set"; `animalMap({words:["x"]})` gives `{map:{}}`; 25 words give 400.
- [ ] Step 2: Run and expect FAIL. Step 3: implement. Step 4: run and expect PASS.
- [ ] Step 5: Write a multi-stage `node:20-alpine` Dockerfile (build, then serve). Compose maps 8080:8080. Verify with `docker compose up --build`, then `curl localhost:8080/api/health` returns `ok:true`. If Docker is not installed locally, note it and verify `npm start` instead.
- [ ] Step 6: Commit "feat(api): health/stt/animal-map handlers, Vercel + Docker".

### Task 9: UI: design system and the full check flow

**Files:**
- Create:
  - `src/styles/*.css`
  - `src/ui/*.jsx` (VoiceBox, ProgressRail, BigButton, ResultCard)
  - `src/screens/*.jsx`: Home, Setup, Consent, Hearing, Words, Animals, Orientation, Delayed, Icope, Mobility, Family, Result, DoctorNote, Elders, FamilyLink, SelfCheck
  - `src/store/db.js` (IndexedDB), `src/store/session.js` (sessionStorage resume)

**Interfaces:**
- Consumes everything from Tasks 2–8.
- Produces hash routes:
  - `#/`, `#/setup`, `#/check/<step>`, `#/result/<id>`, `#/note/<id>`, `#/elders`
  - `#/family`, `#/r/<encoded>`, `#/selfcheck`

- [ ] Step 1: Load the frontend-design skill and write the token system. The look must be distinct, calm and clinical, as in spec §12.
- [ ] Step 2: Build the screens in flow order. Each voice step uses `VoiceBox`, which shows the focused Flow field, a "Flow is listening" hint, a live mic option and a tap fallback.
- [ ] Step 3: Add the result card, the spoken summary, a printable doctor note (print CSS), the router cards, and the follow-up items saved to IndexedDB.
- [ ] Step 4: Add family mode: create a link → the check → "Send result back" (WhatsApp share URL) → the receiving view, with an error state for bad links.
- [ ] Step 5: Run `npx vite build` and expect "built". Run `npm test` and expect all pass.
- [ ] Step 6: Commit "feat(ui): full check flow, results, router, elders, family mode".

### Task 10: Voice pre-render script and E2E screenshots

**Files:**
- Create: `scripts/render-voice.mjs`, `scripts/shots.mjs`, `public/voice/.gitkeep`

- [ ] Step 1: `render-voice.mjs` reads `SARVAM_API_KEY` and, for each Bulbul language, renders digits 1–9, the word list and the prompts to WAV. It normalises them to the same RMS and writes `public/voice/<code>/`. Without a key it prints "key not set" and exits 0.
- [ ] Step 2: `shots.mjs` runs a full check with `?voice=tap` at 390px and 1440px. It asserts that the result card shows, that there is no horizontal scroll and no console errors, and that `#/r/garbage` shows the error state. It saves to `docs/screens/`.
- [ ] Step 3: Run it and look at the screenshots. Fix any problems.
- [ ] Step 4: Commit "test(e2e): screenshots; feat: voice pre-render".

### Task 11: README, deck, video script, deploy

**Files:**
- Create: `README.md`, `docs/deck/deck.html` → `docs/deck/ShrutiSmriti-deck.pdf`, `docs/VIDEO_SCRIPT.md`

- [ ] Step 1: Write the README: what it is, `docker compose up`, the env vars, how Wispr Flow is used, the evidence sources, the limits.
- [ ] Step 2: Build the deck HTML and print it to PDF with puppeteer (30 pages or fewer, 10 MB or less). Cover problem and solution, users, market (TAM ₹430 cr, SAM ₹243 cr, SOM ₹2.5 cr with the arithmetic), dependencies with costs and risks (Wispr Flow, Web Speech, Sarvam, Groq/Gemini, Vercel), GTM, the regulatory path and the validation plan.
- [ ] Step 3: Write a video script of 3 minutes or less.
- [ ] Step 4: The user deploys to Vercel (import the repo or run `npx vercel` after they log in). Verify the live URL.
- [ ] Step 5: Commit "docs: README, deck, video script".
