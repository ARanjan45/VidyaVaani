# VidyaVaani — सबकी भाषा में ज्ञान

> AI Tutor that teaches in your mother tongue | 22 Indian Languages | Voice + Quiz + Bilingual Report

Built for **Build for Good: Bharat** — VIDYA Track: "Learning in Mother Tongue"

---

## 🗂 Project Overview

VidyaVaani is a voice-first AI tutoring platform where students can:

1. **Choose a tutor** (Priya, Arjun, or Nandini)
2. **Enter any topic** (Maths, Science, History, etc.)
3. **Select a language** from all 22 scheduled Indian languages
4. **Speak to the tutor** in their mother tongue and receive spoken responses
5. **See real-time English translation** side-by-side
6. **Take a quiz** and get scored
7. **Download a bilingual PDF report** at the end of the session (in native language + English)

---

## 🌐 Languages Supported

All 22 Scheduled Languages under India's 8th Constitutional Schedule + English:

| Language | Native | Script | Region |
|----------|--------|--------|--------|
| Hindi | हिन्दी | Devanagari | North India |
| Bengali | বাংলা | Bengali | West Bengal, Assam |
| Telugu | తెలుగు | Telugu | AP, Telangana |
| Marathi | मराठी | Devanagari | Maharashtra |
| Tamil | தமிழ் | Tamil | Tamil Nadu |
| Gujarati | ગુજરાતી | Gujarati | Gujarat |
| Kannada | ಕನ್ನಡ | Kannada | Karnataka |
| Malayalam | മലയാളം | Malayalam | Kerala |
| Punjabi | ਪੰਜਾਬੀ | Gurmukhi | Punjab |
| Odia | ଓଡ଼ିଆ | Odia | Odisha |
| Assamese | অসমীয়া | Assamese | Assam |
| Urdu | اردو | Nastaliq | J&K, UP |
| Maithili | मैथिली | Devanagari | Bihar |
| Sanskrit | संस्कृतम् | Devanagari | Pan-India |
| Nepali | नेपाली | Devanagari | Sikkim, Darjeeling |
| Konkani | कोंकणी | Devanagari/Roman | Goa |
| Manipuri | মৈতৈলোন্ | Meitei Mayek | Manipur |
| Bodo | बर'/बड़ो | Devanagari | Assam |
| Dogri | डोगरी | Devanagari | J&K |
| Kashmiri | کٲشُر | Nastaliq | J&K |
| Santali | ᱥᱟᱱᱛᱟᱲᱤ | Ol Chiki | Jharkhand |
| Sindhi | سنڌي | Perso-Arabic | Gujarat, Rajasthan |
| English | English | Latin | Pan-India |

---

## 🔑 APIs You Need (All Free Tiers Available)

### 1. Sarvam AI ⭐ (Core — STT + TTS)
> **Best Indian language AI stack in India. Trained on 1M+ hours of Indian audio.**

- Sign up: https://app.sarvam.ai
- Go to **API Keys** → Create key
- **STT**: `saaras-v2` model — real-time WebSocket streaming, all 22 languages
- **TTS**: `bulbul-v1` model — natural Indian voices (meera, arjun, etc.)
- **Free**: $0 (credits on signup), then ₹1.5/min — very cheap
- Set in `.env.local` as `SARVAM_API_KEY`

### 2. Google Gemini API (AI Brain)
> Used for: tutor responses, English translation, report generation

- Get key: https://aistudio.google.com/app/apikey
- Free tier: 15 RPM, generous quota
- Set as `NEXT_PUBLIC_GEMINI_API_KEY`

### 3. Convex (Database)
> Used for: storing sessions, conversations, reports

- Sign up: https://dashboard.convex.dev
- Run `npx convex dev` in project folder → auto-creates CONVEX_URL
- Set as `NEXT_PUBLIC_CONVEX_URL`

### 4. Stack Auth (Authentication)
> Used for: user login/signup

