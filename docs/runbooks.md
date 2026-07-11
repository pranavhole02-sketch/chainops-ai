# Runbooks

## RPC Latency Incident

1. Confirm p95 latency from at least two independent regions.
2. Compare provider status pages and recent error-rate metrics.
3. Shift read traffic to fallback provider if p95 remains above 2 seconds.
4. Reduce non-critical wallet sync concurrency until latency recovers.
5. Notify the configured channel with observed evidence and mitigation state.
6. Generate and review the AI postmortem draft.

## Failed Notification Delivery

1. Check channel provider status.
2. Confirm notification token configuration in Secrets Manager.
3. Retry failed jobs from admin diagnostics.
4. Disable affected alert rule if repeated delivery failure creates noise.
