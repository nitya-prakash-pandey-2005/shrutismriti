<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.png">
    <img alt="ShrutiSmriti (श्रुति स्मृति): a voice-first hearing and memory check for elders who cannot read" src="docs/readme/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://shrutismriti.vercel.app"><img alt="Live demo: shrutismriti.vercel.app" src="https://img.shields.io/badge/live-shrutismriti.vercel.app-17605a?logo=vercel&logoColor=white"></a>
  <a href="https://youtu.be/WZUZ3YZP27o"><img alt="Demo video on YouTube" src="https://img.shields.io/badge/demo-YouTube-c4302b?logo=youtube&logoColor=white"></a>
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/licence-MIT-26368a"></a>
  <a href="#testing-and-quality"><img alt="Unit tests: 118 passing" src="https://img.shields.io/badge/unit%20tests-118%20passing-17734a"></a>
  <a href="#testing-and-quality"><img alt="Browser probes: 11 passing" src="https://img.shields.io/badge/browser%20probes-11%20passing-17734a"></a>
  <a href="#quick-start"><img alt="Runs with docker compose up and no keys" src="https://img.shields.io/badge/docker%20compose%20up-no%20keys%20needed-2496ED?logo=docker&logoColor=white"></a>
  <a href="#languages"><img alt="Languages: 22 Indian plus English" src="https://img.shields.io/badge/languages-22%20Indian%20%2B%20English-f2b705"></a>
  <a href="#voice-built-on-wispr-flow"><img alt="Built on Wispr Flow" src="https://img.shields.io/badge/voice-built%20on%20Wispr%20Flow-15181e"></a>
</p>

<p align="center">
  <a href="https://shrutismriti.vercel.app"><b>Live demo</b></a> ·
  <a href="https://youtu.be/WZUZ3YZP27o"><b>Demo video</b></a> ·
  <a href="#quick-start"><b>Run it</b></a> ·
  <a href="docs/deck/ShrutiSmriti-deck.pdf"><b>Pitch deck (PDF)</b></a> ·
  <a href="docs/VIDEO_SCRIPT.md"><b>Demo script</b></a> ·
  <a href="docs/superpowers/specs/2026-11-28-shrutismriti-design.md"><b>Design spec</b></a> ·
  <a href="#sources"><b>Sources</b></a>
</p>

---

In India, the first memory check most elders get is one yes/no question from the ASHA. If the answer is yes, the next test asks them to read a sentence, write one, copy a drawing and subtract sevens. **More than half of Indians over 60 never went to school**, so that test fails them before their memory does.

**ShrutiSmriti** (*shruti*, hearing; *smriti*, memory) runs WHO's healthy-ageing check entirely by voice, in the elder's own language. It adds a deeper hearing and memory module built from methods already proven in low-literacy communities. The elder only listens and speaks. The check takes about 8 minutes. It finds hearing loss first and asks for treatable causes before any label. Then it sends each person to the help they are entitled to: a free hearing aid, a geriatric clinic, a health card, a helpline.

> [!IMPORTANT]
> ShrutiSmriti is an **awareness and referral check, not a diagnosis.** It never names a disease, and its thresholds stay provisional until the validation study described below is complete.

<p align="center">
  <img alt="ShrutiSmriti on a laptop showing a result, and on a phone during the animal-naming step in Kannada" src="docs/readme/hero.png" width="100%">
</p>

## At a glance

| | |
|---|---|
| **Who it is for** | Indians over 60 who cannot read, the families who notice changes, and the ASHAs asked to screen them |
| **What it checks** | Hearing in noise, word learning and recall, animal naming, orientation, mood, eating, seeing, moving, and a family member's view |
| **How the elder answers** | Only by voice: through Wispr Flow, the phone's own listener or Sarvam. A helper can always tap instead |
| **Time** | About 8 minutes |
| **What comes out** | Green, amber or red, spoken aloud. Also a WHO ICOPE card, a doctor's note and the schemes the person qualifies for |
| **After the check** | A 7-day and a 30-day follow-up for amber and red, and a 6-month recheck for everyone, with calendar reminders |
| **If hearing is weak** | Every later question is spoken about 15% slower, louder and larger. The helper can switch this on or off |
| **Languages** | All 22 official languages of India plus English. 12 full packs, 11 with recorded voice |
| **Cost to run** | ₹0. It needs no keys and no paid service. The recorded voice was rendered once, for ₹34 or less |
| **Where data lives** | On the phone. Family results travel inside the link and are never stored on a server |

## Contents

