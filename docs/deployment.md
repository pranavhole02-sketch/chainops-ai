# Deployment

Production target:

- CloudFront for the frontend.
- Cloudflare R2 for object storage.
- ECS/Fargate for FastAPI and Celery workers.
- RDS PostgreSQL with pgvector.
- ElastiCache Redis for queues/cache.
- Secrets Manager for runtime secrets.
- CloudWatch logs and alarms.
- WAF and ACM at the edge.

Deployment flow:

1. Pull request checks run lint, typecheck, tests, build, Docker builds.
2. Merge to `main` deploys staging.
3. Staging smoke test passes, including a crypto invoice generation and payment-verification dry run.
4. Manual approval deploys production.
5. Production smoke test runs and alerts are monitored.

Migration rule: prefer backward-compatible migrations and deploy schema changes before code that depends on them.