- Sign up: https://app.stack-auth.com
- Create a new project → copy the 3 keys
- Set as:
  - `NEXT_PUBLIC_STACK_PROJECT_ID`
  - `NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY`
  - `STACK_SECRET_SERVER_KEY`

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy env and fill in your keys
cp .env.local.example .env.local
# Edit .env.local with your keys

# 3. Start Convex (in separate terminal)
npx convex dev

# 4. Start Next.js dev server
npm run dev

# 5. Open http://localhost:3000
```

---

## 🏗 Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js 16 + React 19 | App Router, SSR |
| Styling | CSS variables + Tailwind 4 | Custom Indian color palette |
| AI Tutor | Gemini 2.5 Flash | Fast, multilingual, free tier |
| STT | Sarvam AI saaras-v2 | Best Indian language ASR |
| TTS | Sarvam AI bulbul-v1 | Natural Indian voices (meera, arjun) |
| Translation | Gemini 2.5 Flash | Side-by-side EN translation |
| Database | Convex | Real-time, easy to deploy |
| Auth | Stack Auth | Simple OAuth |
| PDF | jsPDF | Bilingual report download |

---

## 📁 Folder Structure

```
vidyavaani/
├── app/
│   ├── (main)/
│   │   ├── dashboard/        # Topic + language + tutor selection
│   │   ├── tutor-room/[id]/  # Live voice session + bilingual view
│   │   └── history/          # Past sessions
│   ├── api/
│   │   ├── getToken/         # Sarvam STT token (server-side)
│   │   └── sarvam-tts/       # Sarvam TTS proxy (hides API key)
│   └── page.js               # Landing page
├── convex/
│   ├── schema.js             # TutorRoom, Users tables
│   ├── TutorRoom.js          # Room CRUD + conversation save
│   └── users.js              # User creation
├── services/
│   ├── Languages.js          # All 22 languages config + tutors
│   └── GlobalServices.js     # AITutor(), textToSpeechSarvam(), generateReport()
└── .env.local                # Your API keys (never commit!)
```

---

## 🎯 Features

- **Voice STT**: Sarvam AI WebSocket streaming — low latency, Indian accent optimized
- **Voice TTS**: Sarvam AI bulbul voices — natural Hindi, Tamil, Telugu, Bengali etc.
- **Side-by-side EN translation**: Every utterance auto-translated by Gemini
- **Quiz Mode**: Tutor asks questions, scores 0–10, gives feedback
- **Bilingual PDF Report**: Both native language + English in one PDF
- **Session History**: All past sessions stored in Convex, viewable anytime
- **23 Languages**: Full Sarvam support for all 22 scheduled + English
- **3 Tutor Personalities**: Priya (gentle), Arjun (energetic), Nandini (academic)

---

## 📝 Notes

- Sarvam's WebSocket STT may require checking their latest streaming endpoint docs:
  https://docs.sarvam.ai/api-reference/endpoints/speech-to-text-streaming
  The token endpoint and WS URL might change slightly — check docs when setting up.
- For languages like Urdu, Kashmiri, Sindhi (RTL scripts), the chat bubbles use `direction: rtl`
  which is set in globals.css via language-specific selectors.
- jsPDF doesn't natively support Devanagari/other Indian scripts — the PDF uses Unicode
  encoded via UTF-8 which works for English + most scripts. For full native script in PDF,
  consider adding a custom font (see jsPDF docs for addFileToVFS).

---

## 🏆 Hackathon Alignment

**Track**: VIDYA (विद्या) — Learning, Skilling & Educational Access
**Sub-theme**: Learning in mother tongue

**Impact**: India has 450M+ people who are more comfortable learning in their native
language than in English or Hindi. VidyaVaani removes the language barrier from education
by letting students learn *any subject* through *voice conversation* in their own tongue,
making quality AI tutoring accessible to first-generation learners, rural students, and
anyone the current English-centric EdTech system has left behind.
