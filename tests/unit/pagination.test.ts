import { describe, expect, it } from 'vitest';
import { paginateItems, paginateStudentApiRecords } from '../../src/lib/pagination';

describe('Pagination Utilities', () => {
  const sampleItems = Array.from({ length: 12 }, (_, idx) => ({
    id: `stu-${idx + 1}`,
    currentRiskLevel: idx < 4 ? 'HIGH' : idx < 8 ? 'MEDIUM' : 'LOW',
  }));

  it('slices items accurately across pages and reports start/end bounds', () => {
    const page1 = paginateItems(sampleItems, 1, 5);
    expect(page1.paginatedItems.map((i) => i.id)).toEqual([
      'stu-1',
      'stu-2',
      'stu-3',
      'stu-4',
      'stu-5',
    ]);
    expect(page1.totalPages).toBe(3);
    expect(page1.startIndex).toBe(1);
    expect(page1.endIndex).toBe(5);

    const page3 = paginateItems(sampleItems, 3, 5);
    expect(page3.paginatedItems.map((i) => i.id)).toEqual(['stu-11', 'stu-12']);
    expect(page3.startIndex).toBe(11);
    expect(page3.endIndex).toBe(12);
  });

  it('clamps out-of-bounds page numbers and handles empty arrays cleanly', () => {
    const overflowPage = paginateItems(sampleItems, 99, 5);
    expect(overflowPage.safePage).toBe(3);
    expect(overflowPage.paginatedItems).toHaveLength(2);

    const empty = paginateItems([], 2, 5);
    expect(empty.safePage).toBe(1);
    expect(empty.totalPages).toBe(1);
    expect(empty.totalItems).toBe(0);
    expect(empty.startIndex).toBe(0);
    expect(empty.endIndex).toBe(0);
  });

  it('filters by risk and paginates API records from URLSearchParams', () => {
    const params = new URLSearchParams('page=2&limit=2&risk=high');
    const result = paginateStudentApiRecords(sampleItems, params);

    expect(result.data.map((i) => i.id)).toEqual(['stu-3', 'stu-4']);
    expect(result.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 4,
      totalPages: 2,
    });
  });
});
