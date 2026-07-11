# Backend Routes and Function Reference

This document explains the current FastAPI backend in `apps/api/app` by route, function, and module.

## Runtime Overview

- App factory: `apps/api/app/main.py:create_app`.
- API prefix: most product routes are mounted under `/api/v1`.
- System routes: `/`, `/health`, `/openapi.json`, `/docs`, and `/redoc` are not under `/api/v1`.
- Auth model: protected HTTP routes use either an access token in the `Authorization: Bearer <token>` header or the `chainops_session` cookie.
- Demo auth: `Authorization: Bearer demo-token` returns the built-in `demo-user` for `demo-workspace`.
- Workspace auth: workspace-scoped routes depend on `require_workspace_member`.
- Persistence state: SQLAlchemy models and Alembic migrations exist, but the current route handlers mostly return deterministic demo data rather than reading/writing the database.
- Background jobs: Celery is configured with Redis and demo task implementations.

## App Startup

`create_app()` creates the FastAPI application, configures CORS, installs custom exception handlers, registers all routers, instruments the app with OpenTelemetry, and returns the app instance.

`install_routes(app, prefix)` mounts these routers under the configured prefix:

- auth
- users
- workspaces
- wallets
- wallet connections
- service monitors
- metrics
- incidents
- AI copilot
- knowledge-base documents
- alerts
- automations
- learning
- billing
- admin
- realtime

It also registers unversioned system routes:

- `GET /health`
- `GET /`

## Authentication and Authorization Flow

`get_current_user()` in `app/core/auth.py` resolves the current user in this order:

1. If the header is exactly `Authorization: Bearer demo-token`, return demo user data.
2. Otherwise, read the `chainops_session` cookie.
3. If no cookie exists, read the bearer token from the `Authorization` header.
4. If no token exists, return `401 Missing bearer token`.
5. Decode the JWT and return `CurrentUser`.

`require_workspace_member(workspace_id, user)` checks workspace access:

- Allowed if `workspace_id` is in `user.workspace_ids`.
- Allowed if `user.role == "owner"`.
- Otherwise returns `403 Workspace access denied`.

Important current behavior:

- `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`, password reset routes, `POST /api/v1/auth/logout`, `POST /api/v1/workspaces`, and `GET /api/v1/workspaces` are public as written.
- `GET /api/v1/admin/diagnostics` requires an authenticated user but not a workspace check.
- `WEBSOCKET /api/v1/ws/workspaces/{workspace_id}` accepts the socket without auth in the current code.
- `GET /api/v1/events/workspaces/{workspace_id}` does require workspace membership.

## Route Reference

### System and Docs

| Method | Path | Function | Auth | Purpose |
| --- | --- | --- | --- | --- |
| GET | `/` | `root` | Public | Returns service name, docs path, and health path. |
| GET | `/health` | `health` | Public | Returns API health status. |
| GET | `/openapi.json` | FastAPI generated | Public | Returns OpenAPI schema. |
| GET | `/docs` | FastAPI generated | Public | Swagger UI. |
| GET | `/redoc` | FastAPI generated | Public | ReDoc UI. |

### Auth Routes

Base path: `/api/v1/auth`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `/signup` | `signup` | Public | `SignupRequest` | Builds a workspace id from `workspace_name`, hashes the password, creates a JWT, sets `chainops_session`, and returns `TokenResponse`. |
| POST | `/login` | `login` | Public | `LoginRequest` | Creates a demo-workspace JWT, sets `chainops_session`, and returns `TokenResponse`. Password is accepted but not verified against a database yet. |
| POST | `/logout` | `logout` | Public | None | Deletes the `chainops_session` cookie and returns a message. |
| POST | `/refresh` | `refresh` | Authenticated | None | Creates a new access token for the current user and resets the session cookie. |
| POST | `/request-password-reset` | `request_password_reset` | Public | `PasswordResetRequest` | Returns a generic reset-email queued message. |
| POST | `/reset-password` | `reset_password` | Public | `PasswordResetConfirm` | Hashes the new password and returns an accepted message. No token lookup is implemented yet. |
| GET | `/me` | `me` | Authenticated | None | Returns current user id, email, workspace ids, and role. |

