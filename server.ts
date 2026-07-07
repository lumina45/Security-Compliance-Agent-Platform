import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory state for live management
let agents = [
  {
    id: "agent-iso",
    name: "ISO-27001 ISMS Sentinel",
    framework: "ISO27001:2022",
    role: "ISMS Continuous Auditor",
    status: "idle",
    frequency: "continuous",
    targetScope: "IAM Policies, Encryption Keys & Backup Schedules",
    lastRun: new Date().toISOString(),
    totalScans: 1420,
    driftsFound: 12,
    description: "Monitors Annex A controls, specifically cryptography, backup validity, access rights structure, and asset inventory registries."
  },
  {
    id: "agent-nist",
    name: "NIST-CSF Threat Scout",
    framework: "NIST CSF v2.0",
    role: "Endpoint Detection & Incident Response Guard",
    status: "scanning",
    frequency: "continuous",
    targetScope: "OSSEC logs, Firewall rules, VPC Flow logs",
    lastRun: new Date().toISOString(),
    totalScans: 3890,
    driftsFound: 24,
    description: "Maps detection and response capabilities to PR.AC, DE.CM, and RS.RP control clusters across active cloud workloads."
  },
  {
    id: "agent-pci",
    name: "PCI-DSS Transaction Shield",
    framework: "PCI-DSS v4.0",
    role: "Cardholder Data Environment (CDE) Assessor",
    status: "idle",
    frequency: "hourly",
    targetScope: "TLS 1.3 configuration, SQL Injection prevention logs, Database access vectors",
    lastRun: new Date().toISOString(),
    totalScans: 512,
    driftsFound: 3,
    description: "Enforces Requirement 3 (protect stored cardholder data) and Requirement 10 (log and monitor all access to network resources)."
  },
  {
    id: "agent-soc2",
    name: "SOC2 Trust Criteria Engine",
    framework: "SOC2 Type II",
    role: "TSC Security & Confidentiality Auditor",
    status: "idle",
    frequency: "continuous",
    targetScope: "S3 Buckets, IAM MFA Enforcement, GitHub branch protection rules",
    lastRun: new Date().toISOString(),
    totalScans: 2110,
    driftsFound: 19,
    description: "Evaluates operations against Security, Availability, and Confidentiality Trust Services Criteria. Automatically triggers remediations."
  },
  {
    id: "agent-rmit",
    name: "RMiT Financial Risk Overseer",
    framework: "RMiT (BNM Malaysia)",
    role: "Risk Management in Technology Auditor",
    status: "idle",
    frequency: "weekly",
    targetScope: "Core banking virtual clusters, Data center physical logs, API gateways",
    lastRun: new Date().toISOString(),
    totalScans: 48,
    driftsFound: 2,
    description: "Aligns bank operations with BNM RMiT standards. Monitors cyber resilience, critical third-party controls, and board risk appetite limits."
  },
  {
    id: "agent-cobit",
    name: "COBIT Governance Architect",
    framework: "COBIT 2019",
    role: "Enterprise IT Alignment Monitor",
    status: "idle",
    frequency: "daily",
    targetScope: "Change management logs, DevOps pipeline telemetry, IT investments ledger",
    lastRun: new Date().toISOString(),
    totalScans: 120,
    driftsFound: 0,
    description: "Ensures alignment of IT services with business objectives, prioritizing APO12 (Managed Risk) and DSS05 (Managed Security Services)."
  },
  {
    id: "agent-sox",
    name: "SOX Ledger Guard",
    framework: "SOX Compliance",
    role: "Financial Data Integrity Watcher",
    status: "idle",
    frequency: "daily",
    targetScope: "ERP access histories, Database audit logs, segregation of duty metrics",
    lastRun: new Date().toISOString(),
    totalScans: 310,
    driftsFound: 5,
    description: "Audits compliance with Section 404 (internal controls over financial reporting), mapping to logical security frameworks."
  }
];

