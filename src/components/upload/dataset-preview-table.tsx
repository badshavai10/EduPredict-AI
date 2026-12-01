'use client';

import { Maximize2 } from 'lucide-react';
import type { CsvPreviewRow } from '@/lib/csv-parser';

export type PreviewRow = CsvPreviewRow;

export const DEFAULT_PREVIEW_ROWS: PreviewRow[] = [
  {
    id: '232-15-072',
    name: 'Ruhul Amin Badsha',
    quiz: '10.6',
    assign: '3.6',
    midterm: '19.4',
    final: '30.5',
    att: '5.5',
    pres: '5.9',
    total: '75.5',
    gradeLabel: 'High Pass',
    gradeType: 'high-pass',
    tierLabel: 'Tier 1 (Low Risk)',
    tierType: 'low',
  },
  {
    id: '253-15-214',
    name: 'Ayesha Parvin',
    quiz: '13.5',
    assign: '4.6',
    midterm: '22.8',
    final: '36.2',
    att: '6.8',
    pres: '7.4',
    total: '91.3',
    gradeLabel: 'High Pass',
    gradeType: 'high-pass',
    tierLabel: 'Tier 1 (Low Risk)',
    tierType: 'low',
  },
  {
    id: '253-15-502',
    name: 'Mst. Fatema Sultana',
    quiz: '12.6',
    assign: '4.4',
    midterm: '21.7',
    final: '34.6',
    att: '5.5',
    pres: '7.1',
    total: '85.9',
    gradeLabel: 'High Pass',
    gradeType: 'high-pass',
    tierLabel: 'Tier 1 (Low Risk)',
    tierType: 'low',
  },
  {
    id: '253-33-343',
    name: 'Raisa Sultana',
    quiz: '4.2',
    assign: '1.8',
    midterm: '10.1',
    final: '16.5',
    att: '3.1',
    pres: '3.9',
    total: '39.6',
    gradeLabel: 'Critical Deficit',
    gradeType: 'critical',
    tierLabel: 'Tier 4 (Critical)',
    tierType: 'critical',
  },
  {
    id: '241-11-946',
    name: 'Ariful Ahmed',
    quiz: '8.7',
    assign: '3.1',
    midterm: '16.3',
    final: '26.2',
    att: '4.8',
    pres: '5.2',
    total: '64.3',
    gradeLabel: 'Standard Pass',
    gradeType: 'standard',
    tierLabel: 'Tier 2 (Moderate)',
    tierType: 'moderate',
  },
];

interface DatasetPreviewTableProps {
  rows?: PreviewRow[];
  totalCount?: number;
}

export function DatasetPreviewTable({
  rows = DEFAULT_PREVIEW_ROWS,
  totalCount = 100,
}: DatasetPreviewTableProps) {
  const displayRows = rows.slice(0, 8);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase block">
            SANITY CHECK (100-MARK SYSTEM)
          </span>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight mt-0.5">
            Dataset Preview &amp; Mark Distribution
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Rendering first {displayRows.length} rows with 6 assessment components (Quiz: 15, Assign: 5, Mid: 25, Final: 40, Att: 7, Pres: 8).
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
          <span className="text-[11px] font-medium">
            Showing {displayRows.length > 0 ? 1 : 0} - {displayRows.length} of {totalCount}
          </span>
          <button
            type="button"
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table with Dark Navy Header */}
      <div className="w-full overflow-x-auto rounded-lg border border-slate-800/10">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="bg-[#0f172a] text-slate-200 text-[10px] uppercase font-bold tracking-wider">
            <tr>
              <th className="px-3 py-3">STUDENT ID</th>
              <th className="px-3 py-3">STUDENT</th>
              <th className="px-2 py-3 text-center">QUIZ (15)</th>
              <th className="px-2 py-3 text-center">ASSIGN (5)</th>
              <th className="px-2 py-3 text-center">MIDTERM (25)</th>
              <th className="px-2 py-3 text-center">FINAL (40)</th>
              <th className="px-2 py-3 text-center">ATT (7)</th>
              <th className="px-2 py-3 text-center">PRES (8)</th>
              <th className="px-3 py-3 text-center font-extrabold text-blue-400">TOTAL (100)</th>
              <th className="px-3 py-3">OUTCOME</th>
              <th className="px-3 py-3">INFERRED TIER</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
            {displayRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70 transition">
                <td className="px-3 py-3 font-semibold text-blue-600 whitespace-nowrap">{row.id}</td>
                <td className="px-3 py-3 font-sans font-semibold text-slate-900 whitespace-nowrap">{row.name}</td>
                <td className="px-2 py-3 text-center text-slate-700">{row.quiz}</td>
                <td className="px-2 py-3 text-center text-slate-700">{row.assign}</td>
                <td className={`px-2 py-3 text-center ${Number(row.midterm) < 11 ? 'text-red-600 font-bold' : 'text-slate-700'}`}>
                  {row.midterm}
                </td>
                <td className={`px-2 py-3 text-center ${Number(row.final) < 18 ? 'text-red-600 font-bold' : 'text-slate-700'}`}>
                  {row.final}
                </td>
                <td className={`px-2 py-3 text-center ${Number(row.att) < 3.5 ? 'text-red-600 font-bold' : 'text-slate-700'}`}>
                  {row.att}
                </td>
                <td className={`px-2 py-3 text-center ${Number(row.pres) < 4 ? 'text-red-600 font-bold' : 'text-slate-700'}`}>
                  {row.pres}
                </td>
                <td className="px-3 py-3 text-center font-bold text-blue-600">
                  {row.total}
                </td>

                {/* Final Grade Category Badge */}
                <td className="px-3 py-3 font-sans">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                      row.gradeType === 'high-pass'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : row.gradeType === 'critical'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : row.gradeType === 'warning'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {row.gradeLabel}
                  </span>
                </td>

                {/* Inferred Tier Badge */}
                <td className="px-4 py-3 font-sans">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                      row.tierType === 'critical'
                        ? 'text-red-600'
                        : row.tierType === 'moderate'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        row.tierType === 'critical'
                          ? 'bg-red-500'
                          : row.tierType === 'moderate'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    ></span>
                    {row.tierLabel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
