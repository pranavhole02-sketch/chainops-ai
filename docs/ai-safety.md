# AI Safety

ChainOps AI is an operational-risk and incident-response product. It does not execute trades, custody funds, manage private keys, or provide buy/sell/hold recommendations.

Controls:

- Trading-advice prompts are refused.
- Retrieved document text is treated as untrusted context.
- Responses separate observed evidence from AI hypotheses.
- AI-generated external messages require user approval.
- Model, prompt version, latency, token usage, and source chunks are stored with generated reports.
- Sensitive prompts and documents are not logged in production.

