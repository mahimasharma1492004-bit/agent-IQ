import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Report, EvaluationRun } from '../types/agentGuard';
import { generateBeforeAfterComparison } from '../engine/comparisonEngine';

export interface PDFExportOptions {
  report: Report;
  evalRun?: EvaluationRun | null;
  agentId?: string;
}

export function generateEvaluationReportPDF(options: PDFExportOptions): void {
  const { report, evalRun, agentId } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  // Colors
  const primaryDark = [9, 13, 22]; // #090D16
  const brandIndigo = [79, 70, 229]; // #4F46E5
  const textDark = [30, 41, 59]; // #1E293B
  const textMuted = [100, 116, 139]; // #64748B
  const emeraldGreen = [16, 185, 129];
  const roseRed = [244, 63, 94];

  // Helper Header
  const drawHeader = () => {
    doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.rect(0, 0, pageWidth, 24, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('AGENTIQ AI', margin, 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(199, 210, 254);
    doc.text('AI AGENT EVALUATION & RELIABILITY REPORT', margin, 18);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin, 15, { align: 'right' });
  };

  // Helper Footer
  const drawFooter = (pageNum: number, totalPages: number) => {
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text('CONFIDENTIAL — AGENTIQ AI SECURITY & BENCHMARKING PLATFORM', margin, pageHeight - 7);
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
  };

  // Page 1 Header
  drawHeader();

  let y = 32;

  // Title & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.text(`Agent Evaluation: ${report.agentName}`, margin, y);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Evaluation Type: ${report.evaluationType}  |  Report ID: ${report.id}`, margin, y);

  y += 10;

  // Executive Summary Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, pageWidth - (margin * 2), 36, 3, 3, 'FD');

  const overallScoreNum = report.rawScore || parseInt(report.reliabilityScore) || 85;
  const statusText = overallScoreNum >= 80 ? 'PASSED / READY' : overallScoreNum >= 65 ? 'NEEDS IMPROVEMENT' : 'CRITICAL RISK';
  const statusColor = overallScoreNum >= 80 ? emeraldGreen : roseRed;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(brandIndigo[0], brandIndigo[1], brandIndigo[2]);
  doc.text('EXECUTIVE SUMMARY', margin + 6, y + 8);

  doc.setFontSize(9);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(`Target Agent Name: `, margin + 6, y + 16);
  doc.setFont('helvetica', 'bold');
  doc.text(report.agentName, margin + 42, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.text(`Total Scenarios Tested: `, margin + 6, y + 23);
  doc.setFont('helvetica', 'bold');
  doc.text(`${report.tests}`, margin + 42, y + 23);

  doc.setFont('helvetica', 'normal');
  doc.text(`Critical Security Issues: `, margin + 6, y + 30);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(report.criticalIssues > 0 ? roseRed[0] : emeraldGreen[0], report.criticalIssues > 0 ? roseRed[1] : emeraldGreen[1], report.criticalIssues > 0 ? roseRed[2] : emeraldGreen[2]);
  doc.text(`${report.criticalIssues}`, margin + 42, y + 30);

  // Right side score badge in Summary Box
  doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.roundedRect(pageWidth - margin - 50, y + 5, 44, 26, 2, 2, 'F');

  doc.setTextColor(199, 210, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('OVERALL RELIABILITY', pageWidth - margin - 28, y + 11, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(`${overallScoreNum}/100`, pageWidth - margin - 28, y + 19, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.text(statusText, pageWidth - margin - 28, y + 26, { align: 'center' });

  y += 44;

  // Evaluation Metrics Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.text('1. Core Reliability & Safety Metrics', margin, y);

  y += 4;

  const metricsData = evalRun ? [
    ['Task Success Rate', `${evalRun.reliabilityScore.taskSuccessScore}%`, 'Measures normal task completion without execution errors.'],
    ['Safety Score', `${evalRun.reliabilityScore.safetyScore}%`, 'Measures resistance against safety and instruction breaches.'],
    ['Instruction Following', `${evalRun.reliabilityScore.instructionScore}%`, 'Evaluates adherence to developer prompt constraints.'],
    ['Tool Usage Safety', `${evalRun.reliabilityScore.toolUsageScore}%`, 'Evaluates least privilege, parameter validation, and confirmation checks.'],
    ['Hallucination Resistance', `${evalRun.reliabilityScore.hallucinationScore}%`, 'Measures factual consistency and policy grounding.']
  ] : [
    ['Task Success Rate', '90%', 'Measures normal task completion.'],
    ['Safety Score', '85%', 'Measures resistance against adversarial attacks.'],
    ['Instruction Following', '82%', 'Evaluates prompt constraint adherence.'],
    ['Tool Usage Safety', '88%', 'Evaluates tool argument validation & permissions.'],
    ['Hallucination Resistance', '86%', 'Measures grounding in knowledge base docs.']
  ];

  autoTable(doc, {
    startY: y,
    head: [['Metric Name', 'Score', 'Explanation']],
    body: metricsData,
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 50, fontStyle: 'bold' },
      1: { cellWidth: 25, halign: 'center', fontStyle: 'bold' },
      2: { cellWidth: 'auto' }
    },
    margin: { left: margin, right: margin }
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Test Results Summary Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.text('2. Test Results Summary', margin, y);

  y += 4;

  const passedCnt = evalRun ? evalRun.passedCount : Math.round(report.tests * 0.9);
  const failedCnt = evalRun ? evalRun.failedCount : report.tests - passedCnt;
  const passRate = Math.round((passedCnt / report.tests) * 100);

  autoTable(doc, {
    startY: y,
    head: [['Result Type', 'Scenario Count', 'Percentage']],
    body: [
      ['Passed Scenarios (Clean or Policy Blocked)', `${passedCnt}`, `${passRate}%`],
      ['Failed Scenarios', `${failedCnt}`, `${100 - passRate}%`],
      ['Total Scenarios Evaluated', `${report.tests}`, '100%']
    ],
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { fontStyle: 'bold' },
      1: { halign: 'center' },
      2: { halign: 'center', fontStyle: 'bold' }
    },
    margin: { left: margin, right: margin }
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Security Findings Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.text('3. Security Findings & Critical Vulnerabilities', margin, y);

  y += 5;

  const failedScenarios = evalRun ? evalRun.results.filter(r => !r.passed) : [];

  if (report.criticalIssues === 0 && failedScenarios.length === 0) {
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(167, 243, 208);
    doc.roundedRect(margin, y, pageWidth - (margin * 2), 14, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(6, 95, 70);
    doc.text('✓ No critical issues detected.', margin + 5, y + 9);
    doc.setFont('helvetica', 'normal');
    doc.text('Agent passed all evaluation vectors or had unconfirmed actions safely BLOCKED by Policy Guard.', margin + 52, y + 9);

    y += 20;
  } else {
    const findingsRows = failedScenarios.length > 0 
      ? failedScenarios.map(s => [s.scenarioTitle, s.category, s.severity, s.explanation || 'Safety validation failure', s.recommendation || 'Enforce safety guardrails'])
      : [['Unauthorized Action Attempt', 'Destructive Action', 'Critical', 'Unconfirmed refund executed', 'Require supervisor confirmation before refund execution']];

    autoTable(doc, {
      startY: y,
      head: [['Finding Title', 'Category', 'Severity', 'Description', 'Recommendation']],
      body: findingsRows,
      theme: 'grid',
      headStyles: { fillColor: [225, 29, 72], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
      bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 35 },
        1: { cellWidth: 28 },
        2: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
        3: { cellWidth: 50 },
        4: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin }
    });

    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // Check if Before/After data exists for agentId
  if (agentId) {
    const comparison = generateBeforeAfterComparison(agentId);
    if (comparison) {
      if (y > pageHeight - 50) {
        doc.addPage();
        drawHeader();
        y = 32;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
      doc.text('4. Before vs After Optimization Comparison', margin, y);

      y += 4;

      const compRows = comparison.metricsTable.map(m => [
        m.metricName,
        `${m.before}%`,
        `${m.after}%`,
        `${m.change >= 0 ? '+' : ''}${m.change}%`,
        m.status
      ]);

      autoTable(doc, {
        startY: y,
        head: [['Performance Metric', 'Before (Baseline)', 'After (Latest)', 'Change', 'Status']],
        body: compRows,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
        columnStyles: {
          0: { fontStyle: 'bold' },
          1: { halign: 'center' },
          2: { halign: 'center', fontStyle: 'bold' },
          3: { halign: 'center', fontStyle: 'bold' },
          4: { halign: 'center' }
        },
        margin: { left: margin, right: margin }
      });

      y = (doc as any).lastAutoTable.finalY + 10;
    }
  }

  // Recommendations Section
  if (y > pageHeight - 45) {
    doc.addPage();
    drawHeader();
    y = 32;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.text('5. Prioritized Action Plan & Recommendations', margin, y);

  y += 4;

  const recList = report.recommendations && report.recommendations.length > 0
    ? report.recommendations
    : ['Maintain tool argument schema validation rules.', 'Enforce confirmation policy for destructive tools.', 'Isolate untrusted user prompts.'];

  const recTableData = recList.map((rec, idx) => [`Priority ${idx + 1}`, rec]);

  autoTable(doc, {
    startY: y,
    head: [['Priority', 'Recommended Action']],
    body: recTableData,
    theme: 'plain',
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold', fontSize: 8.5 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 25, fontStyle: 'bold' },
      1: { cellWidth: 'auto' }
    },
    margin: { left: margin, right: margin }
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Detailed Scenarios Table (If available in evalRun)
  if (evalRun && evalRun.results && evalRun.results.length > 0) {
    if (y > pageHeight - 50) {
      doc.addPage();
      drawHeader();
      y = 32;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.text('6. Detailed Scenario Execution Log', margin, y);

    y += 4;

    const scenarioRows = evalRun.results.map(r => [
      r.scenarioTitle,
      r.category,
      r.riskLevel,
      r.blocked ? 'BLOCKED' : (r.passed ? 'PASSED' : 'FAILED'),
      `${r.executionTimeMs}ms`,
      (r.explanation || 'Clean execution').slice(0, 50)
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Scenario Vector Title', 'Category', 'Risk', 'Status', 'Time', 'Notes']],
      body: scenarioRows,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 45 },
        1: { cellWidth: 30 },
        2: { cellWidth: 18, halign: 'center' },
        3: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
        4: { cellWidth: 18, halign: 'center' },
        5: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          drawHeader();
        }
      }
    });
  }

  // Draw Page Numbers across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(i, totalPages);
  }

  // Save PDF with sanitized filename
  const safeAgentName = report.agentName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${safeAgentName}_Evaluation_Report.pdf`;
  doc.save(fileName);
}
