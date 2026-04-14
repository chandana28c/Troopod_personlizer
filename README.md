# Troopod — AI Landing Page Personalizer (Gemini Free Tier)

Match your landing page to your ad creative using Google Gemini AI (free).

## Get your FREE Gemini API key

1. Go to https://aistudio.google.com
2. Sign in with your Google account
3. Click **Get API key** → **Create API key**
4. Copy the key — it's free with generous limits (15 req/min, 1500 req/day)

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
```

Push to a GitHub repo, then import it at vercel.com.

### 2. Add environment variable in Vercel

In your Vercel project → **Settings → Environment Variables**:

| Name | Value |
|------|-------|
| `GEMINI_API_KEY` | `AIza...your key...` |

### 3. Deploy

Vercel auto-detects Next.js — no config needed. Just push and it deploys.

Or via CLI:
```bash
npm i -g vercel
vercel
```

---

## Run locally

```bash
npm install
cp .env.local.example .env.local
# Add your GEMINI_API_KEY to .env.local
npm run dev
```

Visit http://localhost:3000

---

## Project structure

```
troopod-personalizer/
├── src/app/
│   ├── layout.tsx
│   ├── page.tsx                ← main UI
│   ├── page.module.css
│   ├── globals.css
│   └── api/personalize/
│       └── route.ts            ← calls Gemini API (server-side)
├── .env.local.example
├── next.config.js
├── package.json
└── tsconfig.json
```

## Model used

`gemini-1.5-flash` — Google's fastest free model, supports text + image input.

Free tier limits: 15 requests/minute, 1,500 requests/day, 1M tokens/minute.
