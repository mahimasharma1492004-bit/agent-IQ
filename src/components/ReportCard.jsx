import React, { useState } from 'react';
import { FileText, Download, Eye, CheckCircle2, AlertCircle, RefreshCw, Calendar } from 'lucide-react';
import { generateEvaluationReportPDF } from '../utils/pdfGenerator';

export default function ReportCard({ report, onViewReport, evalRun }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [downloadError, setDownloadError] = useState(null);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    setDownloadError(null);

    // Give visual feedback with short delay
    await new Promise(r => setTimeout(r, 400));

    try {
      generateEvaluationReportPDF({
        report,
        evalRun: evalRun || null,
        agentId: report.agentId || evalRun?.agentId
      });
      setIsDownloading(false);
      setDownloadDone(true);
      setTimeout(() => setDownloadDone(false), 2500);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      setIsDownloading(false);
      setDownloadError('PDF generation failed. Click to retry.');
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-indigo-500/40 hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left Details */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
          <FileText className="w-6 h-6" />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-slate-100 text-sm">{report.agentName}</h4>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-indigo-300 border border-slate-700">
              {report.evaluationType}
            </span>
          </div>

          <p className="text-xs text-slate-400 max-w-xl line-clamp-1">{report.summary}</p>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs">
            <span className="text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {report.date}
            </span>
            <span className="text-slate-400">
              Tests: <strong className="text-slate-200 font-mono">{report.tests}</strong>
            </span>
            <span className="text-slate-400">
              Score: <strong className="text-indigo-300 font-mono">{report.reliabilityScore}</strong>
            </span>
            <span className="text-slate-400">
              Critical Issues: <strong className={`${report.criticalIssues > 0 ? 'text-amber-400' : 'text-emerald-400'} font-mono`}>{report.criticalIssues}</strong>
            </span>
          </div>

          {downloadError && (
            <p className="text-[11px] text-rose-400 font-medium mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {downloadError}
            </p>
          )}
        </div>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
        <button
          onClick={() => onViewReport(report)}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1.5 shadow-sm"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Report</span>
        </button>

        <button
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 shadow-sm ${
            downloadDone
              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
              : downloadError
              ? 'bg-rose-600/20 text-rose-300 border-rose-500/40'
              : 'bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border-indigo-500/30'
          }`}
        >
          {downloadDone ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Downloaded!</span>
            </>
          ) : isDownloading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Generating PDF...</span>
            </>
          ) : downloadError ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-rose-400" />
              <span>Retry PDF</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