Auth helper functions:

- `set_session_cookie(response, token)`: sets an HTTP-only `chainops_session` cookie with `SameSite=lax`; `secure` is true only in production.
- `clear_session_cookie(response)`: deletes the same cookie.

### User Routes

Base path: `/api/v1/users`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| GET | `/profile` | `profile` | Authenticated | None | Returns current user id, email, and role. |
| PATCH | `/preferences` | `update_preferences` | Authenticated | `UserPreferences` | Echoes saved user preferences. Current defaults are `theme=system`, `timezone=UTC`, `alert_digest=true`. |

### Workspace Routes

Base path: `/api/v1/workspaces`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_workspace` | Public | `WorkspaceCreate` | Creates a deterministic workspace id from the name and returns a free plan. |
| GET | `` | `list_workspaces` | Public | None | Returns the demo workspace. |
| GET | `/{workspace_id}` | `get_workspace` | Workspace member | None | Returns demo workspace metadata for the requested id. |
| PATCH | `/{workspace_id}` | `update_workspace` | Workspace member | `WorkspaceUpdate` | Updates the workspace name in the response only. |
| POST | `/{workspace_id}/members` | `invite_member` | Workspace member | `MemberInvite` | Returns a demo member invitation object. |
| PATCH | `/{workspace_id}/members/{member_id}` | `update_member` | Workspace member | `MemberInvite` | Returns updated member data. |
| DELETE | `/{workspace_id}/members/{member_id}` | `remove_member` | Workspace member | None | Returns a deletion message. |
| GET | `/{workspace_id}/command-center` | `get_command_center` | Workspace member | None | Returns the full demo command-center snapshot. |
| GET | `/{workspace_id}/health-score` | `get_health_score` | Workspace member | None | Returns only the workspace health score from the command-center snapshot. |
| GET | `/{workspace_id}/usage` | `get_usage` | Workspace member | None | Returns demo usage counters and limits for the pro plan. |

Related helper:

- `command_center_snapshot(workspace_id)` returns health, wallet risk, incident counts, monitors, metric series, and AI summary.

### Wallet Routes

Base path: `/api/v1/workspaces/{workspace_id}/wallets`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_wallet` | Workspace member | `WalletCreate` | Validates EVM address, builds a wallet response, and includes a calculated default risk score. |
| GET | `` | `list_wallets` | Workspace member | None | Returns demo wallets for the workspace. |
| GET | `/{wallet_id}` | `get_wallet` | Workspace member | None | Finds a demo wallet by id, falling back to the first demo wallet. |
| PATCH | `/{wallet_id}` | `update_wallet` | Workspace member | `WalletUpdate` | Updates the returned wallet label only. |
| DELETE | `/{wallet_id}` | `delete_wallet` | Workspace member | None | Returns a deletion message. |
| POST | `/{wallet_id}/sync` | `sync_wallet` | Workspace member | None | Returns a queued demo wallet-sync job id. |
| GET | `/{wallet_id}/events` | `wallet_events` | Workspace member | None | Returns one demo ERC-20 outgoing transfer event. |
| GET | `/{wallet_id}/risk` | `wallet_risk` | Workspace member | None | Calculates a high-risk wallet score from hard-coded risk inputs. |

Wallet helper functions:

- `build_wallet_response(workspace_id, payload)`: builds a wallet id from the last eight address characters and attaches risk score fields.
- `validate_evm_address(address)`: accepts only `0x` plus 40 hex characters.
- `score_wallet_risk(risk_input)`: computes bounded score, level, and reasons.
- `classify_risk_level(score)`: maps `0-30` to low, `31-60` to medium, `61-80` to high, and `81-100` to critical.

