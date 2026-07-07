export enum SecurityFramework {
  ISO27001 = "ISO27001:2022",
  NIST = "NIST CSF v2.0",
  PCI_DSS = "PCI-DSS v4.0",
  COBIT = "COBIT 2019",
  SOX = "SOX Compliance",
  SOC2 = "SOC2 Type II",
  RMiT = "RMiT (BNM Malaysia)"
}

export interface ComplianceControl {
  id: string;
  code: string;
  name: string;
  description: string;
  framework: SecurityFramework;
  status: "Compliant" | "Non-Compliant" | "Warning" | "Unmonitored";
  mappedAgentId?: string;
  remediationAction: string;
}

export interface AIAgent {
  id: string;
  name: string;
  framework: SecurityFramework;
  role: string;
  status: "idle" | "scanning" | "remediating" | "paused";
  frequency: "hourly" | "daily" | "weekly" | "continuous";
  targetScope: string;
  lastRun: string;
  totalScans: number;
  driftsFound: number;
  description: string;
}

export interface ScanLog {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  framework: SecurityFramework;
  severity: "info" | "warning" | "critical";
  message: string;
  controlCode: string;
  resolved: boolean;
}

export interface RemediationPlan {
  id: string;
  controlCode: string;
  framework: SecurityFramework;
  description: string;
  scriptType: "bash" | "terraform" | "ansible" | "iam_policy" | "python";
  remediationScript: string;
  status: "pending" | "executed" | "failed";
  timestamp: string;
}
