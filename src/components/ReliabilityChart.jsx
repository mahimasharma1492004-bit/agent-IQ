import React from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  Area,
  AreaChart
} from 'recharts';
import { TrendingUp, ShieldCheck } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md">
        <p className="text-xs font-bold text-slate-300 mb-1">{label} ({data.date})</p>
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          <span className="text-slate-400">Reliability Score:</span>
          <span className="font-bold text-indigo-300 font-mono">{data.score}/100</span>
        </div>
        <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400 font-mono">
          <span className="text-emerald-400">Passed: {data.passed}</span>
          <span className="text-rose-400">Failed: {data.failed}</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function ReliabilityChart({ data }) {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            Reliability Overview
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Historical agent reliability trend over the last 7 evaluations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500"></span>
            Reliability Score (0-100)
          </div>
          <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
            Latest: 82/100
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#64748B" 
              fontSize={11} 
              tickLine={false} 
              axisLine={{ stroke: '#1E293B' }} 
            />
            <YAxis 
              domain={[50, 100]} 
              stroke="#64748B" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
              ticks={[50, 60, 70, 80, 90, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="score" 
              stroke="#818CF8" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#scoreGradient)" 
              activeDot={{ r: 6, fill: '#38BDF8', stroke: '#090D16', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
