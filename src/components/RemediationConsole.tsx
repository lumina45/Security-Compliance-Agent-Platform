import React, { useState } from "react";
import { RemediationPlan } from "../types";
import { ShieldCheck, Play, Terminal, Cpu, FileCode, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface RemediationConsoleProps {
  remediations: RemediationPlan[];
  onExecute: (id: string) => Promise<void>;
}

export const RemediationConsole: React.FC<RemediationConsoleProps> = ({
  remediations,
  onExecute,
}) => {
  const [activePlanId, setActivePlanId] = useState<string | null>(remediations[0]?.id || null);
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  const selectedPlan = remediations.find((r) => r.id === activePlanId);

  const runExecutionSimulation = async (plan: RemediationPlan) => {
    setExecutingId(plan.id);
    setConsoleLogs([
      `[info] initializing compliance auto-remediation executor...`,
      `[info] loading target context security environment parameters...`,
      `[info] targeting drift vector control: ${plan.controlCode} (${plan.framework})`,
    ]);

    const logsList = {
      terraform: [
        `[terraform] locking active state file directory...`,
        `[terraform] validating terraform execution plan...`,
        `[terraform] plan: 1 to add, 0 to change, 0 to destroy.`,
        `[terraform] applying change to secure bucket block parameters...`,
        `[terraform] resource block aws_s3_bucket_public_access_block.block apply complete.`,
        `[success] cloud drift remediated. State file unlocked.`
      ],
      bash: [
        `[shell] checking process permission flags...`,
        `[shell] backup daemon stopped. rewriting network cipher keys...`,
        `[shell] sed matching parameters replaced in /etc/nginx/nginx.conf`,
        `[shell] systemctl reload nginx completed gracefully.`,
        `[success] local SSL compliance verified. Service state optimal.`
      ],
      ansible: [
        `[ansible] parsing inventory group list: [FinancialServices]`,
        `[ansible] executing task: Revoke transaction editor role from john.auditor`,
        `[ansible] task output: changed=true role='Transactions_Writer' status='absent'`,
        `[success] segregation of duties (SoD) enforcement script finished.`
      ]
    }[plan.scriptType === "terraform" ? "terraform" : plan.scriptType === "ansible" ? "ansible" : "bash"];

    // Stagger simulated logs
    for (let i = 0; i < (logsList || []).length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      setConsoleLogs((prev) => [...prev, logsList![i]]);
    }

    await onExecute(plan.id);
    setExecutingId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      {/* Drifts Side list */}
      <div className="lg:col-span-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
          Detected Compliance Drifts ({remediations.length})
        </h3>

        {remediations.length === 0 ? (
          <div className="p-6 bg-white border border-slate-200 rounded-xl text-center space-y-2 shadow-sm">
            <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-800">All Systems Compliant</h4>
            <p className="text-xs text-slate-500 font-medium">
              No active control drift is flagged by the continuous compliance monitoring agents.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
            {remediations.map((plan) => (
              <div
                key={plan.id}
                onClick={() => setActivePlanId(plan.id)}
                className={`p-4 rounded-xl border text-left cursor-pointer transition-all space-y-2 ${
                  activePlanId === plan.id
                    ? "bg-white border-indigo-500 shadow-sm shadow-indigo-50"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                    {plan.controlCode}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 text-[9px] font-mono rounded border uppercase font-bold ${
                      plan.status === "executed"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                        : "bg-amber-50 text-amber-700 border-amber-100 animate-pulse"
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>

                <p className="text-xs text-slate-700 font-semibold truncate">
                  {plan.description}
                </p>

                <div className="flex justify-between text-[10px] text-slate-400">
                  <span className="font-mono font-semibold">{plan.framework}</span>
                  <span className="uppercase font-semibold">{plan.scriptType}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor & Console Terminal */}
      <div className="lg:col-span-7">
        <AnimatePresence mode="wait">
          {selectedPlan ? (
            <motion.div
              key={selectedPlan.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div className="space-y-0.5">
                  <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-slate-100 text-slate-600 font-semibold uppercase">
                    {selectedPlan.framework}
                  </span>
                  <h4 className="text-sm font-bold text-slate-800 tracking-tight">
                    Remediation Plan: {selectedPlan.controlCode}
                  </h4>
                </div>

                <button
                  disabled={selectedPlan.status === "executed" || executingId !== null}
                  onClick={() => runExecutionSimulation(selectedPlan)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  {executingId === selectedPlan.id ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Remediating...
                    </>
                  ) : selectedPlan.status === "executed" ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      Remediated
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Apply Autonomous Fix
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  <strong className="text-slate-400 font-bold">Remediation Action:</strong> {selectedPlan.description}
                </p>
              </div>

              {/* Code Preview */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <FileCode className="w-4 h-4 text-indigo-600" />
                  <span>Fix Code Template ({selectedPlan.scriptType})</span>
                </div>
                <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-300 font-mono overflow-x-auto leading-relaxed max-h-[180px]">
                  {selectedPlan.remediationScript}
                </pre>
              </div>

              {/* Terminal Logs Simulation */}
              {(executingId === selectedPlan.id || consoleLogs.length > 0) && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <Terminal className="w-4 h-4 text-emerald-600" />
                    <span>Deployment Console</span>
                  </div>
                  <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-lg text-[10px] font-mono text-slate-400 h-36 overflow-y-auto space-y-1 leading-normal">
                    {consoleLogs.map((log, index) => {
                      const isSuccess = log.includes("[success]");
                      const isErr = log.includes("[fail]") || log.includes("[error]");
                      return (
                        <p
                          key={index}
                          className={
                            isSuccess ? "text-emerald-400 font-semibold" :
                            isErr ? "text-rose-400" :
                            log.includes("[terraform]") ? "text-indigo-400 font-medium" :
                            "text-slate-400"
                          }
                        >
                          {log}
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="bg-white border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center h-[380px] space-y-4 shadow-sm">
              <Cpu className="w-8 h-8 text-indigo-500" />
              <p className="text-xs text-slate-500 font-medium">Select a drift on the left to inspect the remediation details.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
