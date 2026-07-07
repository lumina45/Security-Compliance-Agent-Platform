import React from "react";
import { motion } from "motion/react";
import { AIAgent } from "../types";
import { Play, Pause, RefreshCw, Layers, ShieldCheck, AlertTriangle } from "lucide-react";

interface AgentCardProps {
  agent: AIAgent;
  onScan: (id: string) => void;
}

export const AgentCard: React.FC<AgentCardProps> = ({ agent, onScan }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "scanning":
        return "text-indigo-600 bg-indigo-50 border-indigo-100";
      case "remediating":
        return "text-amber-600 bg-amber-50 border-amber-100 animate-pulse";
      case "paused":
        return "text-slate-500 bg-slate-100 border-slate-200";
      default:
        return "text-emerald-600 bg-emerald-50 border-emerald-100";
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-5 bg-white border border-slate-200 rounded-xl flex flex-col justify-between hover:border-indigo-100 hover:shadow-md transition-all space-y-4 shadow-sm"
    >
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 border border-slate-200 text-slate-600 font-semibold uppercase">
              {agent.framework}
            </span>
            <h4 className="text-base font-bold text-slate-850 tracking-tight">{agent.name}</h4>
          </div>
          <span className={`px-2 py-1 text-[10px] font-mono font-bold rounded-full border flex items-center gap-1 ${getStatusColor(agent.status)}`}>
            {agent.status === "scanning" && <RefreshCw className="w-2.5 h-2.5 animate-spin" />}
            {agent.status === "remediating" && <ShieldCheck className="w-2.5 h-2.5 animate-bounce" />}
            {agent.status.toUpperCase()}
          </span>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed min-h-[40px]">{agent.description}</p>

        <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400 font-semibold">Role Focus</span>
            <span className="text-slate-600 font-medium text-right">{agent.role}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-semibold">Target Scope</span>
            <span className="text-slate-600 font-medium truncate max-w-[180px] text-right" title={agent.targetScope}>
              {agent.targetScope}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-semibold">Scan Frequency</span>
            <span className="text-slate-500 font-mono font-bold uppercase">{agent.frequency}</span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Scans Done</span>
            <span className="font-mono font-bold text-slate-800 text-sm">{agent.totalScans}</span>
          </div>
          <div className="w-[1px] h-6 bg-slate-200" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Gaps Found</span>
            <span className={`font-mono font-bold text-sm ${agent.driftsFound > 0 ? "text-rose-600" : "text-emerald-600"}`}>
              {agent.driftsFound}
            </span>
          </div>
        </div>

        <button
          onClick={() => onScan(agent.id)}
          disabled={agent.status === "scanning" || agent.status === "remediating"}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
        >
          {agent.status === "scanning" ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Scanning
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Scan Now
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};