let logs = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    agentId: "agent-nist",
    agentName: "NIST-CSF Threat Scout",
    framework: "NIST CSF v2.0",
    severity: "info",
    message: "Initiated full VPC Flow Logs vulnerability scan on active node cluster-east-4.",
    controlCode: "NIST DE.CM-1",
    resolved: true
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    agentId: "agent-soc2",
    agentName: "SOC2 Trust Criteria Engine",
    framework: "SOC2 Type II",
    severity: "critical",
    message: "CRITICAL: Detected public read access on Amazon S3 bucket 'financial-audit-reports-2026'. Violation of Logical Access Controls.",
    controlCode: "SOC2 CC6.1",
    resolved: false
  },
  {
    id: "log-3",
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    agentId: "agent-iso",
    agentName: "ISO-27001 ISMS Sentinel",
    framework: "ISO27001:2022",
    severity: "warning",
    message: "WARNING: Found API Gateway endpoint using deprecated SSL cipher suite (TLS_RSA_WITH_AES_128_CBC_SHA).",
    controlCode: "ISO A.8.24",
    resolved: false
  },
  {
    id: "log-4",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    agentId: "agent-sox",
    agentName: "SOX Ledger Guard",
    framework: "SOX Compliance",
    severity: "critical",
    message: "CRITICAL: User 'admin-john' holds both Ledger-Editor and Auditor roles simultaneously. Violates Segregation of Duties.",
    controlCode: "SOX Sec 404",
    resolved: false
  },
  {
    id: "log-5",
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    agentId: "agent-rmit",
    agentName: "RMiT Financial Risk Overseer",
    framework: "RMiT (BNM Malaysia)",
    severity: "warning",
    message: "WARNING: Cross-border database replication node latency exceeded 200ms BNM compliance threshold.",
    controlCode: "RMiT Sec 12.1",
    resolved: false
  }
];

let remediations = [
  {
    id: "rem-1",
    controlCode: "SOC2 CC6.1",
    framework: "SOC2 Type II",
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
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  },
  {
    id: "rem-2",
    controlCode: "ISO A.8.24",
    framework: "ISO27001:2022",
    description: "Update Nginx configuration to disable weak cipher suites and enforce TLS 1.3 only.",
    scriptType: "bash",
    remediationScript: `# Disable old SSL protocols and weak ciphers
sudo sed -i 's/ssl_protocols.*/ssl_protocols TLSv1.2 TLSv1.3;/' /etc/nginx/nginx.conf
sudo sed -i 's/ssl_ciphers.*/ssl_ciphers ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;/' /etc/nginx/nginx.conf
sudo systemctl reload nginx
echo "Nginx TLS policy modernized successfully."`,
    status: "pending",
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString()
  },
  {
    id: "rem-3",
    controlCode: "SOX Sec 404",
    framework: "SOX Compliance",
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
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  }
];

// Lazy Gemini Initialization
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not defined in the environment. Using high-fidelity localized simulation fallback.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_STUB",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API Endpoints
app.get("/api/agents", (req, res) => {
  res.json(agents);
});

app.post("/api/agents", (req, res) => {
  const { name, framework, role, frequency, targetScope, description } = req.body;
  if (!name || !framework || !role) {
    return res.status(400).json({ error: "Missing required agent parameters: name, framework, role" });
  }

  const newAgent = {
    id: `agent-${Date.now()}`,
    name,
    framework,
    role,
    status: "idle" as const,
    frequency: frequency || "continuous",
    targetScope: targetScope || "All system parameters",
    lastRun: new Date().toISOString(),
    totalScans: 0,
    driftsFound: 0,
    description: description || "Custom configured security compliance monitoring agent."
  };

  agents.unshift(newAgent);
  
  // Add a scan log indicating new agent creation
  logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    agentId: newAgent.id,
    agentName: newAgent.name,
    framework: newAgent.framework,
    severity: "info",
    message: `Compliance monitoring agent '${newAgent.name}' has been created and initialized for ${newAgent.framework}.`,
    controlCode: "System",
    resolved: true
  });

  res.status(201).json(newAgent);
});