### Wallet Connection Routes

Base path: `/api/v1/workspaces/{workspace_id}/wallet-connections`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `/challenge` | `create_wallet_connection_challenge` | Workspace member | `WalletConnectionChallengeRequest` | Validates address and returns a human-readable read-only signing challenge. |
| POST | `/verify` | `verify_wallet_connection` | Workspace member | `WalletConnectionVerifyRequest` | Validates address, validates challenge content and age, recovers the signer with `eth_account`, compares signer to address, then returns a read-only connected wallet response. |

Wallet connection helper functions:

- `build_wallet_connection_message(workspace_id, address, connector, issued_at)`: creates the exact multi-line message that the user signs.
- `validate_connection_message(workspace_id, payload)`: checks workspace, address, connector, purpose, issued timestamp, and 10-minute TTL.

### Service Monitor Routes

Base path: `/api/v1/workspaces/{workspace_id}/monitors`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_monitor` | Workspace member | `MonitorCreate` | Creates a demo monitor response. `type` must be `api`, `rpc`, or `worker`. |
| GET | `` | `list_monitors` | Workspace member | None | Returns demo Ethereum RPC and Base API monitors. |
| GET | `/{monitor_id}` | `get_monitor` | Workspace member | None | Returns a degraded Ethereum RPC monitor response for the id. |
| PATCH | `/{monitor_id}` | `update_monitor` | Workspace member | `MonitorUpdate` | Returns updated name and URL values. |
| DELETE | `/{monitor_id}` | `delete_monitor` | Workspace member | None | Returns a deletion message. |

### Metrics Route

Base path: `/api/v1/workspaces/{workspace_id}/metrics`

| Method | Path | Function | Auth | Purpose |
| --- | --- | --- | --- | --- |
| GET | `` | `get_metrics` | Workspace member | Returns the `metrics` series from `command_center_snapshot`. |

### Incident Routes

Base path: `/api/v1/workspaces/{workspace_id}/incidents`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_incident` | Workspace member | `IncidentCreate` | Returns a new open incident response with current timestamp. |
| GET | `` | `list_incidents` | Workspace member | None | Returns demo incidents. |
| GET | `/{incident_id}` | `get_incident` | Workspace member | None | Returns a demo incident with timeline and evidence. |
| PATCH | `/{incident_id}` | `update_incident` | Workspace member | `IncidentUpdate` | Updates title and/or status on the returned incident object. |
| POST | `/{incident_id}/resolve` | `resolve_incident` | Workspace member | None | Transitions from `mitigated` to `resolved`. |
| POST | `/{incident_id}/ignore` | `ignore_incident` | Workspace member | None | Transitions from `open` to `ignored`. |
| POST | `/{incident_id}/ai-summary` | `ai_summary` | Workspace member | None | Runs the AI safety policy over a demo summary and returns content. |
| POST | `/{incident_id}/runbook` | `runbook` | Workspace member | None | Returns a four-step incident runbook. |
| POST | `/{incident_id}/postmortem` | `postmortem` | Workspace member | None | Returns a Markdown postmortem summary. |

Incident lifecycle functions:

- `transition_incident(current, action)`: validates state transitions using the `TRANSITIONS` map.
- Invalid transitions raise `ValueError`.

Supported statuses:

- `open`
- `investigating`
- `mitigated`
- `resolved`
- `postmortem_done`
- `ignored`
- `duplicate`

### AI Copilot Routes

Base path: `/api/v1/workspaces/{workspace_id}/copilot`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `/chat` | `chat` | Workspace member | `ChatRequest` | Sends user message plus demo context to `generate_ai_response`. |
| POST | `/daily-summary` | `daily_summary` | Workspace member | None | Returns a fixed daily operational summary. |
| POST | `/wallet-risk-explanation` | `wallet_risk_explanation` | Workspace member | None | Generates a risk explanation from demo risk context. |

