# 🏋️ FitLife AI — Your Personal AI Fitness Coach

FitLife AI is a production-ready, AI-powered fitness & nutrition platform built
with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS**, **Shadcn UI**,
**Prisma + PostgreSQL**, and **NextAuth**. It generates personalized workout
plans, diet plans, and coaching conversations using a swappable AI provider
abstraction (OpenAI / Anthropic / offline mock).

> The app runs **end-to-end with zero API keys** using a deterministic offline
> "mock" provider — perfect for demos and local development. Add an OpenAI or
> Anthropic key to unlock fully personalized AI.

---

## ✨ Features

| Area | What it does |
|------|--------------|
| **Landing page** | Hero, features, benefits, testimonials, pricing, FAQ, CTA, footer — animated, glassmorphic, dark/light. |
| **Auth** | Register, login, forgot-password (NextAuth v5 credentials + JWT). |
| **Onboarding** | 3-step profile wizard that computes BMI, BMR, TDEE, macros & water target. |
| **Dashboard** | Daily calories, weight progress, water tracker, workout progress, streak, goals — all with Recharts. |
| **AI Coach** | ChatGPT-style streaming chat with saved conversation history. |
| **Workout Planner** | Goal/level/equipment-aware plans with sets, reps & rest times. |
| **Diet Planner** | Vegetarian / Vegan / Non-Veg / Keto meal plans with calories & macros. |
| **Progress Tracker** | Log weight/body-fat/calories/workouts; AI trend analysis + charts. |
| **Tools** | BMI, body-fat, calorie & water calculators + achievement badges. |
| **Pricing / Membership** | Free / Pro / Elite tiers with feature comparison. |
| **Admin** | Users, subscriptions, analytics & plan management (role-gated). |
| **AI engines** | Workout generator, diet generator, chatbot, goal recommender, calorie engine, progress analysis. |

---

## 🧱 Tech Stack

- **Framework:** Next.js 15 (App Router) · React 19 · TypeScript
- **Styling:** Tailwind CSS · Shadcn UI · Framer Motion
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth v5 (`next-auth@beta`) with Credentials + JWT
- **Charts:** Recharts
- **AI:** OpenAI / Anthropic abstraction (`AI_PROVIDER` env switch)
- **Validation:** Zod
- **Forms:** React Hook Form
- **Deploy:** Vercel

---

## 📂 Folder Structure

```
fitlife-ai/
├── prisma/
│   ├── schema.prisma          # Users, Profiles, Plans, Logs, Subs, Messages, Notifications
│   └── seed.ts                # Demo + admin seed data
├── public/                    # Static assets (og.png, etc.)
├── src/
│   ├── app/
│   │   ├── (auth)/            # login, register, forgot-password
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/   # NextAuth handler
│   │   │   ├── auth/register/        # Create account
│   │   │   ├── profile/              # Get/update profile
│   │   │   ├── ai/workout|diet|chat/ # AI generators + streaming chat
│   │   │   ├── ai/conversations/     # Chat history
│   │   │   ├── progress/             # Log progress
│   │   │   ├── admin/stats/          # Admin analytics
│   │   │   └── health/               # Liveness probe
│   │   ├── dashboard/          # dashboard, coach, workouts, diet, progress, settings
│   │   ├── onboarding/         # Profile wizard
│   │   ├── admin/              # Admin console
│   │   ├── pricing/  tools/    # Marketing + tools pages
│   │   ├── layout.tsx  globals.css  page.tsx
│   ├── components/
│   │   ├── ui/                # Shadcn primitives (button, card, dialog, …)
│   │   ├── landing/  dashboard/  coach/  workout/  diet/  progress/  tools/  admin/  auth/  onboarding/
│   ├── lib/
│   │   ├── ai/                # provider abstraction, engines, prompts, mock
│   │   ├── auth.ts  prisma.ts  calculators.ts  validations.ts  constants.ts  data.ts  api.ts  utils.ts
│   ├── hooks/  types/
├── .env.example
├── package.json  tsconfig.json  tailwind.config.ts  next.config.js  components.json
```

