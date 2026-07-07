import React from "react";
import { motion } from "motion/react";
import * as Icons from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  iconName: keyof typeof Icons;
  change: string;
  trend: "up" | "down" | "neutral";
  color: "emerald" | "amber" | "sky" | "rose" | "indigo";
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  iconName,
  change,
  trend,
  color,
}) => {
  const IconComponent = Icons[iconName] as React.ComponentType<{ className?: string }>;

  const colorClasses = {
    emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
    amber: "bg-amber-50 border-amber-100 text-amber-600",
    sky: "bg-indigo-50 border-indigo-100 text-indigo-600",
    rose: "bg-rose-50 border-rose-100 text-rose-600",
    indigo: "bg-indigo-50 border-indigo-100 text-indigo-600",
  }[color];

  const trendColor = {
    up: "text-emerald-600",
    down: "text-rose-600",
    neutral: "text-slate-500",
  }[trend];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-5 bg-white border border-slate-200 rounded-xl hover:border-indigo-100 hover:shadow-md transition-all flex justify-between items-start shadow-sm"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
        <h3 className="text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
        <p className="text-xs flex items-center gap-1">
          <span className={`${trendColor} font-semibold`}>{change}</span>
          <span className="text-slate-500">vs yesterday</span>
        </p>
      </div>

      <div className={`p-3 rounded-lg border ${colorClasses}`}>
        {IconComponent && <IconComponent className="w-5 h-5" />}
      </div>
    </motion.div>
  );
};