AI helper functions:

- `generate_ai_response(prompt, context)`: returns a local demo answer when no Groq API key is configured. If a Groq key exists, it calls the Groq OpenAI-compatible chat completions endpoint.
- `enforce_ai_safety_policy(user_prompt, draft_content)`: refuses buy/sell/hold trading advice, ensures output includes `Observed evidence`, and ensures output includes `AI hypothesis`.

### Knowledge Base Routes

Base path: `/api/v1/workspaces/{workspace_id}/documents`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_document` | Workspace member | `DocumentCreate` | Normalizes and chunks content, creates deterministic embedding metadata, and returns indexed document summary. |
| GET | `` | `list_documents` | Workspace member | None | Returns the demo RPC failover runbook document. |
| GET | `/{document_id}` | `get_document` | Workspace member | None | Returns document metadata and one demo chunk. |
| DELETE | `/{document_id}` | `delete_document` | Workspace member | None | Returns a deletion message. |
| POST | `/{document_id}/reindex` | `reindex_document` | Workspace member | None | Returns a queued reindex status. |

Knowledge-base helper functions:

- `chunk_text(text, max_chars=1200, overlap=120)`: collapses whitespace, splits text into overlapping chunks, and returns an empty list for blank input.
- `deterministic_embedding(text, dimensions=32)`: hashes text with SHA-256, maps bytes into normalized float values, and returns a deterministic vector.

### Alert Rule Routes

Base path: `/api/v1/workspaces/{workspace_id}/alert-rules`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_alert_rule` | Workspace member | `AlertRulePayload` | Creates a deterministic alert id and returns the payload. |
| GET | `` | `list_alert_rules` | Workspace member | None | Returns a demo RPC latency alert rule. |
| PATCH | `/{rule_id}` | `update_alert_rule` | Workspace member | `AlertRulePayload` | Returns the updated rule payload. |
| DELETE | `/{rule_id}` | `delete_alert_rule` | Workspace member | None | Returns a deletion message. |
| POST | `/{rule_id}/test` | `test_alert_rule` | Workspace member | None | Evaluates a demo `rpc_latency_ms > 2000` alert and returns queued delivery status. |

Alert helper functions:

- `AlertCondition(metric_name, operator, threshold)`: immutable dataclass for a metric condition.
- `evaluate_alert_condition(condition, samples)`: evaluates the latest sample for `gt`, `gte`, `lt`, `lte`, and `eq`; for `consecutive_failures`, checks that the last N samples are HTTP status codes `>= 500`.

### Automation Rule Routes

Base path: `/api/v1/workspaces/{workspace_id}/automation-rules`

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| POST | `` | `create_automation_rule` | Workspace member | `AutomationRulePayload` | Creates a deterministic automation id and returns the payload. |
| GET | `` | `list_automation_rules` | Workspace member | None | Returns a demo incident-summary automation rule. |
| PATCH | `/{rule_id}` | `update_automation_rule` | Workspace member | `AutomationRulePayload` | Returns the updated rule payload. |
| DELETE | `/{rule_id}` | `delete_automation_rule` | Workspace member | None | Returns a deletion message. |

### Learning Route

Base path: `/api/v1/workspaces/{workspace_id}/learning`

| Method | Path | Function | Auth | Purpose |
| --- | --- | --- | --- | --- |
| GET | `` | `list_learning_modules` | Workspace member | Returns built-in learning module titles with generated slugs and demo progress. |

### Billing Routes

Billing routes are mounted directly under workspace billing paths.

