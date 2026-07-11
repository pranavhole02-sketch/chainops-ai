# API

The API is versioned under `/api/v1`.

Important groups:

- `/auth`: signup, login, logout, refresh, password reset, current user.
- `/workspaces`: workspace CRUD, members, command center, health, usage.
- `/wallets`: read-only wallet watchlist, sync trigger, events, risk.
- `/monitors` and `/metrics`: service health and time-series dashboard data.
- `/incidents`: lifecycle, AI summaries, runbooks, postmortems.
- `/copilot`: chat, daily summary, wallet-risk explanation.
- `/documents`: knowledge base upload, retrieval, reindex.
- `/alert-rules` and `/automation-rules`: response configuration.
- `/billing`: crypto payment options, crypto invoices, payment verification, subscription.
- `/events` and `/ws`: realtime dashboard updates.

OpenAPI is available at `/openapi.json` and `/docs` when the API is running.

For the full route-by-route and function-by-function backend reference, see `docs/backend-routes-functions.md`.