app.post("/api/agents/:id/scan", (req, res) => {
  const { id } = req.params;
  const agentIndex = agents.findIndex(a => a.id === id);
  if (agentIndex === -1) {
    return res.status(404).json({ error: "Agent not found" });
  }

  agents[agentIndex].status = "scanning";
  agents[agentIndex].lastRun = new Date().toISOString();
  agents[agentIndex].totalScans += 1;

  // Simulate scanning delays and results
  setTimeout(() => {
    const currentAgent = agents[agentIndex];
    if (currentAgent) {
      currentAgent.status = "idle";
      const randomDriftChance = Math.random() > 0.6;
      if (randomDriftChance) {
        currentAgent.driftsFound += 1;
        const scanLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          agentId: currentAgent.id,
          agentName: currentAgent.name,
          framework: currentAgent.framework,
          severity: "warning" as const,
          message: `Continuous scan detected compliance deviation: Unconfigured default port state on subnet mask 10.0.x.x.`,
          controlCode: `${currentAgent.framework.split(" ")[0]} Ctrl-D`,
          resolved: false
        };
        logs.unshift(scanLog);
      } else {
        logs.unshift({
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          agentId: currentAgent.id,
          agentName: currentAgent.name,
          framework: currentAgent.framework,
          severity: "info",
          message: `Continuous scanning completed. Core configurations matched target baseline score of 100%.`,
          controlCode: "Continuous",
          resolved: true
        });
      }
    }
  }, 1500);

  res.json({ message: "Scan triggered successfully", agent: agents[agentIndex] });
});

app.get("/api/logs", (req, res) => {
  res.json(logs);
});

app.post("/api/logs/clear", (req, res) => {
  logs = [];
  res.json({ status: "cleared" });
});

app.get("/api/remediations", (req, res) => {
  res.json(remediations);
});

app.post("/api/remediations/:id/execute", (req, res) => {
  const { id } = req.params;
  const remediationIndex = remediations.findIndex(r => r.id === id);
  if (remediationIndex === -1) {
    return res.status(404).json({ error: "Remediation plan not found" });
  }

  remediations[remediationIndex].status = "executed";
  
  // Find associated log and mark as resolved
  const targetCode = remediations[remediationIndex].controlCode;
  logs = logs.map(l => {
    if (l.controlCode === targetCode) {
      return { ...l, resolved: true };
    }
    return l;
  });

  // Log successful execution
  logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    agentId: "system-remediator",
    agentName: "Autonomous Remediator Agent",
    framework: remediations[remediationIndex].framework,
    severity: "info",
    message: `SUCCESS: Auto-remediation script executed for control ${targetCode}. System configurations updated to compliant status.`,
    controlCode: targetCode,
    resolved: true
  });

  res.json({ success: true, remediation: remediations[remediationIndex] });
});