| Method | Path | Function | Auth | Request | Purpose |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/v1/workspaces/{workspace_id}/billing/payment-options` | `payment_options` | Workspace member | None | Returns supported crypto chain/asset pairs. |
| POST | `/api/v1/workspaces/{workspace_id}/billing/crypto-invoices` | `create_crypto_invoice` | Workspace member | `CryptoInvoiceRequest` | Builds a crypto invoice and maps validation errors to HTTP 422. |
| GET | `/api/v1/workspaces/{workspace_id}/billing/crypto-invoices/{invoice_id}` | `get_crypto_invoice` | Workspace member | None | Rebuilds a demo invoice and overwrites its invoice id. |
| POST | `/api/v1/workspaces/{workspace_id}/billing/crypto-invoices/{invoice_id}/verify-payment` | `verify_invoice_payment` | Workspace member | `CryptoPaymentVerificationRequest` | Returns a demo confirming verification response. |
| GET | `/api/v1/workspaces/{workspace_id}/billing/subscription` | `subscription` | Workspace member | None | Returns demo active crypto subscription metadata. |

Billing helper functions:

- `supported_payment_options()`: flattens supported assets by chain.
- `get_receiving_address(chain)`: reads configured public receiving address for the chain or falls back to demo address, then validates it as an EVM address.
- `build_crypto_invoice(workspace_id, payload)`: validates chain/asset support, calculates amount due from the plan price, creates a 30-minute expiry, hashes invoice inputs into `crypto_inv_<hash>`, and builds an EIP-681-style payment URI.
- `verify_crypto_payment(invoice_id, tx_hash)`: returns a demo `confirming` response with one confirmation.
- `enforce_usage_limits(limits, usage, field, increment)`: raises `ValueError` if adding usage would exceed plan limits.

Supported billing constants:

- Plans: `free`, `pro`, `startup`.
- Chains: `ethereum`, `polygon`, `base`.
- Assets: `USDC`, `USDT`, `ETH`, depending on chain.

### Admin Route

Base path: `/api/v1/admin`

| Method | Path | Function | Auth | Purpose |
| --- | --- | --- | --- | --- |
| GET | `/diagnostics` | `diagnostics` | Authenticated | Returns demo status for API, database, Redis, failed jobs, and external integrations. |

### Realtime Routes

| Method | Path | Function | Auth | Purpose |
| --- | --- | --- | --- | --- |
| WebSocket | `/api/v1/ws/workspaces/{workspace_id}` | `workspace_socket` | Public as written | Accepts a socket, sends a command-center snapshot immediately, then sends another snapshot every five seconds until disconnect. |
| GET | `/api/v1/events/workspaces/{workspace_id}` | `workspace_events` | Workspace member | Returns a `text/event-stream` response with three snapshot events spaced one second apart. |

## Request and Response Models

Shared models in `app/schemas.py`:

- `MessageResponse`: `{ "message": string }`.
- `RiskResponse`: score `0-100`, risk level, and reasons.
- `Pagination`: limit and offset model, currently not wired into routes.
- `TimelineEvent`: common timeline-event shape, currently not wired into route response models.

Auth models:

- `SignupRequest`: email, name, password, workspace name.
- `LoginRequest`: email and password.
- `TokenResponse`: access token, bearer token type, and workspace id.
- `PasswordResetRequest`: email.
- `PasswordResetConfirm`: reset token and new password.

Wallet models:

- `WalletCreate`: address, chain, label.
- `WalletUpdate`: optional label.
- `WalletConnectionChallengeRequest`: address and connector.
- `WalletConnectionVerifyRequest`: address, chain, label, connector, signed message, and signature.

Billing models:

- `CryptoInvoiceRequest`: plan, chain, asset.
- `CryptoInvoice`: invoice id, workspace id, method, plan, chain, chain id, asset, amount, receiving address, payment URI, status, confirmations required, expiry.
- `CryptoPaymentVerificationRequest`: transaction hash matching `0x` plus 64 hex characters.
- `CryptoPaymentVerification`: invoice id, tx hash, status, confirmations, required confirmations, and message.

## Core Function Reference

### `app/core/config.py`

- `Settings`: central environment-backed settings class.
- `parse_cors_origins(value)`: converts comma-separated CORS env string into a list.
- `is_production`: true only when `environment == "production"`.
- `get_settings()`: cached settings factory using `lru_cache`.

### `app/core/security.py`

- `hash_password(password)`: hashes passwords with Argon2.
- `verify_password(password, password_hash)`: verifies Argon2 hashes and returns false on mismatch.
- `create_access_token(subject, workspace_ids, extra_claims)`: creates a JWT with subject, workspace ids, issued-at, expiry, and access type.
- `decode_access_token(token)`: decodes and verifies the JWT using configured secret and algorithm.

### `app/core/auth.py`

- `CurrentUser`: immutable dataclass with id, email, workspace ids, and role.
- `get_current_user(...)`: resolves user from demo token, cookie, or bearer token.
- `require_workspace_member(workspace_id, user)`: enforces workspace access.

### `app/core/exceptions.py`

- `ChainOpsError`: application exception with message, code, and HTTP status.
- `install_exception_handlers(app)`: converts `ChainOpsError` into `{"error": {"code": ..., "message": ...}}`.

### `app/core/rate_limit.py`

- `InMemoryRateLimiter.check(key, limit, window_seconds)`: keeps recent hits in memory and raises HTTP 429 when over limit.
- `rate_limit(request)`: derives client host and applies the configured per-minute limit.

Current note: this rate-limit dependency exists but is not globally installed in `create_app`.

### `app/core/logging.py`

- `configure_logging()`: configures stdout logging with request id in the format.
- `RequestContextFilter.filter(record)`: ensures all log records have a `request_id` field.

## Domain Service Function Reference

### Demo Data

- `command_center_snapshot(workspace_id)`: builds live dashboard data.
- `demo_wallets(workspace_id)`: returns two demo wallets.
- `demo_incidents(workspace_id)`: returns two demo incidents.

### Workspace Permissions

- `Role`: owner, admin, member, viewer.
- `ROLE_PERMISSIONS`: permission matrix by role.
- `has_permission(role, permission)`: checks if a role has a permission.

### Wallet Risk

- `RiskInput`: input signals used for scoring.
- `RiskScore`: score, level, and human-readable reasons.
- `validate_evm_address(address)`: validates public EVM address format only.
- `classify_risk_level(score)`: converts numeric score into risk level.
- `score_wallet_risk(risk_input)`: adds weighted points for token concentration, large outgoing transfers, activity spikes, suspicious tokens, failed transactions, and RPC latency.

### AI Safety

- `TRADING_INTENT_TERMS`: phrases that trigger refusal.
- `SafetyResult`: refused flag plus content.
- `enforce_ai_safety_policy(user_prompt, draft_content)`: refuses trading advice and labels safe operational output.

### Chain Events

- `normalize_transfer_event(raw)`: normalizes raw transfer fields into tx hash, addresses, token symbol, amount, and raw payload.

### Notifications

- `redact_destination(destination)`: masks email/user destination values.
- `queue_notification(channel, destination, message)`: returns a queued notification object with a redacted destination and message preview.

### Audit Log

- `audit_event(workspace_id, actor_user_id, action, entity_type, entity_id)`: returns a timestamped audit-event dictionary. It does not write to the database yet.

## Database Layer

### `app/db/base.py`

- `Base`: SQLAlchemy declarative base.
- `new_id(prefix)`: returns `prefix_<uuid hex>`.
- `IdMixin`: provides a string primary-key `id`.
- `TimestampMixin`: provides timezone-aware `created_at` and `updated_at`.

### `app/db/session.py`

- `engine`: SQLAlchemy engine built from `Settings.database_url`.
- `SessionLocal`: session factory.
- `get_db()`: FastAPI-style generator dependency that yields and closes a session.

Current note: no current route handler depends on `get_db`.

### SQLAlchemy Models

| Model | Table | Purpose |
| --- | --- | --- |
| `User` | `users` | User identity, email, name, password hash, email verification time. |
| `Workspace` | `workspaces` | Workspace account and plan. |
| `WorkspaceMember` | `workspace_members` | User role inside a workspace. |
| `Wallet` | `wallets` | Watched wallet address, chain, label, risk score, risk reasons, sync time. |
| `ChainEvent` | `chain_events` | Normalized blockchain events for a wallet. |
| `ServiceMonitor` | `service_monitors` | API/RPC/worker monitor definitions and status. |
| `MetricPoint` | `metric_points` | Time-series metric samples. |
| `Incident` | `incidents` | Incident state, severity, AI summary/root cause, timestamps. |
| `IncidentEvent` | `incident_events` | Timeline events and evidence for incidents. |
| `IncidentAIReport` | `incident_ai_reports` | AI-generated incident reports and source chunks. |
| `KnowledgeDocument` | `knowledge_documents` | Uploaded/indexed knowledge-base documents. |
| `KnowledgeChunk` | `knowledge_chunks` | Document chunks and embeddings. |
| `AlertRule` | `alert_rules` | Alert conditions, severity, channel, enabled state. |
| `AutomationRule` | `automation_rules` | Trigger/action automation configuration. |
| `Notification` | `notifications` | Notification delivery records. |
| `LearningModule` | `learning_modules` | Learning content metadata. |
| `LearningProgress` | `learning_progress` | User progress through learning modules. |
| `Subscription` | `subscriptions` | Workspace plan and crypto payment reference. |
| `UsageCounter` | `usage_counters` | Period usage counts for limits and billing. |
| `AuditLog` | `audit_logs` | Workspace audit history. |

## Worker Function Reference

Celery app: `app/workers/celery_app.py`

- Broker: `settings.redis_url`.
- Result backend: `settings.redis_url`.
- Acks late: enabled.
- Worker prefetch multiplier: `1`.
- Task routes map each worker module to a dedicated queue.

Beat schedule: `app/workers/schedules.py`

- `check-service-monitors-every-minute`: runs every 60 seconds with demo workspace and monitor args.
- `roll-up-usage-hourly`: runs every 3600 seconds for demo workspace.

Tasks:

| Function | Queue | Purpose |
| --- | --- | --- |
| `sync_wallet(self, workspace_id, wallet_id)` | `wallet_sync` | Calculates demo wallet risk and returns job id. |
| `check_service_monitor(self, workspace_id, monitor_id)` | `service_monitor_check` | Returns demo checked status and job id. |
| `analyze_incident(self, workspace_id, incident_id)` | `incident_analysis` | Calls `generate_ai_response` with incident context and returns analysis. |
| `generate_report(self, prompt, context)` | `ai_generation` | Calls `generate_ai_response` and returns job id plus generated content. |
| `ingest_document(self, workspace_id, document_id, content)` | `document_ingestion` | Chunks content, creates first deterministic embedding, and returns counts. |
| `deliver_notification(self, channel, destination, message)` | `notification_delivery` | Calls `queue_notification` and includes job id. |
| `rollup_usage(self, workspace_id)` | `usage_rollup` | Returns demo current-month rollup status. |

All task decorators use `bind=True`, retry on `Exception`, exponential backoff, and `max_retries=3`.

## Important Implementation Notes

- Many route functions are contract/demo implementations. They shape the API, validation, and response payloads but do not persist changes.
- The database schema is ahead of the route implementations.
- Password hashing and JWT creation are real, but signup/login do not query a user table yet.
- Wallet signature verification is real and uses `eth_account`.
- Crypto billing uses public receiving addresses only. It never asks for or stores private keys.
- AI generation uses Groq when `groq_api_key` is configured and falls back to a safe local response when it is not.
- Rate limiting exists as a reusable dependency but is not wired into the application globally.
- The realtime WebSocket currently has no auth dependency.

## Useful Local Verification Commands

From `apps/api`:

```powershell
py -m pytest
```

Focused examples:

```powershell
py -m ruff check app
py -m mypy app
```
