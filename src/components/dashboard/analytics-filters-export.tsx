'use client';

import { motion } from 'framer-motion';
import { Download, FileSpreadsheet, Filter } from 'lucide-react';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { AnalyticsStudent } from './risk-heatmap';

interface AnalyticsFiltersExportProps {
  department: string;
  setDepartment: (v: string) => void;
  risk: string;
  setRisk: (v: string) => void;
  dateRange: string;
  setDateRange: (v: string) => void;
  students: AnalyticsStudent[];
  targetRef: React.RefObject<HTMLDivElement | null>;
}

const DEPARTMENTS = ['ALL', 'CSE', 'SWE', 'EEE', 'BBA', 'ENG'];
const RISK_LEVELS = ['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const DATE_RANGES = ['Fall 2024', 'Spring 2025', 'Last 30 Days'];

export function AnalyticsFiltersExport({
  department,
  setDepartment,
  risk,
  setRisk,
  dateRange,
  setDateRange,
  students,
  targetRef,
}: AnalyticsFiltersExportProps) {
  const handleExportCsv = () => {
    const header = 'StudentID,Name,Department,Semester,CGPA,RiskScore,RiskLevel\n';
    const rows = students
      .map(
        (s) =>
          `"${s.studentId}","${s.name}","${s.department}","${s.semester}",${s.cgpa},${s.riskScore},"${s.riskLevel}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edupredict-analytics-${department.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const handleDownloadPdf = async () => {
    if (!targetRef.current) return;
    toast.info('Generating PDF report...');
    try {
      const canvas = await html2canvas(targetRef.current, { scale: 1.5, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('edupredict-analytics-report.pdf');
      toast.success('PDF report downloaded');
    } catch {
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-slate-200 bg-white/90 p-3.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-900/85">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          <Filter className="h-3.5 w-3.5" />
          Filters:
        </span>

        {/* Department Chips */}
        <div className="flex flex-wrap gap-1.5">
          {DEPARTMENTS.map((dept) => (
            <motion.button
              key={dept}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setDepartment(dept)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                department === dept
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300'
              }`}
            >
              {dept}
            </motion.button>
          ))}
        </div>

        {/* Risk Level Select */}
        <select
          value={risk}
          onChange={(e) => setRisk(e.target.value)}
          className="rounded-[8px] border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
        >
          {RISK_LEVELS.map((r) => (
            <option key={r} value={r}>
              Risk: {r}
            </option>
          ))}
        </select>

        {/* Date Range Select */}
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="rounded-[8px] border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
        >
          {DATE_RANGES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Export Buttons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
          <span>Export CSV</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-1.5 rounded-[8px] bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download PDF Report</span>
        </button>
      </div>
    </div>
  );
}
