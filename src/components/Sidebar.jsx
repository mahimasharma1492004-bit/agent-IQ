import React from 'react';
import { 
  LayoutDashboard, 
  Bot, 
  FlaskConical, 
  CheckCircle2, 
  FileSpreadsheet, 
  ShieldAlert,
  Settings, 
  HelpCircle,
  Shield,
  ChevronRight,
  Sparkles,
  Trophy
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, onRunEvaluation }) {
  const mainNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'testing-lab', label: 'Testing Lab', icon: FlaskConical, badge: 'HOT' },
    { id: 'sandbox', label: 'Sandbox & Security', icon: ShieldAlert, badge: 'NEW' },
    { id: 'agents', label: 'Agents', icon: Bot, badge: '4' },
    { id: 'scenarios', label: 'Test Scenarios', icon: Shield, badge: '7' },
    { id: 'evaluations', label: 'Evaluations', icon: CheckCircle2 },
    { id: 'reports', label: 'Reports', icon: FileSpreadsheet }
  ];

  const bottomNavItems = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Docs', icon: HelpCircle }
  ];

  return (
    <aside className="w-64 bg-white dark:bg-[#020817] border-r border-[#E2E8F0] dark:border-[#132347] flex flex-col justify-between h-screen sticky top-0 backdrop-blur-xl z-30 select-none font-sans transition-all duration-300">
      <div>
        {/* Logo and Brand */}
        <div className="p-5 flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#132347] transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-white dark:bg-[#020817] rounded-[11px] flex items-center justify-center font-extrabold text-[#818CF8] tracking-wider text-base transition-all duration-300">
                IQ
              </div>
            </div>
            <div>
              <h1 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight tracking-tight flex items-center gap-1.5 transition-all duration-300">
                AgentIQ <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">AI</span>
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium transition-all duration-300">Reliability Platform</p>
            </div>
          </div>
        </div>

        {/* Quick Action Button */}
        <div className="px-4 py-4">
          <button
            onClick={onRunEvaluation}
            className="w-full group relative inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-medium text-xs tracking-wide shadow-md shadow-indigo-900/30 hover:shadow-indigo-600/40 hover:from-indigo-500 hover:to-cyan-500 active:scale-[0.98] transition-all duration-200"
          >
            <Sparkles className="w-4 h-4 text-cyan-200 group-hover:rotate-12 transition-transform duration-200" />
            <span>Run New Evaluation</span>
          </button>
        </div>

        {/* Main Navigation */}
        <div className="px-3 py-2">
          <p className="px-3 text-[10px] font-semibold tracking-wider text-slate-500 uppercase mb-2">Main Menu</p>
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 dark:border-indigo-500/30 shadow-sm shadow-indigo-950/20'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-500' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full transition-colors duration-200 ${
                      item.badge === 'HOT' ? 'bg-cyan-500/20 text-cyan-500 dark:text-cyan-300 border border-cyan-500/30' :
                      item.badge === 'NEW' ? 'bg-rose-500/20 text-rose-500 dark:text-rose-300 border border-rose-500/30' :
                      isActive ? 'bg-indigo-500/20 text-indigo-500 dark:text-indigo-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="p-3 border-t border-[#E2E8F0] dark:border-[#132347] space-y-1 transition-all duration-300">
        <p className="px-3 text-[10px] font-semibold tracking-wider text-slate-500 uppercase mb-1">System</p>
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 dark:border-indigo-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-500' : 'text-slate-400 dark:text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* User / Org Footer pill */}
        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-[#E2E8F0] dark:border-[#132347] flex items-center justify-between transition-all duration-300">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 leading-tight">Testing Core v5.0</p>
              <p className="text-[10px] text-emerald-500 dark:text-emerald-400 font-mono">Behavioral Engine</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
        </div>
      </div>
    </aside>
  );
}
