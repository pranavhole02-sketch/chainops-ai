import type { CommandCenterSnapshot, IncidentSummary, WalletSummary } from "@/lib/types";

export const workspaceId = process.env.NEXT_PUBLIC_DEMO_WORKSPACE_ID ?? "demo-workspace";

export const commandCenterSnapshot: CommandCenterSnapshot = {
  workspace_id: workspaceId,
  health_score: 87,
  live: true,
  wallet_risk: {
    score: 74,
    level: "high",
    reasons: [
      "68 percent of value is concentrated in one token.",
      "3 large outgoing transfers happened in the last 24 hours.",
      "RPC latency is above 2 seconds."
    ]
  },
  incidents: { open: 1, investigating: 1, resolved_today: 3 },
  monitors: [
    { name: "Ethereum RPC", status: "degraded", p95_latency_ms: 2240 },
    { name: "Polygon RPC", status: "healthy", p95_latency_ms: 420 },
    { name: "Base API", status: "healthy", p95_latency_ms: 310 }
  ],
  metrics: [
    { time: "09:45", health: 92, latency: 610 },
    { time: "09:50", health: 89, latency: 940 },
    { time: "09:55", health: 81, latency: 2240 },
    { time: "10:00", health: 87, latency: 1180 }
  ],
  ai_summary:
    "Ethereum RPC latency is elevated. Wallet risk is high due to concentration and recent outgoing transfers."
};

export const wallets: WalletSummary[] = [
  {
    id: "wallet_demo_ethereum",
    workspace_id: workspaceId,
    address: "0x52908400098527886E0F7030069857D2E4169EE7",
    chain: "ethereum",
    label: "Treasury Operations",
    risk_score: 74,
    risk_level: "high",
    last_synced_at: new Date().toISOString()
  },
  {
    id: "wallet_demo_base",
    workspace_id: workspaceId,
    address: "0xde709f2102306220921060314715629080e2fb77",
    chain: "base",
    label: "Base Revenue Wallet",
    risk_score: 22,
    risk_level: "low",
    last_synced_at: new Date().toISOString()
  }
];

export const incidents: IncidentSummary[] = [
  {
    id: "incident_rpc_latency",
    workspace_id: workspaceId,
    title: "Ethereum RPC latency above threshold",
    severity: "high",
    status: "investigating",
    source: "service_monitor",
    created_at: new Date(Date.now() - 18 * 60_000).toISOString(),
    ai_summary:
      "Latency crossed 2 seconds for 5 minutes. Recent provider errors point to regional degradation."
  },
  {
    id: "incident_wallet_transfer",
    workspace_id: workspaceId,
    title: "Large outgoing treasury transfer detected",
    severity: "medium",
    status: "open",
    source: "wallet_rule",
    created_at: new Date(Date.now() - 42 * 60_000).toISOString(),
    ai_summary: "A transfer exceeded the configured value threshold and requires review."
  }
];

export const learningModules = [
  "AI Basics for Developers",
  "Embeddings and Vector Search",
  "RAG in Production",
  "AI Agents and Tool Calling",
  "AIOps",
  "Web3 Monitoring",
  "Production AI Reliability",
  "AI Cost and Latency Optimization"
];