---

## 🚀 Getting Started

### 1. Install

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`. **Minimum to run locally in demo mode:**

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fitlife"
NEXTAUTH_SECRET="any-random-string"
NEXTAUTH_URL="http://localhost:3000"
AI_PROVIDER="mock"          # mock = no API key needed
```

To enable real AI coaching, set `AI_PROVIDER="openai"` and add
`OPENAI_API_KEY=...` (or `anthropic` + `ANTHROPIC_API_KEY=...`).

### 3. Database

```bash
npx prisma generate
npx prisma db push          # or: npx prisma migrate dev
npm run db:seed             # optional: demo + admin accounts
```

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000

**Demo credentials (after seeding):**
- `demo@fitlife.ai` / `Password123`
- `admin@fitlife.ai` / `Password123`

---

## 🔌 Switching AI Providers

The AI layer is provider-agnostic. Change one env var — no code changes:

```env
AI_PROVIDER="openai"      # or "anthropic" | "mock"
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4o-mini"
# ANTHROPIC_API_KEY / ANTHROPIC_MODEL when using anthropic
```

Implementation: `src/lib/ai/providers.ts` returns an `AIProvider` (OpenAI via
the SDK, Anthropic via `fetch`, or a deterministic Mock). The engines in
`src/lib/ai/engines.ts` call the active provider and gracefully fall back to
rule-based plans if parsing/network fails.

---

## 🧪 Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build (runs `prisma generate`) |
| `npm run start` | Serve production build |
| `npm run lint` | Lint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` / `db:migrate` / `db:studio` | Prisma commands |
| `npm run db:seed` | Seed demo + admin data |

---

## 🗄️ Database Schema (summary)

- **User** (NextAuth: accounts, sessions, verificationToken) → 1:1 **Profile**
- **WorkoutPlan** / **DietPlan** (JSON content) ← **User**
- **ProgressLog** (weight, bodyFat, calories, water, steps) ← **User**
- **Subscription** (FREE/PRO/ELITE) 1:1 **User**
- **Conversation** → many **Message** (chat history) ← **User**
- **Notification**, **Achievement** + **UserAchievement** join

See `prisma/schema.prisma` for enums and relationships.

---

## 🚢 Deploying to Vercel

1. Push this repo to GitHub.
2. In Vercel, **New Project** → import the repo.
3. Set the framework preset to **Next.js** (auto-detected).
4. Add Environment Variables (same as `.env`, but use your production
   `DATABASE_URL` — e.g. from [Vercel Postgres](https://vercel.com/postgres),
   [Neon](https://neon.tech) or [Supabase](https://supabase.com)):
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET` (generate: `openssl rand -base64 32`)
   - `NEXTAUTH_URL` = `https://your-app.vercel.app`
   - `AI_PROVIDER`, `OPENAI_API_KEY` (and/or `ANTHROPIC_API_KEY`)
5. **Build Command** (auto): `prisma generate && next build`
6. After first deploy, run migrations once:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
7. Deploy 🎉 — your app is live.

> **Vercel Postgres tip:** create the store in the Vercel dashboard and it will
> inject `POSTGRES_PRISMA_URL` / `POSTGRES_URL_NON_POOLING`. Point
> `DATABASE_URL` at the non-pooling URL for Prisma.

---

## 🔐 Security & Notes

- Passwords are hashed with **bcrypt** (12 rounds).
- All AI & data routes are server-side and session-protected.
- Input is validated with **Zod** on every API route.
- The chat endpoint streams tokens and persists both sides of the conversation.
- Health disclaimer: FitLife AI provides general guidance, **not medical
  advice**. Consult a professional before starting a new program.

---

## 📈 Roadmap / Extensible Points

- Stripe billing (`STRIPE_SECRET_KEY`) — wire `Membership` tier changes to
  `Subscription`.
- Email reminders via the configured SMTP provider.
- Export PDF reports (plugs into `ProgressLog` + `calculators`).
- Real provider streaming tokens for Anthropic is already wired via SSE.

---

Built with ❤️ as a production-quality reference SaaS.
