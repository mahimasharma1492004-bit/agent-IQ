import React, { useState } from 'react';
import { FileSpreadsheet, Search, Download, Filter } from 'lucide-react';
import ReportCard from '../components/ReportCard';

export default function Reports({ reports, evaluationRuns = [], onViewReport, searchQuery }) {
  const [filterScore, setFilterScore] = useState('All');

  const filteredReports = reports.filter((rep) => {
    const matchesSearch = searchQuery
      ? rep.agentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rep.evaluationType.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    
    if (filterScore === '90+') return matchesSearch && rep.rawScore >= 90;
    if (filterScore === '80-89') return matchesSearch && rep.rawScore >= 80 && rep.rawScore < 90;
    if (filterScore === '<80') return matchesSearch && rep.rawScore < 80;
    return matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            Evaluation Reports & Exports
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Compliance document archives and executive summary PDF exports
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl font-mono shrink-0">
          Available Reports: <strong className="text-indigo-300">{reports.length}</strong>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-slate-500 shrink-0 mr-1" />
        <span className="text-xs text-slate-400 font-medium shrink-0">Score Filter:</span>
        {['All', '90+', '80-89', '<80'].map((f) => (
          <button
            key={f}
            onClick={() => setFilterScore(f)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filterScore === f
                ? 'bg-indigo-600 text-white border border-indigo-500 shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map((report) => {
          const matchedRun = evaluationRuns.find(r => r.id === report.evalId || r.agentName === report.agentName);
          return (
            <ReportCard 
              key={report.id} 
              report={report} 
              evalRun={matchedRun} 
              onViewReport={onViewReport} 
            />
          );
        })}
      </div>
    </div>
  );
}
