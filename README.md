# AutoMailer — Cold Email Automation Platform

A production-ready SaaS platform for automating cold email outreach with intelligent contact management, personalized email templates, real-time tracking, and multi-provider support.

## Features

- **Multi-format import** — Upload contacts from Excel (.xlsx/.xls), CSV, or PDF files with automatic column detection
- **Smart personalization** — Dynamic variables (`{name}`, `{company}`, `{title}`, `{email}`) injected into subject lines and email bodies
- **Multi-provider support** — Send via Gmail API or Microsoft Graph (Outlook) with OAuth 2.0 authentication
- **Queue-based sending** — BullMQ + Redis queue with rate limiting, exponential backoff retries, and configurable delays
- **Open & click tracking** — Invisible tracking pixels and redirect links for engagement analytics
- **Unsubscribe management** — Automatic unsubscribe links in every email
- **Real-time dashboard** — Live campaign progress with stats, contact-level status tracking, and CSV export
- **User authentication** — Better Auth with email/password + Google OAuth, session management, 2FA support
- **Subscription billing** — Stripe integration with Free/Pro/Enterprise tiers and usage limits enforcement
- **Dark mode** — Full dark/light theme with smooth transitions

## Tech Stack

### Frontend
- **React 18** + TypeScript
- **Vite 5** for fast builds
- **Tailwind CSS 3** with semantic color tokens
- **React Router 7** for client-side routing
- **Better Auth Client** for authentication
- **Lucide React** for icons
- **Lenis** for smooth scrolling
- **Sonner** for toast notifications

### Backend
- **Node.js** + Express + TypeScript
- **PostgreSQL 16** with Prisma ORM
- **Redis 7** for BullMQ queue
- **Better Auth** for authentication (email/password, Google OAuth, 2FA)
- **Stripe** for subscription billing
- **Google API** (gmail) for Gmail sending
- **Microsoft Graph Client** for Outlook sending
- **Winston** for structured logging
- **Zod** for input validation

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (for PostgreSQL + Redis)

### 1. Start infrastructure

```bash
docker-compose up -d
```

### 2. Set up environment variables

```bash
# Frontend (root)
cp .env.example .env

# Backend
cp server/.env.example server/.env
```

Edit `server/.env` with your credentials:
- `DATABASE_URL` — PostgreSQL connection string
- `BETTER_AUTH_SECRET` — Random 32+ char string (`openssl rand -base64 32`)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth credentials
- `STRIPE_SECRET_KEY` — Stripe secret key

### 3. Install dependencies

```bash
# Frontend
npm install

# Backend
cd server && npm install
```

### 4. Set up database

```bash
cd server
npx prisma generate
npx prisma db push
```

### 5. Start development servers

```bash
# Terminal 1 — Frontend (port 5173)
npm run dev

# Terminal 2 — Backend (port 3001)
cd server
npm run dev
```

### 6. Open the app

Visit [http://localhost:5173](http://localhost:5173)

## Available Scripts

### Frontend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run type-check` | TypeScript type check |

### Backend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start with tsx watch (hot reload) |
| `npm run build` | Compile TypeScript |
| `npm run start` | Run compiled server |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:studio` | Open Prisma Studio |

## Project Structure

```
automailer/
├── client/                          # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/              # Layout shell with navbar
│   │   │   ├── ui/                  # shadcn-style primitives
│   │   │   └── *.tsx                # Feature components
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── lib/                     # Auth client, utils, API client
│   │   ├── pages/                   # Route pages
│   │   ├── services/                # API client, file parsers, email service
│   │   ├── types/                   # Shared TypeScript types
│   │   └── contexts/                # React contexts (theme)
│   └── package.json
│
├── server/                          # Backend (Express + TypeScript)
│   ├── src/
│   │   ├── config/                  # Auth, database, Redis config
│   │   ├── controllers/             # Request handlers
│   │   ├── middleware/              # Auth, rate limiting, plan limits
│   │   ├── routes/                  # Express routers
│   │   ├── services/                # Gmail, Outlook, Stripe, tracking
│   │   ├── workers/                 # BullMQ email sending worker
│   │   ├── utils/                   # Logger, helpers
│   │   └── prisma/                  # Prisma schema
│   └── package.json
│
├── docker-compose.yml               # PostgreSQL + Redis
├── plan.md                          # Detailed implementation plan
└── README.md
```

## API Endpoints

### Authentication (Better Auth)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/sign-up/email` | Register with email/password |
| POST | `/api/auth/sign-in/email` | Login with email/password |
| POST | `/api/auth/sign-in/social` | Social login (Google) |
| POST | `/api/auth/sign-out` | Logout |
| GET | `/api/auth/get-session` | Get current session |

### Campaigns
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/campaigns` | Create campaign |
| GET | `/api/campaigns` | List campaigns (paginated) |
| GET | `/api/campaigns/:id` | Get campaign details |
| PATCH | `/api/campaigns/:id` | Update campaign (draft only) |
| DELETE | `/api/campaigns/:id` | Delete campaign |
| POST | `/api/campaigns/:id/launch` | Launch campaign |
| POST | `/api/campaigns/:id/pause` | Pause campaign |
| POST | `/api/campaigns/:id/resume` | Resume campaign |
| GET | `/api/campaigns/:id/stats` | Get campaign statistics |

### Contacts
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/campaigns/:id/contacts` | Upload contacts |
| GET | `/api/campaigns/:id/contacts` | List contacts (paginated, searchable) |
| DELETE | `/api/campaigns/:id/contacts/:contactId` | Remove contact |
| POST | `/api/campaigns/:id/contacts/bulk-delete` | Bulk delete contacts |

### Billing
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/billing` | Get billing info |
| POST | `/api/billing/checkout` | Create Stripe checkout session |
| POST | `/api/billing/portal` | Create Stripe portal session |
| POST | `/api/webhooks/stripe` | Stripe webhook handler |

### Tracking
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tracking/open/:campaignId/:contactId` | Open tracking pixel (1x1 GIF) |
| GET | `/api/tracking/click/:campaignId/:contactId?url=...` | Click tracking redirect |
| GET | `/api/tracking/unsubscribe/:campaignId/:contactId` | Unsubscribe handler |

## Pricing Tiers

| Feature | Free | Pro ($29/mo) | Enterprise ($99/mo) |
|---------|------|-------------|-------------------|
| Contacts per campaign | 50 | 5,000 | Unlimited |
| Active campaigns | 1 | 10 | Unlimited |
| Email providers | Gmail | Gmail + Outlook | All |
| Templates | 4 basic | All + custom | All + custom |
| Open/click tracking | No | Yes | Yes |
| A/B testing | No | Yes | Yes |
| API access | No | No | Yes |
| White-label | No | No | Yes |

## Security

- **Helmet.js** security headers (CSP, X-Frame-Options, XSS protection)
- **Rate limiting** on all API endpoints (100 req/15min, 20 auth/15min)
- **Zod validation** on all request bodies
- **OAuth tokens** stored encrypted in database with automatic refresh
- **Better Auth** session management with secure cookies
- **Plan limits** enforced at API level

## Deployment

### Frontend → Vercel
```bash
npm run build
# Deploy dist/ folder
```

### Backend → Railway/Render
```bash
cd server
npm run build
# Deploy with DATABASE_URL and REDIS_URL env vars
```

### Database → Managed PostgreSQL
- Railway PostgreSQL, Supabase, or Neon
- Run `npx prisma db push` after deployment

### Redis → Managed Redis
- Upstash, Railway Redis, or Redis Cloud

## License

MIT
