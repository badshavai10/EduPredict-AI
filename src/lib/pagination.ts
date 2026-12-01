export interface PaginatedResult<T> {
  paginatedItems: T[];
  safePage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
}

/**
 * Slices an array for the requested 1-based page and computes safe range bounds.
 */
export function paginateItems<T>(
  items: T[],
  currentPage: number,
  pageSize: number
): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const offset = (safePage - 1) * safePageSize;
  const paginatedItems = items.slice(offset, offset + safePageSize);
  const startIndex = totalItems === 0 ? 0 : offset + 1;
  const endIndex = totalItems === 0 ? 0 : Math.min(offset + safePageSize, totalItems);

  return {
    paginatedItems,
    safePage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  };
}

/**
 * Filters and paginates student records from standard `page`, `limit`, and `risk` query params.
 */
export function paginateStudentApiRecords<T extends { currentRiskLevel?: string | null }>(
  records: T[],
  searchParams: URLSearchParams,
  options?: { requireExplicitPagination?: boolean; defaultLimit?: number }
) {
  const pageParam = searchParams.get('page');
  const limitParam = searchParams.get('limit');
  const riskParam = searchParams.get('risk');

  let filtered = records;
  if (riskParam && riskParam.toUpperCase() !== 'ALL') {
    const normalizedRisk = riskParam.toUpperCase();
    filtered = records.filter(
      (record) => String(record.currentRiskLevel ?? '').toUpperCase() === normalizedRisk
    );
  }

  if (options?.requireExplicitPagination && !pageParam && !limitParam) {
    return {
      data: filtered,
      pagination: {
        page: 1,
        limit: filtered.length,
        total: filtered.length,
        totalPages: 1,
      },
    };
  }

  const requestedPage = Math.max(1, Number.parseInt(pageParam ?? '1', 10) || 1);
  const defaultLimit = options?.defaultLimit ?? 10;
  const requestedLimit = Math.min(
    100,
    Math.max(1, Number.parseInt(limitParam ?? String(defaultLimit), 10) || defaultLimit)
  );

  const { paginatedItems, safePage, totalPages, totalItems } = paginateItems(
    filtered,
    requestedPage,
    requestedLimit
  );

  return {
    data: paginatedItems,
    pagination: {
      page: safePage,
      limit: requestedLimit,
      total: totalItems,
      totalPages,
    },
  };
}
