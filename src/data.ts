import { AIAgent, ComplianceControl, SecurityFramework, ScanLog, RemediationPlan } from "./types";

export const PRESET_AGENTS: AIAgent[] = [
  {
    id: "agent-iso",
    name: "ISO-27001 ISMS Sentinel",
    framework: SecurityFramework.ISO27001,
    role: "ISMS Continuous Auditor",
    status: "idle",
    frequency: "continuous",
    targetScope: "IAM Polices, Encryption Keys & Backup Schedules",
    lastRun: "2026-07-06T19:45:00Z",
    totalScans: 1420,
    driftsFound: 12,
    description: "Monitors Annex A controls, specifically cryptography, backup validity, access rights structure, and asset inventory registries."
  },
  {
    id: "agent-nist",
    name: "NIST-CSF Threat Scout",
    framework: SecurityFramework.NIST,
    role: "Endpoint Detection & Incident Response Guard",
    status: "scanning",
    frequency: "continuous",
    targetScope: "OSSEC logs, Firewall rules, VPC Flow logs",
    lastRun: "2026-07-06T19:56:10Z",
    totalScans: 3890,
    driftsFound: 24,
    description: "Maps detection and response capabilities to PR.AC, DE.CM, and RS.RP control clusters across active cloud workloads."
  },
  {
    id: "agent-pci",
    name: "PCI-DSS Transaction Shield",
    framework: SecurityFramework.PCI_DSS,
    role: "Cardholder Data Environment (CDE) Assessor",
    status: "idle",
    frequency: "hourly",
    targetScope: "TLS 1.3 configuration, SQL Injection prevention logs, Database access vectors",
    lastRun: "2026-07-06T19:00:00Z",
    totalScans: 512,
    driftsFound: 3,
    description: "Enforces Requirement 3 (protect stored cardholder data) and Requirement 10 (log and monitor all access to network resources)."
  },
  {
    id: "agent-soc2",
    name: "SOC2 Trust Criteria Engine",
    framework: SecurityFramework.SOC2,
    role: "TSC Security & Confidentiality Auditor",
    status: "remediating",
    frequency: "continuous",
    targetScope: "S3 Buckets, IAM MFA Enforcement, GitHub branch protection rules",
    lastRun: "2026-07-06T19:51:30Z",
    totalScans: 2110,
    driftsFound: 19,
    description: "Evaluates operations against Security, Availability, and Confidentiality Trust Services Criteria. Automatically triggers remediations."
  },
  {
    id: "agent-rmit",
    name: "RMiT Financial Risk Overseer",
    framework: SecurityFramework.RMiT,
    role: "Risk Management in Technology Auditor",
    status: "idle",
    frequency: "weekly",
    targetScope: "Core banking virtual clusters, Data center physical logs, API gateways",
    lastRun: "2026-07-06T12:30:00Z",
    totalScans: 48,
    driftsFound: 2,
    description: "Aligns bank operations with BNM RMiT standards. Monitors cyber resilience, critical third-party controls, and board risk appetite limits."
  },
  {
    id: "agent-cobit",
    name: "COBIT Governance Architect",
    framework: SecurityFramework.COBIT,
    role: "Enterprise IT Alignment Monitor",
    status: "idle",
    frequency: "daily",
    targetScope: "Change management logs, DevOps pipeline telemetry, IT investments ledger",
    lastRun: "2026-07-06T06:00:00Z",
    totalScans: 120,
    driftsFound: 0,
    description: "Ensures alignment of IT services with business objectives, prioritizing APO12 (Managed Risk) and DSS05 (Managed Security Services)."
  },
  {
    id: "agent-sox",
    name: "SOX Ledger Guard",
    framework: SecurityFramework.SOX,
    role: "Financial Data Integrity Watcher",
    status: "idle",
    frequency: "daily",
    targetScope: "ERP access histories, Database audit logs, segregation of duty metrics",
    lastRun: "2026-07-06T05:45:00Z",
    totalScans: 310,
    driftsFound: 5,
    description: "Audits compliance with Section 404 (internal controls over financial reporting), mapping to logical security frameworks."
  }
];

