# Security

Security baseline:

- Argon2id password hashing.
- Short-lived access tokens and refresh-token rotation design.
- Workspace membership dependency on workspace-scoped endpoints.
- Role permissions for owner, admin, member, and viewer.
- CORS allowlist from environment.
- Rate-limit middleware utility for auth, AI, crypto billing verification, and provider callback surfaces.
- Structured errors without stack traces in production responses.
- Crypto billing uses public receiving addresses only and never stores private keys.
- Document ingestion validates size and type at API boundary.
- No private keys are requested or stored.
