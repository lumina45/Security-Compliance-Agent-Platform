import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { SecurityFramework, AIAgent, ComplianceControl, ScanLog, RemediationPlan } from "./types";
import { PRESET_CONTROLS } from "./data";
import { MetricCard } from "./components/MetricCard";
import { AgentCard } from "./components/AgentCard";
import { ControlRow } from "./components/ControlRow";
import { PolicyAuditor } from "./components/PolicyAuditor";
import { RemediationConsole } from "./components/RemediationConsole";
import { ReportingTab } from "./components/ReportingTab";

// Recharts imports
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

import {
  ShieldAlert,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  Play,
  FileCheck,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Activity,
  PlusCircle,
  Wrench,
  RotateCw,
  Clock,
  ExternalLink,
  ShieldCheck,
  Trash2,
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "agents" | "controls" | "auditor" | "remediation" | "reporting"
  >("dashboard");

  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [logs, setLogs] = useState<ScanLog[]>([]);
  const [remediations, setRemediations] = useState<RemediationPlan[]>([]);
  const [controls, setControls] = useState<ComplianceControl[]>(PRESET_CONTROLS);
  const [selectedFramework, setSelectedFramework] = useState<SecurityFramework>(
    SecurityFramework.ISO27001
  );

  // New Agent creation modal/panel state
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentFramework, setNewAgentFramework] = useState<SecurityFramework>(
    SecurityFramework.ISO27001
  );
  const [newAgentRole, setNewAgentRole] = useState("");
  const [newAgentScope, setNewAgentScope] = useState("");
  const [newAgentFreq, setNewAgentFreq] = useState<"hourly" | "daily" | "weekly" | "continuous">(
    "continuous"
  );
  const [newAgentDesc, setNewAgentDesc] = useState("");

  const [loading, setLoading] = useState(true);

  // Fetch initial in-memory states
  const fetchData = async () => {
    try {
      const [agentsRes, logsRes, remRes] = await Promise.all([
        fetch("/api/agents"),
        fetch("/api/logs"),
        fetch("/api/remediations"),
      ]);
      const agentsData = await agentsRes.json();
      const logsData = await logsRes.json();
      const remData = await remRes.json();

      setAgents(agentsData);
      setLogs(logsData);
      setRemediations(remData);
    } catch (error) {
      console.error("Error loading server-side compliance state:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Set up rapid simulation interval representing our "continuous detection and monitoring workflow"
    const interval = setInterval(async () => {
      try {
        const logsRes = await fetch("/api/logs");
        const logsData = await logsRes.json();
        setLogs(logsData);

        const agentsRes = await fetch("/api/agents");
        const agentsData = await agentsRes.json();
        setAgents(agentsData);

        const remRes = await fetch("/api/remediations");
        const remData = await remRes.json();
        setRemediations(remData);
      } catch (e) {
        // Silent error to prevent polling UI flashes
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Update control statuses locally depending on the current remediations and logs
  useEffect(() => {
    const updatedControls = PRESET_CONTROLS.map((ctrl) => {
      // If there is an outstanding pending remediation for this control, mark it as Non-Compliant
      const matchingRemediation = remediations.find(
        (rem) => rem.controlCode === ctrl.code && rem.status === "pending"
      );
      if (matchingRemediation) {
        return { ...ctrl, status: "Non-Compliant" as const };
      }

      // If there's an executed remediation, or no matching drift, mark as Compliant or its original state
      const matchingExecuted = remediations.find(
        (rem) => rem.controlCode === ctrl.code && rem.status === "executed"
      );
      if (matchingExecuted) {
        return { ...ctrl, status: "Compliant" as const };
      }

      return ctrl;
    });

    setControls(updatedControls);
  }, [remediations]);

  // Trigger continuous agent sweep scan
  const handleAgentScan = async (id: string) => {
    try {
      // Mark agent as scanning locally first for immediate user feedback
      setAgents((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "scanning" as const } : a))
      );

      const res = await fetch(`/api/agents/${id}/scan`, { method: "POST" });
      const data = await res.json();
      
      // Reload logs and agents after short timeout representing scan duration
      setTimeout(() => {
        fetchData();
      }, 1600);
    } catch (error) {
      console.error(error);
    }
  };

  // Trigger Auto-Remediation Execution
  const handleExecuteRemediation = async (id: string) => {
    try {
      const res = await fetch(`/api/remediations/${id}/execute`, { method: "POST" });
      const data = await res.json();
      await fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  // Clear live scan logs
  const handleClearLogs = async () => {
    try {
      await fetch("/api/logs/clear", { method: "POST" });
      setLogs([]);
    } catch (error) {
      console.error(error);
    }
  };

  // Create new compliance agent
  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName || !newAgentRole) return;

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newAgentName,
          framework: newAgentFramework,
          role: newAgentRole,
          frequency: newAgentFreq,
          targetScope: newAgentScope,
          description: newAgentDesc,
        }),
      });

      const data = await res.json();
      setAgents((prev) => [data, ...prev]);

      // Reset Form State
      setNewAgentName("");
      setNewAgentRole("");
      setNewAgentScope("");
      setNewAgentDesc("");
      setShowAddAgent(false);

      // Re-fetch data
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  // Global aggregate metrics
  const totalControls = controls.length;
  const compliantControls = controls.filter((c) => c.status === "Compliant").length;
  const warningControls = controls.filter((c) => c.status === "Warning").length;
  const nonCompliantControls = controls.filter((c) => c.status === "Non-Compliant").length;
  const averageCompliance = totalControls > 0 ? Math.round((compliantControls / totalControls) * 100) : 100;

  // Chart 1: Framework mappings score radar comparison
  const frameworkScores = Object.values(SecurityFramework).map((fw) => {
    const fwCtrls = controls.filter((c) => c.framework === fw);
    const compliant = fwCtrls.filter((c) => c.status === "Compliant").length;
    const score = fwCtrls.length > 0 ? Math.round((compliant / fwCtrls.length) * 100) : 100;
    return {
      framework: fw.split(" ")[0],
      score: score,
    };
  });

  // Chart 2: Security compliance score trend lines
  const trendData = [
    { name: "06-30", Score: 78, Alerts: 8 },
    { name: "07-01", Score: 79, Alerts: 6 },
    { name: "07-02", Score: 81, Alerts: 5 },
    { name: "07-03", Score: 80, Alerts: 6 },
    { name: "07-04", Score: 84, Alerts: 4 },
    { name: "07-05", Score: 83, Alerts: 5 },
    { name: "07-06", Score: averageCompliance, Alerts: warningControls + nonCompliantControls },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500/10 selection:text-indigo-950 flex flex-col">
      {/* App Topbar / Header banner */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl shadow-xs">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-2">
              Aegis Security
              <span className="text-xs font-mono font-bold bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full uppercase">
                Compliance Agent Platform
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-semibold">
              ISO27001, NIST, PCI-DSS, COBIT, SOX, SOC2 & RMiT Continuous AI Scanners
            </p>
          </div>
        </div>

        {/* Global Stats indicators */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-600 font-bold">SYSTEM: ACTIVE</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            <span className="text-slate-600 font-bold">SCAN CLOCK: 5s</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-64 bg-slate-50 lg:border-r border-b lg:border-b-0 border-slate-200 p-4 space-y-6 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible">
          <div className="space-y-1 w-full flex lg:block gap-2 min-w-max lg:min-w-0">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === "dashboard"
                  ? "bg-indigo-50 border-indigo-100 text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-850 hover:bg-slate-100/60 border-transparent font-semibold"
              }`}
            >
              <Activity className="w-4 h-4" />
              Compliance Control Center
            </button>

            <button
              onClick={() => setActiveTab("agents")}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === "agents"
                  ? "bg-indigo-50 border-indigo-100 text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-850 hover:bg-slate-100/60 border-transparent font-semibold"
              }`}
            >
              <Cpu className="w-4 h-4" />
              Autonomous AI Agents ({agents.length})
            </button>

            <button
              onClick={() => setActiveTab("controls")}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === "controls"
                  ? "bg-indigo-50 border-indigo-100 text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-850 hover:bg-slate-100/60 border-transparent font-semibold"
              }`}
            >
              <Layers className="w-4 h-4" />
              Control Framework Matrix
            </button>

            <button
              onClick={() => setActiveTab("auditor")}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === "auditor"
                  ? "bg-indigo-50 border-indigo-100 text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-850 hover:bg-slate-100/60 border-transparent font-semibold"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              AI Policy Auditor
            </button>

            <button
              onClick={() => setActiveTab("remediation")}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer relative border ${
                activeTab === "remediation"
                  ? "bg-indigo-50 border-indigo-100 text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-850 hover:bg-slate-100/60 border-transparent font-semibold"
              }`}
            >
              <Wrench className="w-4 h-4" />
              Remediation Console
              {remediations.filter((r) => r.status === "pending").length > 0 && (
                <span className="absolute right-3 top-3.5 w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>

            <button
              onClick={() => setActiveTab("reporting")}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === "reporting"
                  ? "bg-indigo-50 border-indigo-100 text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-850 hover:bg-slate-100/60 border-transparent font-semibold"
              }`}
            >
              <FileCheck className="w-4 h-4" />
              Reporting & Audit Studio
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 space-y-8 bg-slate-50 overflow-y-auto">
          {loading ? (
            <div className="h-[400px] flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-mono text-slate-500 font-bold uppercase tracking-widest">
                  Loading Compliance Engine State...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* TAB 1: CENTRAL CONTROL CENTER DASHBOARD */}
              {activeTab === "dashboard" && (
                <div className="space-y-8">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                      title="Overall Compliance Score"
                      value={`${averageCompliance}%`}
                      iconName="Shield"
                      change="+2.4%"
                      trend="up"
                      color="emerald"
                    />
                    <MetricCard
                      title="Total Controls Tracked"
                      value={totalControls}
                      iconName="Layers"
                      change="Static"
                      trend="neutral"
                      color="indigo"
                    />
                    <MetricCard
                      title="Pending Remediations"
                      value={remediations.filter((r) => r.status === "pending").length}
                      iconName="AlertCircle"
                      change="-3 runs"
                      trend="up"
                      color="amber"
                    />
                    <MetricCard
                      title="Active Security Agents"
                      value={agents.length}
                      iconName="Cpu"
                      change="Continuous"
                      trend="neutral"
                      color="sky"
                    />
                  </div>

                  {/* Analytic Charts Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Compliance score line drift */}
                    <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm text-left">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                          Compliance Baseline Score Trend
                        </h3>
                        <p className="text-[11px] text-slate-400 font-semibold">
                          Historical mapping score and detected control warnings over previous scans
                        </p>
                      </div>

                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                            <defs>
                              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <XAxis
                              dataKey="name"
                              tick={{ fill: "#64748b", fontSize: 10, fontFamily: "monospace" }}
                              axisLine={{ stroke: "#e2e8f0" }}
                            />
                            <YAxis
                              tick={{ fill: "#64748b", fontSize: 10, fontFamily: "monospace" }}
                              axisLine={{ stroke: "#e2e8f0" }}
                              domain={[50, 100]}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#ffffff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                                color: "#1e293b"
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="Score"
                              stroke="#10b981"
                              strokeWidth={2}
                              fillOpacity={1}
                              fill="url(#scoreGrad)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Radar Chart: Framework score distribution */}
                    <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 flex flex-col justify-between shadow-sm text-left">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                          Framework Controls Coverage
                        </h3>
                        <p className="text-[11px] text-slate-400 font-semibold">
                          Comparison score map of security frameworks
                        </p>
                      </div>

                      <div className="h-48 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={frameworkScores}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis
                              dataKey="framework"
                              tick={{ fill: "#64748b", fontSize: 9, fontWeight: "bold" }}
                            />
                            <Radar
                              name="Framework Score"
                              dataKey="score"
                              stroke="#4f46e5"
                              fill="#4f46e5"
                              fillOpacity={0.15}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500 font-bold">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>ISO: {frameworkScores[0]?.score}%</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          <span>NIST: {frameworkScores[1]?.score}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Split Screen Logging & Remediation Table */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Live Continuous Scan Logs Feed */}
                    <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <Terminal className="w-5 h-5 text-indigo-600 animate-pulse" />
                          <div className="text-left">
                            <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                              Agent Scanners Audit Logs
                            </h3>
                            <p className="text-[10px] text-slate-400 font-semibold uppercase">
                              Continuous detection feed
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={handleClearLogs}
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Clear Logs
                        </button>
                      </div>

                      <div className="space-y-3.5 h-72 overflow-y-auto pr-1">
                        {logs.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2 py-10">
                            <Activity className="w-8 h-8 animate-pulse text-slate-300" />
                            <p className="text-xs font-mono">STANDBY: Scanning queues empty.</p>
                          </div>
                        ) : (
                          logs.map((log) => (
                            <div
                              key={log.id}
                              className="p-3 bg-slate-50/60 border border-slate-100 rounded-lg flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs text-left"
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold tracking-wider ${
                                      log.severity === "critical"
                                        ? "bg-rose-50 text-rose-700 border border-rose-100"
                                        : log.severity === "warning"
                                        ? "bg-amber-50 text-amber-700 border border-amber-100"
                                        : "bg-slate-100 text-slate-600 border border-slate-200"
                                    }`}
                                  >
                                    {log.severity}
                                  </span>
                                  <span className="font-mono text-[10px] text-slate-400">
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                  </span>
                                </div>
                                <p className="text-slate-700 font-mono text-[11px] leading-relaxed">
                                  {log.message}
                                </p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
                                  <span className="text-indigo-600 font-bold">{log.controlCode}</span>
                                  <span>•</span>
                                  <span>{log.agentName}</span>
                                </div>
                              </div>

                              <div className="shrink-0 self-start">
                                <span
                                  className={`px-1.5 py-0.5 text-[9px] font-mono font-bold rounded-full ${
                                    log.resolved
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                      : "bg-rose-50 text-rose-700 border border-rose-100"
                                  }`}
                                >
                                  {log.resolved ? "RESOLVED" : "UNRESOLVED"}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Quick Remediations List */}
                    <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4 flex flex-col justify-between shadow-sm">
                      <div className="space-y-4">
                        <div className="pb-2 border-b border-slate-100 text-left">
                          <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                            Autonomous Auto-Fix Queue
                          </h3>
                          <p className="text-[11px] text-slate-400 font-semibold">
                            Immediate remediation triggers for detected security drifts
                          </p>
                        </div>

                        <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
                          {remediations.filter((r) => r.status === "pending").length === 0 ? (
                            <div className="py-8 text-center space-y-2 text-slate-400">
                              <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                              <p className="text-xs font-bold text-slate-700">Baseline Fully Protected</p>
                              <p className="text-[10px] text-slate-400 font-semibold">No pending drift corrections required.</p>
                            </div>
                          ) : (
                            remediations
                              .filter((r) => r.status === "pending")
                              .map((plan) => (
                                <div
                                  key={plan.id}
                                  className="p-3 bg-slate-50 border border-slate-150 rounded-lg flex justify-between items-center gap-4 text-xs text-left"
                                >
                                  <div className="space-y-1 pr-2">
                                    <span className="text-[10px] font-mono font-bold text-indigo-600 block uppercase">
                                      {plan.controlCode}
                                    </span>
                                    <p className="text-slate-700 truncate max-w-[180px]" title={plan.description}>
                                      {plan.description}
                                    </p>
                                  </div>

                                  <button
                                    onClick={() => {
                                      setActiveTab("remediation");
                                    }}
                                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 shadow-xs"
                                  >
                                    Review & Fix
                                  </button>
                                </div>
                              ))
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-semibold">Autonomous remediation:</span>
                        <span className="text-emerald-600 font-mono font-bold">MAPPED</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ACTIVE AI AGENTS WORKSPACE */}
              {activeTab === "agents" && (
                <div className="space-y-6">
                  {/* Top Bar with agent creation button */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200 text-left">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 tracking-tight">Autonomous Compliance Scanning Agents</h2>
                      <p className="text-xs text-slate-400 font-semibold">
                        Create, deploy, and execute targeted AI auditing agents focused on compliance framework criteria.
                      </p>
                    </div>

                    <button
                      onClick={() => setShowAddAgent(!showAddAgent)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                    >
                      <PlusCircle className="w-4.5 h-4.5" />
                      Deploy New Agent
                    </button>
                  </div>

                  {/* Add Agent Panel Form */}
                  {showAddAgent && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      onSubmit={handleAddAgent}
                      className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-end shadow-sm text-left"
                    >
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase">Agent Name</label>
                        <input
                          type="text"
                          required
                          value={newAgentName}
                          onChange={(e) => setNewAgentName(e.target.value)}
                          placeholder="e.g., SOC2 Privacy Guard"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase">Target Framework</label>
                        <select
                          value={newAgentFramework}
                          onChange={(e) => setNewAgentFramework(e.target.value as SecurityFramework)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
                        >
                          {Object.values(SecurityFramework).map((fw) => (
                            <option key={fw} value={fw}>
                              {fw}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase">Audit Role Focus</label>
                        <input
                          type="text"
                          required
                          value={newAgentRole}
                          onChange={(e) => setNewAgentRole(e.target.value)}
                          placeholder="e.g., Continuous Endpoint Logging Assessor"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase">Scanning Scope</label>
                        <input
                          type="text"
                          required
                          value={newAgentScope}
                          onChange={(e) => setNewAgentScope(e.target.value)}
                          placeholder="e.g., K8s network rules, IAM policies"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Description</label>
                        <textarea
                          value={newAgentDesc}
                          onChange={(e) => setNewAgentDesc(e.target.value)}
                          placeholder="Provide a detailed description of what this agent will evaluate and map..."
                          className="w-full h-16 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 resize-none font-medium"
                        />
                      </div>

                      <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddAgent(false)}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Deploy Agent
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {/* Agents Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {agents.map((agent) => (
                      <AgentCard key={agent.id} agent={agent} onScan={handleAgentScan} />
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: FRAMEWORK CONTROLS MATRIX */}
              {activeTab === "controls" && (
                <div className="space-y-6 text-left">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">Compliance Control Matrix</h2>
                    <p className="text-xs text-slate-400 font-semibold">
                      Cross-framework central dictionary mapping logical protection rules to our continuous detection system.
                    </p>
                  </div>

                  {/* Selector tabs */}
                  <div className="flex border-b border-slate-200 overflow-x-auto pb-px scrollbar-none gap-2">
                    {Object.values(SecurityFramework).map((fw) => (
                      <button
                        key={fw}
                        onClick={() => setSelectedFramework(fw)}
                        className={`px-4 py-2 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
                          selectedFramework === fw
                            ? "border-indigo-500 text-indigo-600 bg-indigo-50/20"
                            : "border-transparent text-slate-400 hover:text-slate-800"
                        }`}
                      >
                        {fw}
                      </button>
                    ))}
                  </div>

                  {/* Controls list */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <span>Control Code & Name</span>
                      <span>Monitoring Status</span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {controls
                        .filter((c) => c.framework === selectedFramework)
                        .map((ctrl) => (
                          <ControlRow key={ctrl.id} control={ctrl} />
                        ))}

                      {controls.filter((c) => c.framework === selectedFramework).length === 0 && (
                        <div className="p-8 text-center text-slate-400 text-xs font-mono font-bold">
                          No controls mapped for this framework preset.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: AI POLICY AUDITOR */}
              {activeTab === "auditor" && <PolicyAuditor />}

              {/* TAB 5: REMEDIATION CONSOLE */}
              {activeTab === "remediation" && (
                <RemediationConsole
                  remediations={remediations}
                  onExecute={handleExecuteRemediation}
                />
              )}

              {/* TAB 6: REPORTING STUDIO */}
              {activeTab === "reporting" && <ReportingTab agents={agents} controls={controls} />}
            </>
          )}
        </main>
      </div>

      {/* Outer Footer copyright */}
      <footer className="bg-white border-t border-slate-200 px-6 py-4 text-center text-[10px] font-mono text-slate-400 font-bold">
        AEGIS CONTINUOUS SECURITY WORKSPACE • PRODUCTION VERSION • LICENSED TO MSOBBMAYHEMIK@GMAIL.COM
      </footer>
    </div>
  );
}