export const PRESET_CONTROLS: ComplianceControl[] = [
  // ISO 27001:2022
  {
    id: "ctrl-iso-1",
    code: "ISO A.5.15",
    name: "Access Control Policy",
    description: "Control access to assets based on business and information security requirements.",
    framework: SecurityFramework.ISO27001,
    status: "Compliant",
    mappedAgentId: "agent-iso",
    remediationAction: "Enforce password policy and eliminate inactive accounts."
  },
  {
    id: "ctrl-iso-2",
    code: "ISO A.8.24",
    name: "Use of Cryptography",
    description: "Ensure proper and effective use of cryptography to protect confidentiality and integrity.",
    framework: SecurityFramework.ISO27001,
    status: "Warning",
    mappedAgentId: "agent-iso",
    remediationAction: "Migrate legacy TLS 1.0/1.1 hosts to TLS 1.3 encryption with AES-256."
  },
  // NIST CSF v2.0
  {
    id: "ctrl-nist-1",
    code: "NIST PR.AC-1",
    name: "Identity & Access Management",
    description: "Identities and credentials are managed for authorized devices, users, and processes.",
    framework: SecurityFramework.NIST,
    status: "Compliant",
    mappedAgentId: "agent-nist",
    remediationAction: "Revoke orphan service accounts and enforce Multi-Factor Authentication."
  },
  {
    id: "ctrl-nist-2",
    code: "NIST DE.CM-1",
    name: "Security Continuous Monitoring",
    description: "The network environment is monitored to identify potential cybersecurity events.",
    framework: SecurityFramework.NIST,
    status: "Compliant",
    mappedAgentId: "agent-nist",
    remediationAction: "Re-index logging pipelines to capture cloud trail alerts in under 5 minutes."
  },
  // PCI-DSS v4.0
  {
    id: "ctrl-pci-1",
    code: "PCI Req 3.4",
    name: "PAN Encryption",
    description: "Render Primary Account Number (PAN) unreadable anywhere it is stored.",
    framework: SecurityFramework.PCI_DSS,
    status: "Compliant",
    mappedAgentId: "agent-pci",
    remediationAction: "Apply HMAC-SHA256 salted hashes to the customer database PAN fields."
  },
  {
    id: "ctrl-pci-2",
    code: "PCI Req 10.2",
    name: "Audit Trail Generation",
    description: "Implement automated audit trails for all system components to reconstruct events.",
    framework: SecurityFramework.PCI_DSS,
    status: "Warning",
    mappedAgentId: "agent-pci",
    remediationAction: "Enable centralized database query logging to syslog daemon."
  },
  // SOC2 Type II
  {
    id: "ctrl-soc2-1",
    code: "SOC2 CC6.1",
    name: "Logical Access Controls",
    description: "The entity authorizes logical access to information assets to protect from unauthorized use.",
    framework: SecurityFramework.SOC2,
    status: "Non-Compliant",
    mappedAgentId: "agent-soc2",
    remediationAction: "Enable MFA for all admin accounts in Azure Active Directory / AWS IAM."
  },
  {
    id: "ctrl-soc2-2",
    code: "SOC2 CC6.6",
    name: "Data Transmission Protection",
    description: "The entity protects data in transit over open, public networks from intercept.",
    framework: SecurityFramework.SOC2,
    status: "Compliant",
    mappedAgentId: "agent-soc2",
    remediationAction: "Configure redirect rules on ingress to drop unencrypted port 80 requests."
  },
  // RMiT (Bank Negara Malaysia)
  {
    id: "ctrl-rmit-1",
    code: "RMiT Sec 10.4",
    name: "Multi-factor Transaction Auth",
    description: "Enforce strong authentication mechanisms for high-value transactional systems.",
    framework: SecurityFramework.RMiT,
    status: "Compliant",
    mappedAgentId: "agent-rmit",
    remediationAction: "Integrate hardware tokens or push notifications for bank teller approvals."
  },
  {
    id: "ctrl-rmit-2",
    code: "RMiT Sec 12.1",
    name: "Data Exfiltration Protection",
    description: "Implement technology tools to continuously prevent sensitive banking data leakage.",
    framework: SecurityFramework.RMiT,
    status: "Warning",
    mappedAgentId: "agent-rmit",
    remediationAction: "Deploy SSL decryption proxy on outbound gateway and enable DLP keywords."
  },
  // COBIT 2019
  {
    id: "ctrl-cobit-1",
    code: "COBIT DSS05.02",
    name: "Manage Connectivity Security",
    description: "Protect enterprise information from malware, unauthorized network ingress, and leaks.",
    framework: SecurityFramework.COBIT,
    status: "Compliant",
    mappedAgentId: "agent-cobit",
    remediationAction: "Verify active intrusion prevention system rules on DMZ gateway routers."
  },
  // SOX Compliance
  {
    id: "ctrl-sox-1",
    code: "SOX Sec 404",
    name: "Financial Data Segregation",
    description: "Establish separate user accounts for financial bookkeeping and validation audits.",
    framework: SecurityFramework.SOX,
    status: "Non-Compliant",
    mappedAgentId: "agent-sox",
    remediationAction: "Implement strict Segregation of Duties (SoD) permissions on SAP/Oracle financials."
  }
];

