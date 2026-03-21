# SwarmIQ Workspace

## Overview

SwarmIQ is a full-stack Web3 application — a gamified AI-powered crypto trading and token swap assistant.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **Animations**: Framer Motion
- **AI**: OpenAI via Replit AI Integrations (no user API key needed)
- **Market data**: CoinGecko API (live prices with fallback)

## Features

- **Dashboard**: Portfolio balance, live token prices, AI signal card, XP progress
- **AI Chat**: GPT-5.2 powered trading assistant with SSE streaming responses, structured Signal/Risk/Confidence badges
- **Swap**: Token swap with token selector, slippage controls, quote simulation
- **Trade**: Price chart with Recharts, buy/sell execution, AI signal overlay
- **Leaderboard**: Global XP/profit rankings with podium, XP bars, live DB data
- **LeaderPool**: Floating animated bubble visualization — each user is a bubble sized/colored by XP
- **Profile**: Avatar upload (base64), username edit, wallet connection, send ETH, badges, trade history
- **Auth**: Email/password with bcryptjs hashing, JWT tokens (30-day), protected routes
- **MetaMask Wallet**: ethers.js BrowserProvider, real ETH balance, auto-reconnect, send ETH
- **Gamification**: XP system (Beginner 0-199 → Pro 200-399 → Alpha 400+ XP), badges
- **Simulation Mode**: Practice trading with $10k fake balance, no real assets

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── swarmiq/            # React + Vite frontend (SwarmIQ app)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/  # OpenAI server package
│   └── integrations-openai-ai-react/   # OpenAI React hooks
```

## Database Tables

- `users` — wallet address, username, XP, level, simulation balance
- `conversations` — AI chat conversations
- `messages` — chat messages (user + assistant)
- `trades` — trade history (buy/sell/swap)
- `badges` — earned badges

## API Routes

- `GET /api/healthz` — health check
- `GET /api/market/prices` — live token prices (CoinGecko)
- `GET/POST /api/openai/conversations` — AI chat conversations
- `POST /api/openai/conversations/:id/messages` — SSE streaming AI chat
- `POST /api/swap/quote` — get swap quote
- `POST /api/swap/execute` — execute simulated swap
- `GET/POST /api/user/profile` — user profile
- `POST /api/gamification/xp` — award XP
- `GET /api/gamification/leaderboard` — rankings
- `GET /api/gamification/badges` — user badges
- `GET/POST /api/trades` — trade history

## XP System

- Swap = +10 XP
- Trade = +20 XP
- Login = +5 XP
- Levels: Beginner (0-199 XP), Pro (200-399 XP), Alpha (400+ XP)

## Badges

- Smart Swapper (5 swaps)
- Dip Hunter (10 trades)
- First Steps (50 XP), Rising Star (200 XP), etc.
