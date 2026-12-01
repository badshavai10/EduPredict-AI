'use client';

import Link from 'next/link';
import { useState } from 'react';

import { PaginationControls, paginateItems } from '@/components/ui/pagination-controls';
import { getBangladeshiStudentName, getNameInitials } from '@/lib/student-names';

interface StudentItem {
  id: string;
  studentCode: string;
  name?: string;
  department: string;
  currentSemester: number;
  cumulativeGpa: number;
  quiz?: number;
  assignment?: number;
  midterm?: number;
  final?: number;
  attendance?: number;
  presentation?: number;
  totalScore?: number;
  attendanceRate?: number;
  currentRiskLevel: string;
}

export function StudentTable({
  students,
  pageSize = 10,
}: {
  students: StudentItem[];
  pageSize?: number;
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const {
    paginatedItems,
    safePage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  } = paginateItems(students, currentPage, pageSize);

  return (
    <div className="space-y-3">
      <div className="w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500">
            <tr>
              <th className="px-3 py-3">Student ID</th>
              <th className="px-3 py-3">Student</th>
              <th className="px-3 py-3">Department</th>
              <th className="px-2 py-3">Sem</th>
              <th className="px-2 py-3 text-center">Quiz (15)</th>
              <th className="px-2 py-3 text-center">Assign (5)</th>
              <th className="px-2 py-3 text-center">Mid (25)</th>
              <th className="px-2 py-3 text-center">Final (40)</th>
              <th className="px-2 py-3 text-center">Att (7)</th>
              <th className="px-2 py-3 text-center">Pres (8)</th>
              <th className="px-3 py-3 text-center font-bold">Total (100)</th>
              <th className="px-3 py-3">Risk Level</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={13} className="px-3 py-8 text-center text-slate-400">
                  No student records found.
                </td>
              </tr>
            ) : (
              paginatedItems.map((s) => {
            const displayName = getBangladeshiStudentName(s.studentCode, s.name);
            const initials = getNameInitials(displayName);
            const total =
              s.totalScore ??
              (s.quiz !== undefined &&
              s.assignment !== undefined &&
              s.midterm !== undefined &&
              s.final !== undefined &&
              s.attendance !== undefined &&
              s.presentation !== undefined
                ? Number(
                    (
                      s.quiz +
                      s.assignment +
                      s.midterm +
                      s.final +
                      s.attendance +
                      s.presentation
                    ).toFixed(1)
                  )
                : null);

            return (
              <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-3 py-3 font-mono font-semibold text-slate-600 whitespace-nowrap">{s.studentCode}</td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold text-[10px] shrink-0">
                      {initials}
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{displayName}</span>
                  </div>
                </td>
                <td className="px-3 py-3">{s.department}</td>
                <td className="px-2 py-3">{s.currentSemester}</td>
                <td className="px-2 py-3 text-center">{s.quiz !== undefined ? s.quiz : '—'}</td>
                <td className="px-2 py-3 text-center">{s.assignment !== undefined ? s.assignment : '—'}</td>
                <td className="px-2 py-3 text-center">{s.midterm !== undefined ? s.midterm : '—'}</td>
                <td className="px-2 py-3 text-center">{s.final !== undefined ? s.final : '—'}</td>
                <td className="px-2 py-3 text-center">{s.attendance !== undefined ? s.attendance : `${s.attendanceRate ?? '—'}%`}</td>
                <td className="px-2 py-3 text-center">{s.presentation !== undefined ? s.presentation : '—'}</td>
                <td className="px-3 py-3 text-center font-bold text-blue-600 dark:text-blue-400">
                  {total !== null ? `${total}/100` : '—'}
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      s.currentRiskLevel === 'CRITICAL'
                        ? 'bg-red-100 text-red-700'
                        : s.currentRiskLevel === 'HIGH'
                        ? 'bg-orange-100 text-orange-700'
                        : s.currentRiskLevel === 'MEDIUM'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {s.currentRiskLevel}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <Link
                    href={`/students/${s.id}`}
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    View Details
                  </Link>
                </td>
                </tr>
              );
            })
            )}
          </tbody>
        </table>
      </div>

      <PaginationControls
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setCurrentPage}
        showPageMeta
      />
    </div>
  );
}
