import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SecurityFramework } from "../types";
import { PRESET_POLICIES_FOR_AUDIT } from "../data";
import { Sparkles, Terminal, FileText, CheckCircle2, AlertOctagon, Copy, Check, ArrowRight, ShieldAlert, Zap } from "lucide-react";

export const PolicyAuditor: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState(PRESET_POLICIES_FOR_AUDIT[0].id);
  const [customPolicyContent, setCustomPolicyContent] = useState(PRESET_POLICIES_FOR_AUDIT[0].content);
  const [selectedFramework, setSelectedFramework] = useState<SecurityFramework>(SecurityFramework.ISO27001);
  const [loading, setLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const loadingPhrases = [
    "Spinning up sandboxed analysis environment...",
    "Tokenizing policy guidelines & scanning directives...",
    "Querying Gemini continuous assessment model...",
    "Cross-referencing mapped framework control database...",
    "Drafting isolated remediation code blocks...",
    "Finalizing structural compliance report card..."
  ];

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = PRESET_POLICIES_FOR_AUDIT.find(p => p.id === presetId);
    if (preset) {
      setCustomPolicyContent(preset.content);
      setSelectedFramework(preset.framework);
    }
  };

  const handleRunAudit = async () => {
    setLoading(true);
    setAuditResult(null);
    setActiveStep(0);

    // Simulate progress steps for a highly polished interactive terminal feel
    const interval = setInterval(() => {
      setActiveStep(prev => {
        if (prev < loadingPhrases.length - 1) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 1200);

    try {
      const response = await fetch("/api/compliance/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyContent: customPolicyContent,
          framework: selectedFramework,
        }),
      });

      const data = await response.json();
      setAuditResult(data);
    } catch (error) {
      console.error(error);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A":
        return "text-emerald-700 border-emerald-200 bg-emerald-50 shadow-sm";
      case "B":
        return "text-indigo-700 border-indigo-200 bg-indigo-50 shadow-sm";
      case "C":
        return "text-amber-700 border-amber-200 bg-amber-50 shadow-sm";
      case "D":
        return "text-orange-700 border-orange-200 bg-orange-50 shadow-sm";
      default:
        return "text-rose-700 border-rose-200 bg-rose-50 shadow-sm";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      {/* Inputs Configuration */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Terminal className="w-5 h-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-800 tracking-tight">AI Compliance Sandbox</h3>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">
            Load Template
          </label>
          <select
            value={selectedPresetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            {PRESET_POLICIES_FOR_AUDIT.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.title}
              </option>
            ))}
            <option value="custom">-- Paste Custom Code / Policy --</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">
            Target Security Framework
          </label>
          <select
            value={selectedFramework}
            onChange={(e) => setSelectedFramework(e.target.value as SecurityFramework)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            {Object.values(SecurityFramework).map((fw) => (
              <option key={fw} value={fw}>
                {fw}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">
              Policy / System Configuration Text
            </label>
            <span className="text-[10px] font-mono text-slate-400">
              {customPolicyContent.length} chars
            </span>
          </div>
          <textarea
            value={customPolicyContent}
            onChange={(e) => {
              setCustomPolicyContent(e.target.value);
              setSelectedPresetId("custom");
            }}
            placeholder="Paste your AWS IAM policies, Terraform configurations, Password guidelines, or security plans here..."
            className="w-full h-72 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 font-mono focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
          />
        </div>

        <button
          onClick={handleRunAudit}
          disabled={loading || !customPolicyContent.trim()}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-white fill-current" />
          Execute AI Framework Audit
        </button>
      </div>

      {/* Results Workspace */}
      <div className="lg:col-span-7 min-h-[500px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center space-y-6 text-center h-[520px] shadow-sm"
            >
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin" />
                <Sparkles className="w-6 h-6 text-indigo-500 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-bold font-mono text-indigo-600 uppercase tracking-wider">
                  Continuous Audit Agent Run
                </h4>
                <p className="text-xs text-slate-500 max-w-sm h-8 font-medium">
                  {loadingPhrases[activeStep]}
                </p>
              </div>

              {/* Fake animated terminal scanner logs */}
              <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-lg p-3 text-[10px] font-mono text-slate-400 text-left h-24 overflow-hidden space-y-1 shadow-inner">
                <p className="text-slate-500"># gemini-auditor-agent --v27001 --sandbox</p>
                {activeStep >= 1 && <p className="text-slate-300">✔ Loaded compliance control matrix successfully</p>}
                {activeStep >= 2 && <p className="text-slate-300">✔ Initiated lexical policy parser and weights tokenizer</p>}
                {activeStep >= 3 && <p className="text-amber-400">⚠️ Detected structural non-conformance with target control list</p>}
                {activeStep >= 4 && <p className="text-emerald-400">✔ Generated auto-remediation scripts block</p>}
              </div>
            </motion.div>
          )}

          {!loading && !auditResult && (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center h-[520px] space-y-4 shadow-sm"
            >
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-full text-slate-400">
                <FileText className="w-8 h-8 text-indigo-500" />
              </div>
              <div className="space-y-2 max-w-md">
                <h4 className="text-sm font-bold text-slate-850">Compliance Scan Needed</h4>
                <p className="text-xs text-slate-500">
                  Select a template on the left or paste your cloud configuration. Our server-side AI Auditor Agent will map your parameters to the target framework requirements, grading your safety stance in real-time.
                </p>
              </div>
            </motion.div>
          )}

          {!loading && auditResult && (
            <motion.div
              key="result-pane"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Score Header Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-center gap-6 shadow-sm">
                <div className="space-y-2 text-center sm:text-left flex-1">
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 border border-slate-200 text-slate-600 font-semibold uppercase tracking-wide">
                    Audit Complete • {auditResult.framework}
                  </span>
                  <h4 className="text-lg font-bold text-slate-800 tracking-tight">Executive Compliance Assessment</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{auditResult.summary}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Score</span>
                    <span className="text-2xl font-mono font-black text-slate-850">{auditResult.score}%</span>
                  </div>
                  <div className={`w-14 h-14 rounded-xl border flex items-center justify-center font-mono text-2xl font-black ${getGradeColor(auditResult.grade)}`}>
                    {auditResult.grade}
                  </div>
                </div>
              </div>

              {/* Gaps / Violations */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4.5 h-4.5 text-rose-500" />
                    <h4 className="text-sm font-bold text-slate-800">Detected Framework Gaps ({auditResult.violations.length})</h4>
                  </div>
                </div>

                {auditResult.violations.length === 0 ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center gap-3 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <p className="text-xs">Perfect alignment detected. No structural framework violations identified in this configuration.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {auditResult.violations.map((v: any, index: number) => (
                      <div key={index} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2 hover:bg-slate-100/30 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                            {v.controlCode}
                          </span>
                          <span className={`px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded ${
                            v.severity === "high" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                            v.severity === "medium" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                            "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}>
                            {v.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed"><strong className="text-slate-500">Issue:</strong> {v.issue}</p>
                        <p className="text-xs text-emerald-700 leading-relaxed"><strong className="text-emerald-800 font-bold">Remediation:</strong> {v.remediation}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Code Script Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-sm">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4.5 h-4.5 text-indigo-600" />
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Agent-Drafted Remediation Code ({auditResult.scriptType})
                    </h4>
                  </div>
                  <button
                    onClick={() => copyToClipboard(auditResult.script)}
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm font-semibold"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-300 font-mono overflow-x-auto leading-relaxed max-h-[220px]">
                  {auditResult.script}
                </pre>
              </div>

              {/* Recommendations */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-sm text-left">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Strategic Recommendations</h4>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  {auditResult.recommendations.map((rec: string, index: number) => (
                    <li key={index} className="flex gap-2 items-start">
                      <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