- [Why this exists](#why-this-exists)
- [What the check does](#what-the-check-does)
- [Screens](#screens)
- [Wireframes](#wireframes)
- [Voice: built on Wispr Flow](#voice-built-on-wispr-flow)
- [The hearing check](#the-hearing-check)
- [Memory, fairly scored](#memory-fairly-scored)
- [Treatable causes first, then real help](#treatable-causes-first-then-real-help)
- [Family mode](#family-mode)
- [Architecture](#architecture)
- [Evidence base](#evidence-base)
- [Languages](#languages)
- [Quick start](#quick-start)
- [Testing and quality](#testing-and-quality)
- [Project structure](#project-structure)
- [Privacy and safety](#privacy-and-safety)
- [Regulation](#regulation)
- [Honest limits and the validation plan](#honest-limits-and-the-validation-plan)
- [Roadmap](#roadmap)
- [Licence](#licence)
- [Sources](#sources)

## Why this exists

| Figure | What it means | Source |
|---|---|---|
| **88 lakh** | Indians over 60 live with dementia (7.4%). Most are never diagnosed | LASI-DAD (Lee 2023) |
| **56.5%** | of Indians over 60 never went to school. For elderly women the figure is 72.7% | LASI Wave 1 |
| **1 question** | is the whole memory screen on the ASHA's CBAC form. The next step, the MMSE, needs reading and writing | MoHFW MNS training manual |
| **4.3%** | of elders with hearing loss use a hearing aid. Hearing loss is one of the largest changeable risks for dementia | LASI; Lancet Commission 2024 |
| **~1 in 5** | dementia cases in a large NIMHANS series had a treatable contributor | TREATDEM, NIMHANS |
| **42%** | of adults in a rural Karnataka cohort had low vitamin B12, a treatable cause of memory problems | SANSCOG, CBR-IISc |
| **~2,500** | neurologists serve 140 crore people | MoHFW MNS training manual |

The tests that work in low-literacy communities are spoken by design. The 10/66 Dementia Research Group and ICMR's Neuro-Cognitive Tool Box both ask people to hear words and say them back. No one in India has turned that into a tool an ASHA can carry. That is because it needs speech in 22 languages and fair scoring, and it has to end in care rather than a label.

**Voice is not a feature added on top here. For this person it is the only fair test.**

## What the check does

```mermaid
flowchart LR
  setup["<b>Setup</b><br/>helper enters age, schooling,<br/>language and answer mode"]
  check["<b>Nine spoken steps</b><br/>about 8 minutes"]
  score["<b>Deterministic scoring</b><br/>schooling bands and<br/>the person's own earlier checks"]
  result["<b>Result</b><br/>green · amber · red<br/>spoken aloud"]
  card["WHO ICOPE card<br/>six domains"]
  note["Doctor's note<br/>rule out B12, thyroid,<br/>depression, hearing"]
  help["Entitlement router<br/>RVY · Vay Vandana · NPHCE<br/>Tele-MANAS · Elderline"]
  asha["ASHA follow-up plan<br/>7-day · 30-day · 6-month<br/>calendar reminders"]
  setup --> check --> score --> result
  result --> card
  result --> note
  result --> help
  result --> asha
```

| # | Step | What the elder does | Method |
|---|---|---|---|
| 1 | **Consent** | Hears what happens to their answers, then says yes or no | Spoken consent, as the DPDP Rules require |
| 2 | **Hearing** | Hears three digits in noise and says them back, over 24 adaptive rounds | Digits-in-noise (Smits 2013). Referral cutoff −5.6 dB (Hindi DIN-H, 2024) |
| 3 | **Ten words** | Hears ten words and repeats them, three times | 10/66 Dementia Research Group adaptation of the CERAD list |
| 4 | **Animals** | Names as many animals as they can in 60 seconds, in any mix of languages | Category fluency. *naayi*, *kutta* and *dog* count as one animal |
| 5 | **Day and place** | Says the day and where they are | WHO ICOPE orientation |
| 6 | **Words again** | Recalls the ten words, with no reminder | Delayed recall |
| 7 | **Health questions** | Answers yes or no about weight, appetite, eyes, hearing and mood | WHO ICOPE Step 1, PHQ-2, GDS-5 (Hindi GDS-H wording) |
| 8 | **Chair rise** | Stands up and sits down five times | ICOPE mobility. Care is suggested if it takes more than 14 seconds |
| 9 | **Family** | A family member answers six yes/no questions | Brief CSI-D informant items |

Progress is saved after every step, so a page reload resumes the check where it stopped.

## Screens

Every screen works at 390 px on a phone and 1440 px on a laptop, with no sideways scrolling. These screenshots come from the end-to-end test run (`npm run shots`).

<table>
  <tr>
    <td width="50%"><img alt="Home screen" src="docs/screens/home-desk.png"><br/><sub><b>Home.</b> One large "Start a check", a parent far away, My elders, and the nine steps as icons.</sub></td>
    <td width="50%"><img alt="Setup screen" src="docs/screens/setup-desk.png"><br/><sub><b>Setup.</b> Age, schooling, one of 23 languages and how the elder will answer.</sub></td>
  </tr>
  <tr>
    <td><img alt="Consent step" src="docs/screens/consent-desk.png"><br/><sub><b>Consent.</b> Read aloud in the elder's language and answered by voice.</sub></td>
    <td><img alt="Hearing step during the test" src="docs/screens/hearing-desk.png"><br/><sub><b>Hearing.</b> Three digits in noise, with the staircase drawing itself live.</sub></td>
  </tr>
  <tr>
    <td><img alt="Hearing step finished" src="docs/screens/hearing-done-desk.png"><br/><sub><b>Hearing done.</b> The threshold against the −5.6 dB referral line.</sub></td>
    <td><img alt="Ten words step" src="docs/screens/words-desk.png"><br/><sub><b>Ten words.</b> Each word is spoken, then the elder says back what they remember.</sub></td>
  </tr>
  <tr>
    <td><img alt="Animal naming step" src="docs/screens/animals-desk.png"><br/><sub><b>Animals.</b> One minute. Names in different languages merge into one chip.</sub></td>
    <td><img alt="A yes/no health question" src="docs/screens/question-desk.png"><br/><sub><b>Health questions.</b> Spoken, with Yes, No and Not sure always available to tap.</sub></td>
  </tr>
  <tr>
    <td><img alt="Result screen" src="docs/screens/result-desk.png"><br/><sub><b>Result.</b> The colour and the spoken message first, then the doctor's note, the six ICOPE areas, the help and the follow-up plan.</sub></td>
    <td><img alt="Doctor's note" src="docs/screens/note-desk.png"><br/><sub><b>Doctor's note.</b> Scores, method and what to rule out first. Printable.</sub></td>
  </tr>
  <tr>
    <td><img alt="ASHA follow-up list with a plan open" src="docs/screens/elders-desk.png"><br/><sub><b>My elders.</b> Follow-ups due now, each person's plan, and reminders for the calendar.</sub></td>
    <td><img alt="Family link screen" src="docs/screens/family-desk.png"><br/><sub><b>Family mode.</b> A son or daughter sends the check to a parent on WhatsApp.</sub></td>
  </tr>
  <tr>
    <td><img alt="Self-check page" src="docs/screens/selfcheck-desk.png"><br/><sub><b>Self-check.</b> A team page to confirm that test and retest agree on the same earphones.</sub></td>
    <td><img alt="Ten words step with the slower, louder voice switched on" src="docs/screens/words-desk.png"><br/><sub><b>Slower, louder voice.</b> After a hearing referral, every later question adapts. The helper can switch back.</sub></td>
  </tr>
  <tr>
    <td><img alt="Home in daylight mode" src="docs/screens/home-day-desk.png"><br/><sub><b>Daylight mode.</b> A bright theme for courtyards and field visits in the sun.</sub></td>
    <td><img alt="Result in daylight mode" src="docs/screens/result-day-desk.png"><br/><sub><b>Result in daylight.</b> Same tokens, same contrast rules, re-coloured.</sub></td>
  </tr>
</table>

#### On a phone

<table>
  <tr>
    <td width="25%"><img alt="Home on a phone" src="docs/screens/home-phone.png"></td>
    <td width="25%"><img alt="Setup on a phone" src="docs/screens/setup-phone.png"></td>
    <td width="25%"><img alt="Consent on a phone" src="docs/screens/consent-phone.png"></td>
    <td width="25%"><img alt="Animal naming in Kannada on a phone" src="docs/screens/animals-phone.png"></td>
  </tr>
  <tr>
    <td><img alt="Result on a phone" src="docs/screens/result-phone.png"></td>
    <td><img alt="ASHA list on a phone" src="docs/screens/elders-phone.png"></td>
    <td><img alt="Family link on a phone" src="docs/screens/family-phone.png"></td>
    <td></td>
  </tr>
</table>

## Wireframes

The interaction model in four frames. Every spoken step uses the same layout, so an ASHA learns it once.

<p align="center">
  <img alt="Annotated wireframes: setup, a spoken step, hearing in noise, and the result with help routes" src="docs/readme/wireframes.png" width="100%">
</p>

#### Design choices

- **Logo: a rangoli of sound.** <img src="public/icon.svg" width="28" alt="" align="top">
  - The 24 outer dots are the 24 rounds of the hearing check. Their sizes trace a spoken waveform.
  - The 10 inner dots are the ten words to remember.
  - The turmeric bindu at the centre is the person.
  - Rangoli is drawn from dots at Indian doorsteps, so the mark reads as Indian before it reads as medical. On the home screen it breathes like a voice.
- **Type and scripts:**
  - Atkinson Hyperlegible, designed for low vision, for everything the elder reads, with a Noto Sans face for each Indian script and Noto Nastaliq for Urdu.
  - Space Grotesk for headings and numbers.
  - All fonts are bundled, so nothing depends on the phone having them.
- **Palette: Peacock and Saffron.** Deep peacock teal is the brand colour and saffron (*haldi*) marks focus and "now". There is no blue, pink or neon glow.
  - **Night** (default): green-black `#0f1413`, with mint `#6fd0bc` for actions.
  - **Daylight:** ivory paper `#f7f5f0`, with deep teal `#17605a` buttons and white text, for sunlight in a courtyard.
  - Results use a leaf green, amber and red only, kept apart from the teal brand. Every key colour pair passes WCAG AA in both themes.
- **Low text, self-explanatory:**
  - Each screen leads with one large action and an icon.
  - Details such as eligibility steps and "about these areas" fold away until someone opens them.
  - Paired actions share one width and height, so the main choice is obvious.
- **One icon system:** lucide icons only, one stroke weight (1.75) and four sizes.
- **Layout:** a sidebar on laptops, and a top bar with bottom tabs and a central mic button on phones. Every screen works at 390 px and 1440 px with no sideways scrolling.
- **Installable:** a web app manifest and icons, so an ASHA can add it to the home screen.
- **Copy:**
  - The question is shown large in the elder's own script, with one English line for the helper.
  - The family never sees the word "dementia".

## Voice: built on Wispr Flow

Every spoken answer lands in one focused answer box. There are four ways to fill it, and the elder or helper can switch at any time.

```mermaid
flowchart LR
  elder(["Elder speaks"])
  flow["<b>Wispr Flow</b><br/>types into the focused box<br/>(hold Fn, or the Android bubble)"]
  chrome["<b>Phone listens</b><br/>Chrome Web Speech,<br/>starts and stops by itself"]
  sarvam["<b>Sarvam</b><br/>recording sent to /api/stt,<br/>Saaras speech-to-text"]
  tap["<b>Helper taps</b><br/>always available"]
  box["One answer box"]
  parse["Parsers in src/core<br/>digits · words · yes/no · animals"]
  score["Deterministic scoring"]
  elder --> flow --> box
  elder --> chrome --> box
  elder --> sarvam --> box
  tap --> box
  box --> parse --> score
```

| Answer mode | When to use it | Notes |
|---|---|---|
| **Wispr Flow** (default for Flow users) | A laptop, or an Android phone with the Flow bubble | Flow types what the elder says into ShrutiSmriti's answer box. It reaches the people who cannot type, and here it becomes the voice of a medical check. |
| **Phone listens** | Chrome, when Flow is not installed | The fast hearing rounds use it because it starts and stops on its own. It covers about 10 Indian language codes. |
| **Sarvam** (optional) | Languages the browser cannot recognise | Sarvam Saaras covers all 22 languages. It needs `SARVAM_API_KEY` on the server. Long answers are cut into segments under 28 seconds. |
| **Helper taps** | No microphone, a noisy room, or any failure | A 1–9 pad for digits, word chips, and Yes, No or Not sure. |

**What the voice layer guarantees** (each point is covered by a browser probe):

- **A listening failure is never scored as an answer.** If the microphone is blocked, the network drops or a language is not supported, the step switches to tapping and says why.
- **An answer is never cut short.**
  - Word recall waits through natural pauses.
  - Digit capture stops by itself once three digits are heard.
  - A Flow paste that arrives just after time runs out still counts.
- **A stale listener cannot answer the next question.** Each prompt owns its own speech and its own listener.
- **Parsers forgive speech.**
  - Hinglish fillers are never read as digits.
  - Plurals count as the same word, but look-alike words get no credit.
  - "Yes, no" is treated as unclear and asked again, at most twice.

**What the elder hears.**

- **A voice that adapts to their hearing:**
  - If the hearing check says "refer", or the elder says they have trouble hearing, every later question changes. It is spoken about 15% slower and boosted by about 5 dB through a limiter, so it never clips. The words are also shown larger.
  - The helper can switch this on at Setup ("Slower and louder from the start") or off at any time during the check.
  - The hearing test's own digits never change, because their levels are the test.
  - The rule is the pure function [`src/core/voiceprofile.js`](src/core/voiceprofile.js), and a browser probe checks the real playback rate.
- **Recorded voice:**
  - Every prompt, digit and word was rendered **once**, at build time, with Sarvam Bulbul v3 (`npm run voice`).
  - That is 471 clips in 11 languages, for ₹34 or less in total. They are committed to `public/voice/`.
  - So the running app needs no key and pays nothing per check.
- **Fallback:** where no clip exists, the phone's own voice reads the prompt. The text always stays on screen.

## The hearing check

Hearing loss can make a memory test look worse than memory is, so ShrutiSmriti checks hearing first.

It uses the **digits-in-noise** test: a short, language-light hearing screen that WHO's ICOPE handbook accepts and that works over ordinary earphones.

<p align="center">
  <img alt="Illustration of the adaptive staircase: the signal-to-noise ratio steps down after correct rounds and up after missed rounds, settling at a threshold of −12.6 dB, below the −5.6 dB referral line" src="docs/readme/staircase.png" width="100%">
</p>

| Parameter | Value |
|---|---|
| Stimulus | Three different digits from 1 to 9. Neighbouring digits such as 3-4 are never paired, and each digit appears equally often in each position |
| Rounds | 24 (8 in demo mode) |
| Start and steps | Starts at 0 dB SNR. Steps are 4 dB for the first 3 rounds, then 2 dB |
| A correct round | All three digits right |
| Threshold | Mean SNR of rounds 5 to 24, clamped to −24 dB … +10 dB |
| Refer | Threshold above **−5.6 dB** (Hindi DIN-H, 106 normal-hearing adults, 2024) |
| Noise | Speech-shaped noise made from the digit recordings themselves. The noise stays at a fixed level and only the speech level changes |
| Antiphasic mode | Optional. The digits are phase-inverted between the ears, which is more sensitive to some hearing loss. There is no Indian cutoff for it yet |
| Field accuracy | As a telephone test: sensitivity 0.91, specificity 0.93 |

The level maths in [`src/audio/levels.js`](src/audio/levels.js) and the staircase in [`src/core/din.js`](src/core/din.js) are pure functions with unit tests.

## Memory, fairly scored

Education changes how well someone scores on a memory test. It does not change how fast they decline. So ShrutiSmriti does two things:

1. **Thresholds by years of school.** A person who never went to school is not held to a graduate's numbers.
2. **Each person is compared with their own earlier checks.** If a recheck drops by 3 or more animals, or by 2 or more recalled words, the result turns amber.

| Years of school | Animals named in 60 s: concern if below | Words recalled later: concern if at or below |
|---|---|---|
| Never went | 8 | 2 |
| 1 to 5 years | 9 | 2 |
| 6 years or more | 11 | 3 |

Any mistake in day or place adds one memory concern. So does a family score of 2 or more.

```mermaid
flowchart TD
  m{"Memory concerns"}
  m -- "2 or more" --> red["<b>Red</b><br/>see a doctor, with the note"]
  m -- "exactly 1" --> amber["<b>Amber</b><br/>a closer look or a recheck"]
  m -- "none" --> other{"Any other flag?<br/>GDS-5 ≥ 3 · any PHQ-2 yes · hearing refer ·<br/>eating, seeing or moving needs care ·<br/>a drop since the last check"}
  other -- "yes" --> amber
  other -- "no" --> green["<b>Green</b><br/>no concern found today"]
```

All scoring is deterministic code in [`src/core/scoring.js`](src/core/scoring.js), with every threshold in one table. **No AI model ever decides a result.**

## Treatable causes first, then real help

A result is only useful if it leads somewhere. The doctor's note names what to rule out before any label: **vitamin B12, thyroid (TSH), depression, hearing and medicines**. Then the entitlement router ([`src/core/router.js`](src/core/router.js)) lists only the help this person can actually get.

| Route | Shown when | What the person does |
|---|---|---|
| **Free hearing aid**, Rashtriya Vayoshri Yojana | Hearing refer, age 60 or more, and BPL or income up to ₹15,000 a month (asked by voice) | Go to the next ALIMCO assessment camp with Aadhaar and income proof |
| **Hearing aid under ADIP** | Hearing refer and a UDID card with 40% or more disability | Go to an ALIMCO centre or the District Disability Rehabilitation Centre |
| **Geriatric clinic (NPHCE)** | Memory result amber or red | Show the doctor's note and ask for B12 and TSH tests |
| **Tele-MANAS 14416** | The mood questions suggest low mood | Call. It is free, open 24 hours and available in 20 languages |
| **Ayushman Vay Vandana card** | Age 70 or more | Enrol with Aadhaar for hospital cover of up to ₹5 lakh a year |
| **Elderline 14567** | Age 60 or more | Call for information, guidance and support |

### The follow-up plan

A referral only helps if someone checks that it happened. Every result comes with a plan ([`src/core/followup.js`](src/core/followup.js)):

| Follow-up | When | For whom | What the ASHA does |
|---|---|---|---|
| **7-day** | 7 days after the check | Amber or red, or anyone with a hearing-aid, clinic or helpline referral | Visit or call, and ask whether they went. The plan names each place |
| **30-day** | 30 days after | Amber or red | Confirm they saw a doctor, and note what was found (referral completion) |
| **6-month recheck** | 6 months after | Everyone | Run the check again with the alternate word list, so the elder is not simply remembering the first test |

- **Due, overdue, done.** Each item is upcoming, due from its day, or overdue a week later. An ASHA marks it done on the phone.
- **Where it shows up:**
  - My elders lists the people with follow-ups due first.
  - The sidebar shows how many are due now.
- **Calendar reminders.** One tap downloads a standard `.ics` file with an all-day event and a 9 am alert for each open follow-up. It works with Google Calendar, Outlook and the phone's own calendar.
- **No health details in the calendar.** The calendar file carries only the elder's name and the kind of visit. It never includes the result, the condition or the referral, because calendars sync to the cloud. A unit test checks this.
- **Indian calendar days.** Dates follow the Indian calendar day (UTC+5:30), so a check at 11 pm is not filed under the next day.

## Family mode

Children who moved to cities often watch a parent forget for years and call it old age. Family mode lets them start the check from far away. No server ever stores the result.

```mermaid
sequenceDiagram
  autonumber
  actor Child as Son or daughter (city)
  participant A as ShrutiSmriti on the child's phone
  actor Parent as Parent (village)
  participant B as ShrutiSmriti on the parent's phone
  Child->>A: Enters name, age, language and schooling
  A-->>Child: A check link, ready for WhatsApp
  Child->>Parent: Sends the link
  Parent->>B: Opens it, puts on earphones, answers by voice
  B->>B: Scores on the phone and saves to IndexedDB
  B-->>Parent: Result spoken aloud, with a "Send the result back" button
  Parent->>Child: Sends the result link
  Child->>A: Opens it and sees the result, the ICOPE card and the help routes
  Note over A,B: The result is compressed into the link fragment, the part after the hash sign.<br/>Browsers never send the fragment to a server. Every field is checked before it is shown.
```

## Architecture

```mermaid
flowchart TB
  flow["Wispr Flow app"]
  subgraph server["Server · Docker or Vercel"]
    static["Static app and 471 recorded voice clips<br/>rendered once with Sarvam Bulbul v3"]
    stt["/api/stt"]
    amap["/api/animal-map"]
  end
  subgraph device["Phone browser"]
    ui["<b>React 19 UI</b><br/>9 steps · 9 screens"]
    core["<b>src/core</b> · pure, unit-tested<br/>parse · din · animals<br/>scoring · router · share"]
    voice["<b>src/voice</b><br/>listen · record · speaker"]
    audio["<b>src/audio</b><br/>DIN levels · Web Audio"]
    db[("IndexedDB<br/>results stay here")]
  end
  static --> ui
  flow -- "types into the answer box" --> ui
  ui --> core
  ui --> voice
  ui --> audio
  ui --> db
  voice <--> webspeech["Chrome Web Speech"]
  voice -- "audio, Sarvam mode only" --> stt --> saaras["Sarvam Saaras"]
  core -. "one unfamiliar word, optional" .-> amap -.-> groq["Groq free tier"]
```

#### Key decisions

- **A pure core.** Scoring, the staircase, parsing, routing and link encoding are plain functions with no I/O. So do the voice profile and the follow-up plan. That is why 118 unit tests can cover them fully.
- **Every external service is optional.** Each has a fallback, so `docker compose up` works with no `.env`.
- **One set of handlers, two hosts.** The framework-free handlers in `server/handlers.js` serve both the Docker Express server and the Vercel functions in `api/`.
- **Health data never goes to an AI model.** The optional animal-word helper accepts one word of letters only, and refuses anything longer. It uses Groq only, because Gemini's free-tier terms forbid health data.
- **Pre-rendered voice.** On Vercel, recorded clips are served with a long cache header, so each downloads once. That helps on weak networks.

| Layer | Technology |
|---|---|
| Front end | React 19, Vite 6, hand-written CSS with design tokens (night and daylight themes), lucide icons, a hash router |
| Voice in | Wispr Flow, Chrome Web Speech API, Sarvam Saaras via `/api/stt`, tap |
| Voice out | Sarvam Bulbul v3 clips, rendered once, with `speechSynthesis` as the fallback |
| Audio | Web Audio API: speech-shaped noise, SNR control, an antiphasic option |
| Storage | IndexedDB on the device, and sessionStorage to resume a check |
| Server | Express 5 (Docker, `node:20-alpine`) or Vercel functions |
| Tests | `node:test` (unit), puppeteer-core with Chrome (end-to-end runs and probes) |

## Evidence base

Each part of the check is an established method. ShrutiSmriti delivers it by voice.

| Part | Method | Evidence in Indian or low-literacy settings |
|---|---|---|
| Hearing | Digits-in-noise (Smits 2013), 24 adaptive triplets | Hindi DIN-H (2024): referral cutoff −5.6 dB from 106 normal-hearing adults. As a telephone test: sensitivity 0.91, specificity 0.93 |
| Word learning and recall | 10/66 adaptation of CERAD (Hindi list) | The 10/66 algorithm, tested in sites that included India, had 94% sensitivity in low-education groups. ICMR-NCTB delayed recall: AUC 0.79–0.94 |
| Animal naming | Category fluency, 60 s | ICMR-NCTB: AUC 0.77–0.99 by language. LASI-DAD norms by education |
| Mood | GDS-5 (GDS-H wording), PHQ-2 | In a rural Hindi sample with median schooling of 0 years, GDS-5 had 87% sensitivity and 87% specificity |
| Family view | Brief CSI-D, 6 items | India: AUROC 0.97 (a clinic sample, so likely optimistic) |
| Healthy ageing | WHO ICOPE Step 1 | India was in WHO's first ICOPE pilot. AIIMS Delhi screens 4,500+ elders a year |

## Languages

The setup screen lists all **22 official languages of India plus English**. Each language has an honest status.

| Status | Languages |
|---|---|
| Validated source wording | Hindi (10/66 word list, GDS-H) |
| Team-reviewed | English |
| Full draft pack, awaiting native-speaker review | Kannada, Tamil, Telugu, Bengali, Marathi, Malayalam, Gujarati, Punjabi, Odia, Urdu |
| Uses the closest pack, clearly marked | Assamese (Bengali pack); Bodo, Dogri, Maithili, Nepali, Sanskrit, Santali and Sindhi (Hindi pack); Kashmiri (Urdu pack); Konkani (Marathi pack); Manipuri (English pack) |
| Recorded voice | Hindi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Odia, English |

The animal lexicon has about 140 animals, with names in 12 languages plus romanised forms. Elders mix languages freely, and the scoring expects it.

## Quick start

### Try it online

Watch the 3-minute demo first: **[youtu.be/WZUZ3YZP27o](https://youtu.be/WZUZ3YZP27o)**.

**[shrutismriti.vercel.app](https://shrutismriti.vercel.app)**. Open it in Chrome or Edge, put on earphones, and start a check. On a phone, use **Add to Home screen** to install it. For a quick look, choose **Demo length** and **Helper taps** in Setup.

### Run with Docker (no keys)

```bash
git clone https://github.com/nitya-prakash-pandey-2005/shrutismriti.git
cd shrutismriti
docker compose up --build
# open http://localhost:8080
```

It runs with **no `.env` at all**. Keys only switch on optional features. Use Chrome or Edge with earphones for the hearing check.

### Develop

```bash
npm install
npm run dev               # app on http://localhost:5175, API on :8080
npm run dev:https         # use the microphone from a phone on the same Wi-Fi
npm test                  # 118 unit tests
npm run shots             # full end-to-end run in Chrome + screenshots (needs npm run dev)
node scripts/probes.mjs   # 11 browser probes (needs npm run dev)
npm run build && npm start   # production build served on :8080
```

Node 20 or later is required. The browser scripts look for Chrome at its default Windows path. Set `CHROME=/path/to/chrome` to change it.

> [!TIP]
> **Try it in two minutes.** In Setup, choose **Demo length** and **Helper taps**. Demo length cuts the hearing test to 8 rounds. Helper taps lets you answer without a microphone.

### Environment variables

Copy `.env.example` to `.env` and fill in only what you have. Never commit `.env`.

| Variable | Used for | Without it |
|---|---|---|
| `SARVAM_API_KEY` | `npm run voice` (a one-off pre-render), and Sarvam mode at `/api/stt` | The recorded voice still plays. Sarvam mode says "key not set" |
| `WISPR_API_KEY` | Reserved for direct Wispr Flow API integration (Wispr grants access) | People use the Wispr Flow app, which types into the answer box |
| `GROQ_API_KEY` | Optional: map one unfamiliar animal word to an animal | Only the built-in lexicon is used |
| `GEMINI_API_KEY` | Not used for any health data (see [Privacy and safety](#privacy-and-safety)) | Nothing changes |
| `PORT` | Production server port | 8080 |

### Deploy to Vercel

The live demo runs at **https://shrutismriti.vercel.app**. To deploy your own copy:

1. Import the repository in Vercel. The framework preset is **Vite**, and the output folder is `dist`; `vercel.json` already sets both.
2. Add no environment variables. Every core feature works without them.

> [!CAUTION]
> Do not set `SARVAM_API_KEY` on a public deployment. Anyone who opens the site could spend your credits through `/api/stt`.

## Testing and quality

| Suite | Command | What it proves |
|---|---|---|
| **Unit tests: 118, in 14 files** | `npm test` | The voice profile after a hearing referral; the follow-up plan, its due and overdue states and its calendar file (escaping, line folding, no health details); the staircase maths and threshold, digit triplets, noise and speech levels, scoring bands and colour rules, the ICOPE card, the drop-from-last check, every entitlement route, the hash router, share-link round-trips and validation, content-pack completeness for every language, the parsers, the summary, and the API handlers |
| **Browser probes: 11** | `node scripts/probes.mjs` | After a hearing referral, prompts really play at 0.85 speed, and the helper can switch back. A follow-up marked done survives a reload. Every word in the list plays. "Say it again" never hangs. A microphone failure switches to tap and scores nothing. A late Flow paste counts. A 4-second pause does not end recall. Sarvam waits for its transcript. A broken link still shows a page |
| **End-to-end run** | `npm run shots` | The full check in Chrome on a laptop and a phone. Fails on any console error or sideways scroll |
| **Docker** | `docker compose up --build` | Starts with no `.env`, serves the app and the voice clips, and `/api/stt` answers "key not set" |

## Project structure

```text
shrutismriti/
├── src/
│   ├── core/          pure logic, unit-tested: parse, din (staircase), animals, scoring, router (entitlements), share (result links), voiceprofile, followup
│   ├── content/       23 languages, 12 language packs, multilingual animal lexicon
│   ├── audio/         DIN level maths and the Web Audio player
│   ├── voice/         browser listening, Sarvam recording, speaker (recorded voice first)
│   ├── steps/         the nine steps: Consent, Hearing, Words, Animals, Orientation, Delayed, Questions, Mobility, Family
│   ├── screens/       Home, Setup, Check, Result, DoctorNote, Elders, FamilyLink, Received, SelfCheck
│   ├── ui/            VoiceBox, Prompt, YesNoQuestion, Staircase, Rail, ResultView, FollowUpPlan, ErrorBoundary
│   ├── lib/           summary, hash router, i18n, health, theme, download
│   ├── store/         session (resume) and IndexedDB
│   └── styles/        design tokens and app styles
├── server/            framework-free API handlers and the Express server
├── api/               Vercel functions: health, stt, animal-map
├── public/
│   ├── icon.svg       the logo (mark.svg without the tile)
│   ├── icons/         install icons; manifest.webmanifest
│   └── voice/         471 pre-rendered clips in 11 languages + manifest.json
├── scripts/           dev, render-voice, shots, probes, deck, readme-assets, make-logo
├── tests/             118 unit tests
├── docs/
│   ├── deck/          pitch deck (HTML source and PDF)
│   ├── readme/        README graphics and their HTML sources
│   ├── screens/       screenshots from the end-to-end run
│   ├── superpowers/   design spec and implementation plan
│   └── VIDEO_SCRIPT.md
├── Dockerfile · docker-compose.yml · vercel.json · .env.example
└── LICENSE · THIRD_PARTY_NOTICES.md
```

## Privacy and safety

- **Results stay on the device**, in IndexedDB. There is no account and no server database.
- **The consent prompt says how speech is handled.** The listening service in use (Wispr Flow, Chrome or Sarvam) turns speech into text.
- **Family results travel inside the link**, after the `#`, so they are never sent to a server. Every field is checked before it is shown.
- **No elder audio or health data goes to any AI model.** The optional animal-word helper only ever sees one unfamiliar word.
- **Calendar reminders carry no health details:** only the name and the kind of visit.
- **No frightening labels.**
  - The family never sees the word "dementia".
  - Every result says "awareness check, not a diagnosis".
  - Low mood always comes with a helpline number.

## Regulation

- **CDSCO's Medical Device Software guidance (July 2026)** classes software by its purpose. Screening and triage is a medical purpose.
  - A memory referral tool is likely **Class B**.
  - A hearing screen is likely **Class A**.
  - The prototype is framed as an awareness and referral check. A licence application follows the validation study.
- **DPDP Rules 2025:**
  - The notice is read aloud in the elder's language.
  - Consent is given by voice.
  - Data stays on the device by design.
- **Being honest about accuracy.**
  - Where 7.4% of people have dementia, even a check that is 85% sensitive and 85% specific gives about 1 true case for every 3 red results.
  - So ShrutiSmriti is a triage step: it rechecks amber before any referral and brings the right people to a doctor sooner.

## Honest limits and the validation plan

#### What is not done yet

- **Not yet validated.** The thresholds are provisional, drawn from ICMR-NCTB, LASI-DAD and DIN-H.
- **The hearing cutoff has limits.** The −5.6 dB cutoff comes from Hindi listeners with standard (diotic) presentation. The antiphasic mode has no Indian cutoff yet.
- **Language packs are drafts.** Every pack other than Hindi and English needs a native speaker's review.
- **Earphones are not calibrated.** That adds variance. The self-check page (`#/selfcheck`) lets a team measure test-retest agreement.

#### The validation study

It follows STARD 2015 and TRIPOD+AI, and will be registered on CTRI.

- **People:** about 465 elders, with 100 with dementia, 115 with mild cognitive impairment and 250 without either. At least half will have never gone to school.
- **Languages:** Kannada and Hindi.
- **Reference standard:**
  - consensus diagnosis using ICMR-NCTB, CDR and an informant;
  - pure-tone audiometry;
  - a psychiatrist's interview.
- **Partners:** we plan to run it with a Bengaluru memory clinic, and would approach NIMHANS and CBR-IISc.

| Measure | Target |
|---|---|
| Dementia cases flagged | 85% or more, with a gap under 5 points between people who can and cannot read |
| Automatic vs trained human scoring | Agreement (kappa) of 0.9 or more |
| Completion | 90% or more finish, in 8 minutes or less |
| Referral completion | 60% or more of red results see a doctor within 30 days |
| Treatable causes | Every red result gets B12 and TSH ordered, and the number treated is counted |

## Roadmap

| When | What |
|---|---|
| **Next 3 months** | Native-speaker review of every language pack. A pilot at 3 Ayushman Arogya Mandirs in Bengaluru and rural Karnataka. Start the validation study |
| **6 to 12 months** | Referral tracking linked to ABHA. An anonymised district dashboard for NPHCE officers. Direct Wispr Flow API integration |
| **Beyond** | On-device Indian speech recognition (AI4Bharat IndicConformer) for villages without a network. A caregiver voice track. A CDSCO Class B licence |

## Licence

The code is released under the [MIT licence](LICENSE).

These parts keep their own terms, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md):

- the clinical instruments (10/66 word list, GDS, PHQ-2, CSI-D, WHO ICOPE);
- the fonts (SIL Open Font License);
- the recorded voice clips.

## Sources

| Topic | Source |
|---|---|
| Dementia prevalence in India | [LASI-DAD (Lee 2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10338640/) |
| Schooling and hearing-aid use among elders | [LASI Wave 1 factsheet](https://www.iipsindia.ac.in/sites/default/files/other_files/LASI_W1_Elderly_India.pdf) |
| 10/66 dementia algorithm | [Prince et al., *Lancet* 2003](https://doi.org/10.1016/S0140-6736(03)12772-9) |
| ICMR Neuro-Cognitive Tool Box | [*Frontiers in Neurology* 2021](https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2021.661269/full) |
| Hindi digits-in-noise test | [*Indian J Otolaryngol* 2024](https://doi.org/10.1007/s12070-024-04606-x) |
| Antiphasic digits-in-noise | [*Ear and Hearing*](https://doi.org/10.1097/aud.0000000000000775) |
| Telephone digits-in-noise | [Smits et al. 2004](https://pubmed.ncbi.nlm.nih.gov/14974624/) |
| GDS in rural Hindi speakers | [PubMed 38689281](https://pubmed.ncbi.nlm.nih.gov/38689281/) |
| Brief CSI-D | [Prince et al. 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3427892) |
| WHO ICOPE Handbook, 2nd ed. | [WHO 2024](https://www.who.int/publications/i/item/9789240103726) |
| Rashtriya Vayoshri Yojana | [ALIMCO scheme document](https://alimco.in/WriteReadData/UserFiles/file/Rashtriya%20Vayoshri%20Yojana.pdf) |
| CDSCO Medical Device Software guidance | [CDSCO, July 2026](https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf) |
| Also cited in the deck | Lancet Commission on dementia (2024); TREATDEM (NIMHANS); SANSCOG (CBR-IISc); UNFPA India Ageing Report 2023; MoHFW MNS training manual for Medical Officers |

---

<p align="center">
  <img src="public/icon.svg" width="44" alt=""><br/>
  <b>ShrutiSmriti</b> · श्रुति स्मृति<br/>
  <sub>Made by Team Dhwani for <i>India Runs on Voice</i> (Scaler × Wispr Flow), healthcare track. Built by voice with Wispr Flow.</sub><br/>
  <sub>An awareness and referral check, not a diagnosis. If you are worried about someone's memory or hearing, please see a doctor.</sub>
</p>
