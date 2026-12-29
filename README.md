# Nyaya Vaani — Sarvam Year-End Hackathon

## The problem (large-scale)
India has about 5.9 crore pending court cases (about 5.24 crore in district courts).
Most litigants receive orders and notices in English legal language they cannot
understand. They miss hearing dates, bring wrong documents, and depend on
intermediaries just to know what happened in their own case.

## What it does
A voice-first court-case explainer in Indian languages, built with Sarvam AI:
- Speak, or paste a court order/notice (a sample notice is built in for judges)
- Get a simple explanation in your language: what happened, what it means,
  your next step/date, and documents to bring — read aloud
- **Explanation only, not legal advice** (shown on screen)

**Languages:** all 11 Bulbul languages — Hindi, Bengali, Tamil, Telugu, Kannada,
Malayalam, Marathi, Gujarati, Punjabi, Odia and English. Telugu is the first
working slice; it is not the final scope. The page opens in English;
selecting a language changes the **entire page** — headings, buttons,
labels and messages — into that language, not just the explanation.

**Track:** Open Initiative. Built for the Sarvam Year-End Hackathon (Dec 25–30, 2026).

## Sarvam products used (genuinely, in code)
| Product | Where | What it does |
|---|---|---|
| Saaras (`saaras:v3`) | `server/sarvam.js` → `transcribeWithSaaras`, `POST /speech-to-text` | Voice in: litigant speaks, gets a transcript |
| Sarvam 105B Conversations (`sarvam-105b-conversations`) | `server/sarvam.js` → `explainWithSarvam`, `POST /v2/chat/completions` | Plain-language structured explanation (live-verified Dec 28, 2026) |
| Mayura (`mayura:v1`) | `server/sarvam.js` → `translateWithMayura`, `POST /translate` | Confirmation line in the chosen language |
| Bulbul (`bulbul:v3`) | `server/sarvam.js` → `speakWithBulbul`, `POST /text-to-speech` | Voice out: explanation spoken aloud |

## Run it
React + Node. Requires Node.js 18+.

```bash
npm install
```

```bash
# Demo mode (no key): sample explanation in all 11 languages, demo sample voice
npm start
# open http://localhost:4173

# Live Sarvam mode: key only from the environment, never in code or chat
SARVAM_API_KEY=your_key_here npm start
```

`npm start` builds the React app (`src/main.jsx` to `public/app.js` via esbuild) then starts the Node server. On Render: build command `npm install`, start command `npm start`, set `SARVAM_API_KEY` in environment settings.

Without `SARVAM_API_KEY` the app runs in a clearly-labelled demo mode: the
sample-notice path works end-to-end in every language, and Listen plays a
pre-recorded Bulbul Telugu sample voice, labelled as a demo sample. With the key, the same flows call Saaras, Sarvam
105B, Mayura and Bulbul for real.

## Structure
```
server/index.js   HTTP server + API routes (/api/status, /api/explain, /api/speak, /api/transcribe)
server/sarvam.js  Sarvam API calls (key from SARVAM_API_KEY env only)
server/demo.js    Languages, sample court notice, demo explanations (11 languages)
src/main.jsx      React conversation UI (voice dock sphere, guided thread)
src/i18n.js       Full-page UI strings, 11 languages (English default)
public/           Built app.js (esbuild) + index.html + styles.css
```

License: MIT
