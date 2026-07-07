import { apiGet, apiPost } from "@/lib/api/client";
import type { RiskLevel } from "@/lib/types";

export interface AlertRule {
  id: string;
  workspace_id: string;
  name: string;
  condition_type: string;
  threshold_value: number;
  severity: RiskLevel;
  channel: "email" | "telegram" | "discord";
  enabled: boolean;
}

export function getAlertRules(workspaceId: string) {
  return apiGet<AlertRule[]>(`/workspaces/${workspaceId}/alert-rules`, [
    {
      id: "alert_rpc_latency",
      workspace_id: workspaceId,
      name: "RPC latency above 2s",
      condition_type: "rpc_latency_ms",
      threshold_value: 2000,
      severity: "high",
      channel: "discord",
      enabled: true
    }
  ]);
}

export function testAlertRule(workspaceId: string, ruleId: string) {
  return apiPost(`/workspaces/${workspaceId}/alert-rules/${ruleId}/test`, {}, {
    workspace_id: workspaceId,
    rule_id: ruleId,
    triggered: true,
    delivery_status: "queued"
  });
}
