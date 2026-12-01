'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export { paginateItems, type PaginatedResult } from '@/lib/pagination';

/**
 * Builds compact page number tokens with ellipses for larger page counts.
 */
function buildPageTokens(currentPage: number, totalPages: number): Array<number | 'ellipsis-left' | 'ellipsis-right'> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const tokens: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];

  if (currentPage > 3) {
    tokens.push('ellipsis-left');
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let p = start; p <= end; p++) {
    tokens.push(p);
  }

  if (currentPage < totalPages - 2) {
    tokens.push('ellipsis-right');
  }

  tokens.push(totalPages);
  return tokens;
}

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  summaryText?: string;
  showPageMeta?: boolean;
}

export function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  summaryText,
  showPageMeta = false,
}: PaginationControlsProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const tokens = buildPageTokens(safeCurrentPage, safeTotalPages);

  return (
    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
      <span className="text-[11px]">
        {summaryText ?? (
          <>
            Showing{' '}
            <span className="font-semibold text-slate-800">
              {totalItems === 0 ? '0' : `${startIndex}–${endIndex}`}
            </span>{' '}
            of <span className="font-semibold text-slate-800">{totalItems}</span> students in active cohort
            {showPageMeta ? ` • Page ${safeCurrentPage} of ${safeTotalPages}` : ''}
          </>
        )}
      </span>

      <div className="flex items-center gap-1 text-[11px]">
        <button
          type="button"
          aria-label="Previous page"
          disabled={safeCurrentPage <= 1}
          onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
          className="w-7 h-7 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {tokens.map((token) =>
          typeof token === 'string' ? (
            <span key={token} className="px-1 text-slate-400 select-none">
              ...
            </span>
          ) : (
            <button
              key={token}
              type="button"
              aria-label={`Page ${token}`}
              aria-current={safeCurrentPage === token ? 'page' : undefined}
              onClick={() => onPageChange(token)}
              className={`min-w-7 h-7 px-1.5 rounded flex items-center justify-center cursor-pointer transition ${
                safeCurrentPage === token
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 font-medium'
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          disabled={safeCurrentPage >= safeTotalPages}
          onClick={() => onPageChange(Math.min(safeTotalPages, safeCurrentPage + 1))}
          className="w-7 h-7 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
