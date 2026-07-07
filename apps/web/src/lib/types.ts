export type RiskLevel = "low" | "medium" | "high" | "critical";
export type IncidentStatus = "open" | "investigating" | "mitigated" | "resolved" | "postmortem_done" | "ignored";

export interface RiskSummary {
  score: number;
  level: RiskLevel;
  reasons: string[];
}

export interface WalletSummary {
  id: string;
  workspace_id: string;
  address: string;
  chain: "ethereum" | "polygon" | "base";
  label: string;
  risk_score: number;
  risk_level: RiskLevel;
  last_synced_at: string;
}

export interface IncidentSummary {
  id: string;
  workspace_id: string;
  title: string;
  severity: RiskLevel;
  status: IncidentStatus;
  source: string;
  created_at: string;
  ai_summary: string;
}

export interface MonitorSummary {
  name: string;
  status: "healthy" | "degraded" | "down" | "unknown";
  p95_latency_ms: number;
}

export interface MetricPoint {
  time: string;
  health: number;
  latency: number;
}

export interface CommandCenterSnapshot {
  workspace_id: string;
  health_score: number;
  live: boolean;
  wallet_risk: RiskSummary;
  incidents: {
    open: number;
    investigating: number;
    resolved_today: number;
  };
  monitors: MonitorSummary[];
  metrics: MetricPoint[];
  ai_summary: string;
}

