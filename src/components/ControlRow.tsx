import React, { useState } from "react";
import { ComplianceControl } from "../types";
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, ChevronDown, ChevronUp, Cpu } from "lucide-react";

interface ControlRowProps {
  control: ComplianceControl;
}

export const ControlRow: React.FC<ControlRowProps> = ({ control }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Compliant":
        return <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />;
      case "Warning":
        return <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />;
      case "Non-Compliant":
        return <XCircle className="w-4.5 h-4.5 text-rose-500" />;
      default:
        return <HelpCircle className="w-4.5 h-4.5 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Compliant":
        return "bg-emerald-50 border-emerald-100 text-emerald-700";
      case "Warning":
        return "bg-amber-50 border-amber-100 text-amber-700";
      case "Non-Compliant":
        return "bg-rose-50 border-rose-100 text-rose-700";
      default:
        return "bg-slate-100 border-slate-200 text-slate-500";
    }
  };

  return (
    <div className="border-b border-slate-200 last:border-b-0 hover:bg-slate-50 transition-colors">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="px-5 py-4 flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-4 flex-1">
          <span className="w-24 text-xs font-mono font-bold text-indigo-600 uppercase tracking-wide">
            {control.code}
          </span>
          <div className="flex-1 min-w-0 pr-4">
            <p className="text-sm font-semibold text-slate-800 truncate">{control.name}</p>
            <p className="text-xs text-slate-500 truncate max-w-xl">{control.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className={`px-2 py-0.5 text-xs font-mono rounded border ${getStatusBadge(control.status)} flex items-center gap-1.5 font-semibold`}>
            {getStatusIcon(control.status)}
            {control.status}
          </span>
          {isOpen ? <ChevronUp className="w-4.5 h-4.5 text-slate-400" /> : <ChevronDown className="w-4.5 h-4.5 text-slate-400" />}
        </div>
      </div>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-600 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1 bg-white border border-slate-200 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Mapping Context</span>
              <p className="text-slate-600 leading-relaxed">{control.description}</p>
            </div>
            <div className="space-y-1 bg-white border border-slate-200 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Continuous Auditor Agent</span>
              <div className="flex items-center gap-2 mt-1">
                <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-semibold text-slate-800">{control.mappedAgentId || "Autonomous Sentinel"}</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg space-y-1">
            <span className="text-[10px] text-indigo-700 font-bold uppercase tracking-wider block">Automated Remediation Trigger Plan</span>
            <p className="text-slate-700 leading-relaxed font-medium">{control.remediationAction}</p>
          </div>
        </div>
      )}
    </div>
  );
};
