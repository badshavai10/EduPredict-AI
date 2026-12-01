'use client';

import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { PaginationControls, paginateItems } from '@/components/ui/pagination-controls';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';

const PAGE_SIZE = 5;

const priorityStudents = [...REAL_STUDENT_COHORT]
  .sort((a, b) => b.riskScore - a.riskScore)
  .map((s) => ({
    id: s.id,
    code: s.code,
    name: s.name,
    initials: s.initials,
    avatarBg:
      s.riskStatus === 'High'
        ? 'bg-red-100 text-red-700'
        : s.riskStatus === 'Medium'
        ? 'bg-amber-100 text-amber-700'
        : 'bg-emerald-100 text-emerald-700',
    meta: `${s.cohort} • ${s.department}`,
    department: s.department,
    attendance: `${s.attendanceRate.toFixed(1)}%`,
    attendanceNote:
      s.attendanceRate < 70
        ? `${s.unexcusedAbsences} unexcused absences`
        : s.attendanceRate < 85
        ? '1 tardy this month'
        : 'Consistent on-time',
    attendanceAlert: s.attendanceRate < 75,
    gpa: s.gpa.toFixed(2),
    tierLabel: s.riskClassPill,
    tierType: (s.riskStatus === 'High'
      ? 'critical'
      : s.riskStatus === 'Medium'
      ? 'moderate'
      : 'low') as 'critical' | 'moderate' | 'low',
    action:
      s.riskStatus === 'High'
        ? 'Advisor Intervention Session'
        : s.riskStatus === 'Medium'
        ? 'Peer Tutoring & Quiz Review'
        : 'Maintain Current Plan',
  }));

export function PriorityPredictionsTable() {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return priorityStudents.filter((s) => {
      const matchesTier =
        filter === 'All'
          ? true
          : filter === 'Tier 3'
          ? s.tierType === 'critical'
          : filter === 'Tier 2'
          ? s.tierType === 'moderate'
          : s.tierType === 'low';

      if (!matchesTier) return false;

      if (!query) return true;
      return (
        s.code.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query) ||
        s.department.toLowerCase().includes(query)
      );
    });
  }, [filter, searchQuery]);

  const {
    paginatedItems: paginatedStudents,
    safePage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  } = paginateItems(filteredStudents, currentPage, PAGE_SIZE);

  const handleFilterChange = (nextFilter: string) => {
    setFilter(nextFilter);
    setCurrentPage(1);
  };

  const handleSearchChange = (nextQuery: string) => {
    setSearchQuery(nextQuery);
    setCurrentPage(1);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
      {/* Table Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Priority Attention &amp; AI Predictions
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Model confidence score &gt;85% • Synthesized across attendance, LMS logs, and midterms
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          {showSearch && (
            <div className="relative w-full sm:w-44">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search ID, name, dept..."
                className="pl-7 pr-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full"
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <select
                aria-label="Filter students by risk tier"
                value={filter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="w-full appearance-none flex items-center gap-1.5 pl-3 pr-7 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-700 hover:bg-slate-100 transition shadow-2xs cursor-pointer focus:outline-none"
              >
                <option value="All">Filter by Risk: All</option>
                <option value="Tier 3">Filter by Risk: Tier 3</option>
                <option value="Tier 2">Filter by Risk: Tier 2</option>
                <option value="Tier 1">Filter by Risk: Tier 1</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2 top-2.5 pointer-events-none" />
            </div>
            <button
              type="button"
              aria-label="Toggle quick search filter"
              onClick={() => setShowSearch((prev) => !prev)}
              className={`p-1.5 rounded-lg border transition cursor-pointer shrink-0 ${
                showSearch || searchQuery
                  ? 'border-blue-200 bg-blue-50 text-blue-600'
                  : 'border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="pb-3 font-semibold">Student ID</th>
              <th className="pb-3 font-semibold">Student</th>
              <th className="pb-3 font-semibold">Attendance</th>
              <th className="pb-3 font-semibold">GPA</th>
              <th className="pb-3 font-semibold">Risk Classification</th>
              <th className="pb-3 font-semibold">AI Recommended Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                  No students match the selected risk tier or search criteria.
                </td>
              </tr>
            ) : (
              paginatedStudents.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70 transition">
                  {/* ID */}
                  <td className="py-3 font-mono font-medium text-slate-500 text-[11px] whitespace-nowrap">
                    {s.code}
                  </td>

                  {/* Student Avatar & Name */}
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${s.avatarBg}`}
                      >
                        {s.initials}
                      </div>
                      <div>
                        <Link
                          href={`/students/${s.id}`}
                          className="font-bold text-slate-900 hover:text-blue-600 leading-tight transition"
                        >
                          {s.name}
                        </Link>
                        <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{s.meta}</p>
                      </div>
                    </div>
                  </td>

                  {/* Attendance */}
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <div className={`font-bold ${s.attendanceAlert ? 'text-red-600' : 'text-slate-800'}`}>
                      {s.attendance}
                    </div>
                    <div className="text-[10px] text-slate-400 leading-tight">{s.attendanceNote}</div>
                  </td>

                  {/* GPA */}
                  <td className="py-3 pr-4 font-bold text-slate-900 text-xs whitespace-nowrap">
                    {s.gpa}
                  </td>

                  {/* Risk Classification Badge */}
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        s.tierType === 'critical'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : s.tierType === 'moderate'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          s.tierType === 'critical'
                            ? 'bg-red-500'
                            : s.tierType === 'moderate'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                      ></span>
                      {s.tierLabel}
                    </span>
                  </td>

                  {/* AI Recommended Action Badge */}
                  <td className="py-3 whitespace-nowrap">
                    <Link
                      href="/recommendations"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 text-[11px] font-semibold text-slate-700 transition"
                    >
                      <span>{s.action}</span>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Footer */}
      <PaginationControls
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
