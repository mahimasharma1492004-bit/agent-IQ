import React from 'react';
import { 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  ShieldAlert, 
  TrendingUp, 
  TrendingDown, 
  HelpCircle 
} from 'lucide-react';

const iconMap = {
  ShieldCheck,
  Activity,
  AlertTriangle,
  ShieldAlert
};

const colorStyles = {
  indigo: {
    iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    borderHover: 'hover:border-indigo-500/40',
    glow: 'group-hover:shadow-indigo-500/10'
  },
  cyan: {
    iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    borderHover: 'hover:border-cyan-500/40',
    glow: 'group-hover:shadow-cyan-500/10'
  },
  emerald: {
    iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    borderHover: 'hover:border-emerald-500/40',
    glow: 'group-hover:shadow-emerald-500/10'
  },
  rose: {
    iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    borderHover: 'hover:border-rose-500/40',
    glow: 'group-hover:shadow-rose-500/10'
  }
};

export default function StatCard({ title, value, trend, trendType, subtitle, iconName, color }) {
  const IconComponent = iconMap[iconName] || HelpCircle;
  const style = colorStyles[color] || colorStyles.indigo;
  const isPositiveTrend = trendType === 'positive';

  return (
    <div className={`group relative p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md transition-all duration-300 ${style.borderHover} hover:shadow-xl ${style.glow} hover:-translate-y-0.5`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 tracking-wide">{title}</span>
        <div className={`p-2.5 rounded-xl border ${style.iconBg} transition-transform group-hover:scale-110 duration-200`}>
          <IconComponent className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-2xl font-extrabold text-slate-100 tracking-tight font-mono">
          {value}
        </h3>
        
        {trend && (
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
            isPositiveTrend
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {isPositiveTrend ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-[11px] text-slate-400 font-medium">
          {subtitle}
        </p>
      )}
    </div>
  );
}