export const MOCK_SCAN_LOGS: ScanLog[] = [
  {
    id: "log-1",
    timestamp: "2026-07-06T19:56:10Z",
    agentId: "agent-nist",
    agentName: "NIST-CSF Threat Scout",
    framework: SecurityFramework.NIST,
    severity: "info",
    message: "Initiated full VPC Flow Logs vulnerability scan on active node cluster-east-4.",
    controlCode: "NIST DE.CM-1",
    resolved: true
  },
  {
    id: "log-2",
    timestamp: "2026-07-06T19:54:22Z",
    agentId: "agent-soc2",
    agentName: "SOC2 Trust Criteria Engine",
    framework: SecurityFramework.SOC2,
    severity: "critical",
    message: "CRITICAL: Detected public read access on Amazon S3 bucket 'financial-audit-reports-2026'. Violation of Logical Access Controls.",
    controlCode: "SOC2 CC6.1",
    resolved: false
  },
  {
    id: "log-3",
    timestamp: "2026-07-06T19:51:00Z",
    agentId: "agent-iso",
    agentName: "ISO-27001 ISMS Sentinel",
    framework: SecurityFramework.ISO27001,
    severity: "warning",
    message: "WARNING: Found API Gateway endpoint using deprecated SSL cipher suite (TLS_RSA_WITH_AES_128_CBC_SHA).",
    controlCode: "ISO A.8.24",
    resolved: false
  },
  {
    id: "log-4",
    timestamp: "2026-07-06T19:48:15Z",
    agentId: "agent-sox",
    agentName: "SOX Ledger Guard",
    framework: SecurityFramework.SOX,
    severity: "critical",
    message: "CRITICAL: User 'admin-john' holds both Ledger-Editor and Auditor roles simultaneously. Violates Segregation of Duties.",
    controlCode: "SOX Sec 404",
    resolved: false
  },
  {
    id: "log-5",
    timestamp: "2026-07-06T19:45:00Z",
    agentId: "agent-rmit",
    agentName: "RMiT Financial Risk Overseer",
    framework: SecurityFramework.RMiT,
    severity: "warning",
    message: "WARNING: Cross-border database replication node latency exceeded 200ms BNM compliance threshold.",
    controlCode: "RMiT Sec 12.1",
    resolved: false
  }
];

export const PRESET_REMEDIATION_PLANS: RemediationPlan[] = [
  {
    id: "rem-1",
    controlCode: "SOC2 CC6.1",
    framework: SecurityFramework.SOC2,
    description: "Disable public read access on 'financial-audit-reports-2026' S3 bucket and enforce server-side encryption.",
    scriptType: "terraform",
    remediationScript: `resource "aws_s3_bucket" "audit_bucket" {
  bucket = "financial-audit-reports-2026"
}

resource "aws_s3_bucket_public_access_block" "block" {
  bucket = aws_s3_bucket.audit_bucket.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "crypto" {
  bucket = aws_s3_bucket.audit_bucket.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "aws:kms"
    }
  }
}`,
    status: "pending",
    timestamp: "2026-07-06T19:54:22Z"
  },
  {
    id: "rem-2",
    controlCode: "ISO A.8.24",
    framework: SecurityFramework.ISO27001,
    description: "Update Nginx configuration to disable weak cipher suites and enforce TLS 1.3 only.",
    scriptType: "bash",
    remediationScript: `# Disable old SSL protocols and weak ciphers
sudo sed -i 's/ssl_protocols.*/ssl_protocols TLSv1.2 TLSv1.3;/' /etc/nginx/nginx.conf
sudo sed -i 's/ssl_ciphers.*/ssl_ciphers ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;/' /etc/nginx/nginx.conf
sudo systemctl reload nginx
echo "Nginx TLS policy modernized successfully."`,
    status: "pending",
    timestamp: "2026-07-06T19:51:00Z"
  },
  {
    id: "rem-3",
    controlCode: "SOX Sec 404",
    framework: SecurityFramework.SOX,
    description: "Remove write/edit access permissions from 'admin-john' for general ledger transactions to satisfy Segregation of Duties.",
    scriptType: "ansible",
    remediationScript: `- name: Revoke transaction editor role from financial auditor accounts
  community.general.keycloak_user_role_mapping:
    realm: FinancialServices
    username: john.auditor@corporation.com
    client_id: ERP_LEDGER_APP
    roles:
      - name: Transactions_Writer
        state: absent
  register: result`,
    status: "pending",
    timestamp: "2026-07-06T19:48:15Z"
  }
];

export const PRESET_POLICIES_FOR_AUDIT = [
  {
    id: "policy-iam",
    title: "AWS Identity and Access Management (IAM) Policy Template",
    framework: SecurityFramework.SOC2,
    content: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "*",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::financial-reports-internal/*"
    }
  ]
}`
  },
  {
    id: "policy-pass",
    title: "Enterprise Corporate Password Policy",
    framework: SecurityFramework.ISO27001,
    content: `# Enterprise Password Guidelines (v1.2)
1. Password minimum length is set to 6 characters.
2. No complex characters (uppercase/special characters) are strictly required.
3. Passwords expire every 365 days.
4. Local workstation storage of passwords in text files is discouraged but allowed if the machine is encrypted.`
  },
  {
    id: "policy-rmit",
    title: "Bank Core Transaction Logging & Backup Framework",
    framework: SecurityFramework.RMiT,
    content: `# Core Financial Banking App Backup Policy
- All customer transaction databases are backed up weekly at 02:00 Sunday.
- Backups are stored in unencrypted format on a partition map accessible within the LAN.
- The recovery plan is updated and dry-run tested once every two years.
- Multi-factor authentication is disabled on core terminal console ports for emergency uptime override.`
  }
];
