import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend 
} from 'recharts';
import { AlertCircle } from 'lucide-react';

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.payload.color }}></span>
          {data.name}
        </div>
        <p className="mt-1 text-xs text-slate-400 font-mono">
          Failures: <span className="font-bold text-slate-100">{data.value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function FailureChart({ data }) {
  const totalFailures = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-lg flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              Failure Analysis
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Distribution across test failure categories
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
            Total: {totalFailures}
          </span>
        </div>

        {/* Chart area */}
        <div className="h-52 w-full relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    stroke="#090D16" 
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-extrabold text-slate-100 font-mono leading-none">
              {totalFailures}
            </span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5">Failures</span>
          </div>
        </div>
      </div>

      {/* Custom Legend Grid */}
      <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-800/60">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-800/20 border border-slate-800/40 text-xs">
            <div className="flex items-center gap-2 truncate pr-1">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-slate-300 truncate text-[11px] font-medium">{item.name}</span>
            </div>
            <span className="font-mono font-bold text-slate-200 text-[11px] shrink-0">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
