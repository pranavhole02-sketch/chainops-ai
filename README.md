# ChainOps AI

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

**Production-ready Web3 AIOps SaaS** for wallet-risk monitoring, RPC/API health checks, incident response, AI investigation, RAG runbooks, alerts, automations, billing and admin diagnostics.

> ChainOps AI does not execute trades, custody funds, manage private keys, or provide buy/sell/hold recommendations.

## Highlights

| Area | What it does |
|---|---|
| **Wallet risk** | Monitors watched wallets and scores their risk context |
| **Incidents** | Timeline and runbook-driven incident response |
| **AI Copilot** | Evidence-backed investigation grounded in RAG runbooks |
| **Automations** | Approval-safe automation builder |
| **Billing** | Crypto invoice pricing and payment verification |
| **Diagnostics** | Admin view of API, workers, integrations and failed jobs |

## Screenshots

### Command Center

![Command Center](screenshots/command-center.png)

### Wallet Risk Monitor

![Wallet Risk Monitor](screenshots/wallets.png)

### Incident Detail

![Incident Detail](screenshots/incident-detail.png)

### AI Copilot

![AI Copilot](screenshots/copilot.png)

### Crypto Billing

![Crypto Billing](screenshots/billing.png)

## Architecture

- Frontend: Next.js, TypeScript, Tailwind CSS, Recharts, Framer Motion, lucide-react.
- Backend: FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, Celery.
- Data: PostgreSQL/pgvector as system of record, Redis for queue/cache.
- Realtime: SSE and WebSocket endpoints.
- AI: Groq-backed model client, RAG chunking/embedding path, AI safety policy.
- Web3: EVM address validation and wallet-risk scoring; provider API keys are environment-driven.
- Production: Docker, CI, AWS target docs, structured docs and runbooks.

## Product Surface

- `/app/command-center`: health score, wallet risk, live monitor state, AI investigation panel.
- `/app/wallets`: read-only watched wallets and wallet detail risk context.
- `/app/incidents`: incident board and incident detail with timeline/runbook flow.
- `/app/copilot`: evidence-backed AI operations assistant.
- `/app/learning`: AI/Web3 production learning lab.
- `/app/alerts`: alert rule builder and test delivery flow.
- `/app/automations`: approval-safe automation builder.
- `/app/docs`: knowledge base intake for RAG.
- `/app/billing`: crypto invoice pricing, payment verification, and subscription state.
- `/app/settings`: workspace controls.
- `/app/admin`: diagnostics for API, workers, integrations, and failed jobs.

## Local Setup

```bash
corepack pnpm install
py -m pip install -r apps/api/requirements-dev.txt
```

Run the frontend:

```bash
corepack pnpm --filter @chainops/web dev
```

Run the backend:

```bash
cd apps/api
py -m uvicorn app.main:app --reload
```

Run local infrastructure:

```bash
docker compose up --build
```

## Verification

Backend:

```bash
cd apps/api
py -m ruff check app
py -m mypy app
```

Frontend:

```bash
corepack pnpm --filter @chainops/web lint
corepack pnpm --filter @chainops/web typecheck
corepack pnpm --filter @chainops/web build
```

## Environment Variables Needed

Database and Redis variables are intentionally excluded here.

Frontend:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_DEMO_WORKSPACE_ID=demo-workspace
NEXT_PUBLIC_REOWN_PROJECT_ID=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Backend/security:

```bash
ENVIRONMENT=development
JWT_SECRET_KEY=
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001
SUPPORT_EMAIL=
```

AI:

```bash
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-20b
GROQ_API_BASE_URL=https://api.groq.com/openai/v1
```

Chain providers:

```bash
ALCHEMY_API_KEY=
QUICKNODE_URL=
```

Crypto billing:

```bash
CRYPTO_BILLING_ETHEREUM_ADDRESS=
CRYPTO_BILLING_POLYGON_ADDRESS=
CRYPTO_BILLING_BASE_ADDRESS=
```

Storage/cloud:

```bash
CLOUDFLARE_R2_BUCKET_NAME=
CLOUDFLARE_R2_ENDPOINT_URL=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_PUBLIC_BASE_URL=
```

## Docs

- [Feature README](FEATURE_README.md)
- [Architecture](docs/architecture.md)
- [API](docs/api.md)
- [AI Safety](docs/ai-safety.md)
- [Security](docs/security.md)
- [Deployment](docs/deployment.md)
- [Runbooks](docs/runbooks.md)
- [Sales Positioning](docs/sales.md)
