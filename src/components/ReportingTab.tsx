import React, { useState } from "react";
import { SecurityFramework, AIAgent, ComplianceControl } from "../types";
import { Download, FileCheck, Copy, Check, Eye, Code, Award, Calendar } from "lucide-react";
import { motion } from "motion/react";

interface ReportingTabProps {
  agents: AIAgent[];
  controls: ComplianceControl[];
}

export const ReportingTab: React.FC<ReportingTabProps> = ({ agents, controls }) => {
  const [selectedFw, setSelectedFw] = useState<SecurityFramework>(SecurityFramework.ISO27001);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"formatted" | "markdown">("formatted");

  // Filter metrics
  const fwControls = controls.filter(c => c.framework === selectedFw);
  const compliantCount = fwControls.filter(c => c.status === "Compliant").length;
  const warningCount = fwControls.filter(c => c.status === "Warning").length;
  const nonCompliantCount = fwControls.filter(c => c.status === "Non-Compliant").length;
  const coveragePercent = fwControls.length > 0 
    ? Math.round((compliantCount / fwControls.length) * 100) 
    : 100;

  const targetAgent = agents.find(a => a.framework === selectedFw);

  // Generate markdown text
  const reportMarkdown = `# SECURITY COMPLIANCE REPORT CARD
**Generated On:** ${new Date().toLocaleDateString()}
**Target Security Framework:** ${selectedFw}
**Autonomous Compliance Monitoring Agent:** ${targetAgent?.name || "System Automated Auditor"}

---

## 1. Compliance Scorecard Metrics
- **Overall Coverage Score:** ${coveragePercent}%
- **Total Mapped Controls:** ${fwControls.length}
- **Compliant Baseline Elements:** ${compliantCount}
- **Identified Control Drifts/Warnings:** ${warningCount}
- **Critical Non-Conforming Vectors:** ${nonCompliantCount}

---

## 2. Active Compliance Status Map
${fwControls.map(c => `- **[${c.status}]** ${c.code}: ${c.name}
  *Deficiency Context:* ${c.description}
  *Remediation Plan:* ${c.remediationAction}`).join("\n\n")}

---

## 3. Executive Summary & Audit Log
The autonomous audit agent **"${targetAgent?.name || "Sentinel"}"** is currently active with an execution cycle configuration set to **${targetAgent?.frequency || "continuous"}**. In the recent continuous monitoring cycle, a total of **${targetAgent?.totalScans || 0}** baseline assessments were executed, resulting in **${targetAgent?.driftsFound || 0}** framework deviation alerts.

All critical alerts have been cataloged with auto-mitigation codes mapped to the centralized DevSecOps remediation console.

**Authorized Signature:**
*Autonomous Compliance Remediator Agent*
`;

  const copyReport = () => {
    navigator.clipboard.writeText(reportMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      {/* Config parameters */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Award className="w-5 h-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-850 tracking-tight">Report Configuration</h3>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase block">
            Target Framework
          </label>
          <select
            value={selectedFw}
            onChange={(e) => setSelectedFw(e.target.value as SecurityFramework)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            {Object.values(SecurityFramework).map((fw) => (
              <option key={fw} value={fw}>
                {fw}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-2 space-y-3">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Framework Statistics</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-white border border-slate-200 rounded">
                <span className="text-slate-400 text-[10px] font-bold block">Coverage</span>
                <span className="font-mono font-bold text-emerald-600 text-sm">{coveragePercent}%</span>
              </div>
              <div className="p-2 bg-white border border-slate-200 rounded">
                <span className="text-slate-400 text-[10px] font-bold block">Controls</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{fwControls.length}</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={copyReport}
          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              Copied Scorecard
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy Markdown Report
            </>
          )}
        </button>
      </div>

      {/* Preview Sheet */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        {/* Header tabs */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4.5 h-4.5 text-indigo-600" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Report Card Preview</span>
          </div>

          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-semibold">
            <button
              onClick={() => setViewMode("formatted")}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-all ${
                viewMode === "formatted" ? "bg-white text-indigo-600 shadow-sm border border-indigo-50 font-bold" : "text-slate-500 hover:text-slate-800 font-semibold"
              }`}
            >
              <Eye className="w-3 h-3" />
              Document Formatted
            </button>
            <button
              onClick={() => setViewMode("markdown")}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-all ${
                viewMode === "markdown" ? "bg-white text-indigo-600 shadow-sm border border-indigo-50 font-bold" : "text-slate-500 hover:text-slate-800 font-semibold"
              }`}
            >
              <Code className="w-3 h-3" />
              Raw Markdown
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 h-[420px] overflow-y-auto leading-relaxed text-xs">
          {viewMode === "markdown" ? (
            <pre className="text-slate-700 bg-slate-50 p-4 border border-slate-100 rounded-lg font-mono whitespace-pre-wrap select-text selection:bg-indigo-500/20 text-left">
              {reportMarkdown}
            </pre>
          ) : (
            <div className="space-y-6 text-slate-700 text-left selection:bg-indigo-500/20">
              {/* Title Header */}
              <div className="border-b border-slate-200 pb-4 space-y-1">
                <h2 className="text-xl font-bold text-slate-800 tracking-tight">SECURITY COMPLIANCE AUDIT REPORT CARD</h2>
                <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold uppercase">
                  <span>Date: {new Date().toLocaleDateString()}</span>
                  <span>Framework: {selectedFw}</span>
                </div>
              </div>

              {/* Stat panel */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">Coverage Rating</span>
                  <span className="text-lg font-mono font-bold text-emerald-600">{coveragePercent}%</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">Compliant</span>
                  <span className="text-lg font-mono font-bold text-slate-800">{compliantCount}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">Warnings</span>
                  <span className="text-lg font-mono font-bold text-amber-600">{warningCount}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">Violations</span>
                  <span className="text-lg font-mono font-bold text-rose-600">{nonCompliantCount}</span>
                </div>
              </div>

              {/* Mapped sections */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider">Control Conformance Mapping</h3>
                <div className="space-y-2">
                  {fwControls.map((c) => (
                    <div key={c.id} className="p-3 bg-white border border-slate-200 rounded-lg space-y-1 shadow-sm">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-mono font-bold text-indigo-600">{c.code} • {c.name}</span>
                        <span className={`px-1.5 rounded uppercase font-bold ${
                          c.status === "Compliant" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                          c.status === "Warning" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                          "bg-rose-50 text-rose-700 border border-rose-100"
                        }`}>{c.status}</span>
                      </div>
                      <p className="text-slate-500 text-[11px] font-semibold">{c.description}</p>
                      <div className="pt-1.5 border-t border-slate-100 text-slate-600 flex items-start gap-1">
                        <span className="text-indigo-600 font-bold shrink-0">Remediation:</span>
                        <span className="italic text-slate-600 font-medium">{c.remediationAction}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agent context */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wider">Audit Operations Telemetry</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                  The active audit agent <strong className="text-slate-700">"{targetAgent?.name || "ISMS Sentinel"}"</strong> with operational focusing on <strong className="text-slate-700">{targetAgent?.targetScope || "all elements"}</strong> is currently running on a cycle mapped to <strong className="text-indigo-600 uppercase">{targetAgent?.frequency || "continuous"}</strong>. It holds a historical scanner ledger of <strong className="text-slate-700">{targetAgent?.totalScans || 0}</strong> sweeps.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
