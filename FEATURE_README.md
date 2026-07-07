# ChainOps AI Feature README

## What This App Is

ChainOps AI is a production-oriented Web3 AIOps platform for teams that operate crypto products, wallets, RPC integrations, automations, and incident response workflows.

The app brings monitoring, wallet-risk visibility, incident management, AI investigation, knowledge-base runbooks, alert rules, automation controls, crypto billing, and admin diagnostics into one workspace.

It is not a trading bot, wallet custodian, exchange, or investment-advice tool. It does not ask for private keys, sign transactions, custody funds, execute trades, or give buy/sell/hold recommendations.

## Why It Is Useful

Web3 teams usually need to watch many operational surfaces at the same time:

- wallet activity and risk signals
- RPC/API latency and failure rates
- active incidents and response timelines
- notification delivery health
- internal runbooks and postmortems
- AI-assisted investigation
- billing and plan limits
- worker, queue, and integration diagnostics

Without a single operations layer, teams often spread this work across dashboards, spreadsheets, chat threads, scripts, and provider consoles. ChainOps AI puts the operational workflow in one product so teams can detect issues earlier, explain what happened faster, and respond with more control.

## Core Workflow

1. A team opens the Command Center to inspect workspace health, active incidents, monitor state, wallet risk, and AI-generated operational context.
2. Operators review wallets and risk explanations before escalating suspicious or high-risk activity.
3. If a service or wallet incident appears, the team opens the incident board and follows the timeline, severity, evidence, and runbook flow.
4. The AI Copilot helps summarize likely causes, explain wallet risk, draft postmortems, and retrieve relevant knowledge-base content.
5. Alert rules and automations help the team notify the right channel or prepare response actions with approval controls.
6. Admin diagnostics show whether API, worker, database, Redis, AI, billing, and notification integrations are healthy.
7. Billing uses crypto invoices and transaction-hash verification instead of external card checkout.

## Feature Map

### Command Center

The Command Center is the main operational dashboard.

It shows workspace health, wallet-risk summaries, monitor status, incident state, and AI investigation prompts. It is useful for daily operations because it gives the team one place to understand whether the system is healthy or needs attention.

Screenshot:

![Command Center](screenshots/command-center.png)

### Wallet Risk Monitor

The wallet module tracks watched EVM addresses and displays risk context such as wallet classification, risk score, chain activity, exposure notes, and operational reasons.

It is useful for teams that need to monitor customer, treasury, protocol, or partner wallets without storing private keys or taking custody.

Screenshot:

![Wallet Risk Monitor](screenshots/wallets.png)

### Incident Management

The incident board and incident detail pages help teams track operational issues from detection to resolution.

Incidents include severity, status, timeline updates, runbook actions, root-cause notes, and AI postmortem support. This is useful because incident response becomes structured instead of happening only in chat.

Screenshot:

![Incident Detail](screenshots/incident-detail.png)

### AI Copilot

The AI Copilot helps operators investigate issues, explain observed evidence, retrieve runbook context, and draft summaries.

The assistant is designed for operations support, not financial advice. It separates evidence from hypotheses and refuses trading recommendations.

Screenshot:

![AI Copilot](screenshots/copilot.png)

### Learning Lab

The learning area explains Web3 operations concepts, AI safety, monitoring patterns, and production engineering topics.

It is useful for onboarding team members and making operational knowledge easier to understand.

### Alert Rules

Alert rules let teams define notification behavior for operational events.

The UI supports rule creation and test delivery flows so teams can validate that alerts are configured before relying on them during incidents.

### Automation Builder

The automation builder lets teams configure response workflows with approval-aware actions.

It is useful for reducing repeated manual work while still keeping risky actions under human control.

### Knowledge Base

The docs area lets teams add operational documents that can be indexed for retrieval.

This supports RAG-style workflows where the AI Copilot can answer using internal runbooks, escalation notes, and incident procedures.

### Crypto Billing

Billing uses non-custodial crypto invoices.

The app generates an invoice with a configured merchant receiving address, chain, asset, amount, payment URI, and required confirmations. Operators can submit a transaction hash for verification. This keeps billing aligned with crypto-native teams.

The app never requests private keys and never signs transactions for users.

Screenshot:

![Crypto Billing](screenshots/billing.png)

### Settings

Workspace settings provide controls for operational preferences such as notification channels, AI behavior, and workspace configuration.

This is useful because teams need one place to adjust runtime behavior without editing code.

### Admin Diagnostics

Admin diagnostics expose health checks for core platform services and integrations.

This helps operators quickly see whether failures are coming from the API, worker queue, chain provider, AI provider, notification provider, billing configuration, database, or Redis.

## Backend Capabilities

The FastAPI backend provides versioned APIs for:

- authentication
- workspace access control
- wallets and risk data
- service monitors and metrics
- incidents and postmortems
- AI copilot workflows
- document ingestion and retrieval
- alert rules
- automation rules
- crypto billing
- realtime events
- admin diagnostics

Every workspace-scoped endpoint is designed around `workspace_id`, so teams can separate customer or organization data by workspace.

## AI Safety Model

The AI system is built for operational support. It can help explain incidents, summarize evidence, draft postmortems, and retrieve runbook context.

It should not:

- provide trading advice
- recommend buy/sell/hold decisions
- claim certainty without evidence
- send external notifications without approval
- request or process private keys

This makes the AI useful for operations while keeping it away from unsafe financial or custodial behavior.

## Production Engineering Value

The app is structured as production software, not a static demo.

It includes:

- Next.js frontend with typed API modules
- FastAPI backend with Pydantic contracts
- SQLAlchemy data models
- PostgreSQL and pgvector target
- Redis-backed worker architecture
- Celery worker target
- SSE/WebSocket realtime surface
- Docker Compose local infrastructure
- AWS deployment target documentation
- CI workflow templates
- backend tests, frontend tests, Playwright flows, and screenshot capture
- environment-driven secrets and provider configuration

## Who This Is For

ChainOps AI is useful for:

- crypto SaaS teams
- Web3 infrastructure teams
- wallet-monitoring teams
- protocol operations teams
- incident-response teams
- startups that need monitoring, AI investigation, and operational workflows in one product

## What Problem It Solves

ChainOps AI reduces the gap between detecting a Web3 operations issue and knowing what to do next.

It helps teams answer:

- Is the platform healthy right now?
- Which wallets or services need attention?
- What changed before the incident?
- What evidence do we have?
- Which runbook applies?
- Who should be notified?
- Which automations can help?
- Are our providers and workers healthy?
- Is billing configured and verifiable?

## What It Does Not Do

ChainOps AI does not:

- custody funds
- manage private keys
- sign blockchain transactions
- execute trades
- provide investment advice
- replace human approval for sensitive actions
- act as a blockchain explorer replacement

## Summary

ChainOps AI is a Web3 operations platform that combines monitoring, wallet risk, incident response, AI investigation, runbooks, alerts, automations, crypto billing, and admin diagnostics.

It is useful because it turns scattered Web3 operations work into one clear workflow: detect risk, investigate with evidence, respond with runbooks and alerts, verify systems, and keep the business running.
