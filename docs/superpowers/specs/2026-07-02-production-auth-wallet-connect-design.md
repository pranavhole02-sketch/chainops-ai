# Production Auth And Wallet Connect Design

## Goal

Add production-style browser authentication and require post-signup Web3 connection through browser wallet or WalletConnect signature proof.

## Scope

- FastAPI auth endpoints set and clear an HTTP-only session cookie.
- FastAPI authenticated routes accept the session cookie, while retaining `Bearer demo-token` for local demo compatibility.
- Next.js protects `/app/*` routes with middleware by checking for the session cookie.
- Login and signup become real client-side forms that call the API with `credentials: "include"`.
- Signup redirects to `/app/onboarding` so the user connects a wallet before entering the dashboard.
- Onboarding supports injected browser wallets and WalletConnect/Reown AppKit.
- Wallet connection signs a human-readable message only. It never requests private keys, seed phrases, transaction signatures, custody, or trading permissions.

## Architecture

The API continues to issue JWT access tokens, but stores the token in an HTTP-only cookie named `chainops_session`. The browser cannot read the cookie; it is sent automatically to the API and visible to Next.js middleware for route protection. Server-side Next.js API helpers forward the cookie to FastAPI, and client-side helpers use `credentials: "include"`.

Wallet connection uses a two-step challenge flow. The frontend asks FastAPI for a workspace-scoped message, the wallet signs it with `personal_sign`, and FastAPI verifies the recovered EVM address before creating the watched wallet record. Reown AppKit provides WalletConnect/mobile wallet connection; injected wallets use the EIP-1193 provider exposed by browser wallets.

## Testing

- Backend tests cover cookie issuance, cookie-authenticated `/auth/me`, logout cookie clearing, and signature verification failure/success paths.
- Frontend tests cover auth form API calls, redirects, and wallet connection client behavior with mocked providers.
- Full verification runs API tests, web tests, typecheck, and lint/build where feasible.