// Gemini-Powered Security Framework Compliance Policy & Config Auditor
app.post("/api/compliance/analyze", async (req, res) => {
  const { policyContent, framework } = req.body;
  if (!policyContent || !framework) {
    return res.status(400).json({ error: "Missing policyContent or framework parameters." });
  }

  const isStubMode = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY";

  if (isStubMode) {
    // Generate realistic localized simulated security audit response
    console.log(`Running simulated compliance audit against framework: ${framework}`);
    const simulatedResult = generateSimulatedAudit(framework, policyContent);
    return res.json(simulatedResult);
  }

  try {
    const ai = getGeminiClient();
    const systemPrompt = `You are a Principal Lead Cyber Security Compliance Auditor & DevSecOps Engineer specializing in ISO27001:2022, NIST CSF v2.0, PCI-DSS v4.0, COBIT 2019, SOX Section 404, SOC2 Type II, and RMiT (BNM Risk Management in Technology) frameworks.
    
    You will analyze the configuration, code, architecture diagram text, or policy document provided by the user against the requested framework: "${framework}".
    
    You must output your findings ONLY in valid structured JSON format that complies exactly with this schema:
    {
      "grade": "A" | "B" | "C" | "D" | "F",
      "framework": "${framework}",
      "score": number (0 to 100 representing compliance coverage),
      "summary": "High-level professional executive summary highlighting main compliance posture.",
      "violations": [
        {
          "controlCode": "String mapping directly to the actual framework control, e.g. 'ISO A.8.24' or 'NIST PR.AC-1'",
          "severity": "high" | "medium" | "low",
          "issue": "Specific explanation of what is violating the framework and what line or quote caused this.",
          "remediation": "Technical advice on how to address and resolve this gap."
        }
      ],
      "scriptType": "bash" | "terraform" | "ansible" | "iam_policy" | "python",
      "script": "A fully functional, complete, copy-pasteable script or config to automatically remediate the identified gaps.",
      "recommendations": [
        "A list of 3-5 concrete strategic security recommendations to harden the target architecture or policy."
      ]
    }
    
    Focus on being highly technical, concrete, and realistic. Keep your response as valid, pure JSON without any markdown wraps besides raw JSON text.`;

    const userPrompt = `Please audit the following configuration/policy document and map the findings to the "${framework}" framework:\n\n${policyContent}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.2,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            grade: { type: Type.STRING },
            framework: { type: Type.STRING },
            score: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            violations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  controlCode: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  remediation: { type: Type.STRING }
                },
                required: ["controlCode", "severity", "issue", "remediation"]
              }
            },
            scriptType: { type: Type.STRING },
            script: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["grade", "framework", "score", "summary", "violations", "scriptType", "script", "recommendations"]
        }
      }
    });

    const textOutput = response.text || "{}";
    const resultJson = JSON.parse(textOutput.trim());
    res.json(resultJson);

  } catch (error: any) {
    console.error("Gemini Compliance API error: ", error);
    // Fall back to simulated audit with note in summary
    const fallback = generateSimulatedAudit(framework, policyContent);
    fallback.summary = `[Audit Error Fallback: ${error.message}] ` + fallback.summary;
    res.json(fallback);
  }
});

// High fidelity generator for local simulation
function generateSimulatedAudit(framework: string, content: string) {
  const contentLower = content.toLowerCase();
  let grade = "B";
  let score = 82;
  let violations = [];
  let script = "";
  let scriptType = "bash";
  let summary = "";
  let recommendations = [];

  if (framework.includes("ISO27001")) {
    const hasWeakLength = contentLower.includes("6 characters") || contentLower.includes("six");
    const hasNoCrypto = !contentLower.includes("crypto") && !contentLower.includes("encryption");
    
    summary = "The provided policy holds moderate compliance coverage mapped to ISO 27001:2022 Annex A controls. The primary operational risk relates to weak authentication rules and loose cipher configuration requirements.";
    
    if (hasWeakLength) {
      violations.push({
        controlCode: "ISO A.5.15",
        severity: "high",
        issue: "Password minimum length is set to 6 characters. ISO27001 requires robust access controls; standard best practices dictate at least 12 characters with multi-factor authentication (MFA).",
        remediation: "Amend configuration to set minimum password length to 12. Integrate a multi-factor provider."
      });
      grade = "C";
      score = 65;
    }

    if (hasNoCrypto) {
      violations.push({
        controlCode: "ISO A.8.24",
        severity: "medium",
        issue: "No explicit cryptographic standards are mandated for internal system transmittals or persistent data storage volumes.",
        remediation: "Enforce AES-256 for resting volumes and TLS 1.3 with PFS (Perfect Forward Secrecy) for transport."
      });
    }

    scriptType = "terraform";
    script = `resource "aws_iam_account_password_policy" "strict" {
  minimum_password_length        = 12
  require_lowercase_characters   = true
  require_numbers_characters     = true
  require_uppercase_characters   = true
  require_symbols_characters     = true
  allow_users_to_change_password = true
  max_password_age               = 90
  password_reuse_prevention      = 24
}`;
    recommendations = [
      "Implement a localized Zero Trust Network Access (ZTNA) matrix for remote workers.",
      "Engage automated agent tools to execute weekly keys rotation on cloud storage buckets.",
      "Formulate a continuous ISMS validation meeting schedule to keep track of control drifts."
    ];

  } else if (framework.includes("RMiT")) {
    summary = "RMiT (Risk Management in Technology) guidelines issued by BNM dictate stringent rules for financial service operators. The document has several high-risk gaps regarding emergency database backups and multi-factor transaction authentication.";
    violations.push({
      controlCode: "RMiT Sec 12.1",
      severity: "high",
      issue: "Core customer databases are backed up in unencrypted format and stored within an open network partition.",
      remediation: "Configure direct AES-GCM-256 block storage database encryption, restricting key access via centralized hardware modules (HSM)."
    });
    violations.push({
      controlCode: "RMiT Sec 10.4",
      severity: "high",
      issue: "Emergency backup and recovery console systems operate with multi-factor transaction verification bypassed.",
      remediation: "Incorporate rigid authorization flows requiring independent dual-operator confirmation before critical network changes."
    });

    grade = "D";
    score = 48;
    scriptType = "bash";
    script = `#!/bin/bash
# BNM RMiT Automated Database Backup Encryption Script
BACKUP_DIR="/var/backups/bank_core"
ENC_OUT_DIR="/var/secure_vault"
GPG_RECIPIENT="audit-team@centralbank.gov"

echo "Encrypting daily bank transaction ledger..."
tar -czf - "$BACKUP_DIR" | gpg --encrypt --recipient "$GPG_RECIPIENT" --output "$ENC_OUT_DIR/ledger_$(date +%F).tar.gz.gpg"

if [ $? -eq 0 ]; then
  echo "SUCCESS: RMiT Section 12.1 Backup Encryption completed."
  chmod 600 "$ENC_OUT_DIR"/ledger_*.gpg
else
  echo "FAIL: Cryptographic backup step failed. Triggering incident monitor alert."
  exit 1
fi`;

    recommendations = [
      "Deploy localized disaster recovery environments inside isolated clouds and execute live drills once per quarter.",
      "Conduct continuous SSL inspection on outbound traffic to track and log exfiltration attempts.",
      "Enforce hardware token MFA across all internal bank management shells."
    ];
  } else {
    // Default generic compliance assessment
    summary = `The policy displays standard operational protections with general coverage metrics mapped to ${framework}. Minor improvements are recommended to align fully with auditing checklists.`;
    violations.push({
      controlCode: "General Control 1",
      severity: "medium",
      issue: "Insufficient granular log auditing for admin role sessions and administrative overrides.",
      remediation: "Deploy continuous automated event logging agent tools mapping to cloud storage storage."
    });
    scriptType = "iam_policy";
    script = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EnforceMFAPermissions",
      "Effect": "Deny",
      "NotAction": "iam:*",
      "Resource": "*",
      "Condition": {
        "BoolIfExists": {
          "aws:MultiFactorAuthPresent": "false"
        }
      }
    }
  ]
}`;
    recommendations = [
      "Setup continuous cloud compliance alarms using automated agent workflows.",
      "Establish strict least-privilege policies across all employee and service directories.",
      "Generate monthly frameworks mapping charts for boardroom executive reviews."
    ];
  }

  return {
    grade,
    framework,
    score,
    summary,
    violations,
    scriptType,
    script,
    recommendations
  };
}

// Vite Server initialization for Development / Express Static Serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Compliance Agent Platform running on http://localhost:${PORT}`);
  });
}

startServer();
