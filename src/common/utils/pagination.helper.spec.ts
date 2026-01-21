import {
  createPaginationMeta,
  createPaginatedResponse,
  calculateSkip,
} from './pagination.helper';

describe('Pagination Helper', () => {
  describe('createPaginationMeta', () => {
    it('should create correct metadata for first page', () => {
      const meta = createPaginationMeta(100, 1, 10);

      expect(meta.total).toBe(100);
      expect(meta.page).toBe(1);
      expect(meta.limit).toBe(10);
      expect(meta.totalPages).toBe(10);
      expect(meta.hasNextPage).toBe(true);
      expect(meta.hasPreviousPage).toBe(false);
    });

    it('should create correct metadata for middle page', () => {
      const meta = createPaginationMeta(100, 5, 10);

      expect(meta.total).toBe(100);
      expect(meta.page).toBe(5);
      expect(meta.limit).toBe(10);
      expect(meta.totalPages).toBe(10);
      expect(meta.hasNextPage).toBe(true);
      expect(meta.hasPreviousPage).toBe(true);
    });

    it('should create correct metadata for last page', () => {
      const meta = createPaginationMeta(100, 10, 10);

      expect(meta.total).toBe(100);
      expect(meta.page).toBe(10);
      expect(meta.limit).toBe(10);
      expect(meta.totalPages).toBe(10);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPreviousPage).toBe(true);
    });

    it('should handle partial last page', () => {
      const meta = createPaginationMeta(95, 10, 10);

      expect(meta.total).toBe(95);
      expect(meta.page).toBe(10);
      expect(meta.limit).toBe(10);
      expect(meta.totalPages).toBe(10);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPreviousPage).toBe(true);
    });

    it('should handle empty results', () => {
      const meta = createPaginationMeta(0, 1, 10);

      expect(meta.total).toBe(0);
      expect(meta.page).toBe(1);
      expect(meta.limit).toBe(10);
      expect(meta.totalPages).toBe(0);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPreviousPage).toBe(false);
    });

    it('should handle single page of results', () => {
      const meta = createPaginationMeta(5, 1, 10);

      expect(meta.total).toBe(5);
      expect(meta.page).toBe(1);
      expect(meta.limit).toBe(10);
      expect(meta.totalPages).toBe(1);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPreviousPage).toBe(false);
    });
  });

  describe('createPaginatedResponse', () => {
    it('should create paginated response with data and metadata', () => {
      const data = [{ id: 1 }, { id: 2 }, { id: 3 }];
      const response = createPaginatedResponse(data, 100, 1, 10);

      expect(response.data).toEqual(data);
      expect(response.meta.total).toBe(100);
      expect(response.meta.page).toBe(1);
      expect(response.meta.limit).toBe(10);
      expect(response.meta.totalPages).toBe(10);
    });

    it('should create paginated response with empty data', () => {
      const data: any[] = [];
      const response = createPaginatedResponse(data, 0, 1, 10);

      expect(response.data).toEqual([]);
      expect(response.meta.total).toBe(0);
      expect(response.meta.totalPages).toBe(0);
    });
  });

  describe('calculateSkip', () => {
    it('should calculate skip for first page', () => {
      const skip = calculateSkip(1, 10);
      expect(skip).toBe(0);
    });

    it('should calculate skip for second page', () => {
      const skip = calculateSkip(2, 10);
      expect(skip).toBe(10);
    });

    it('should calculate skip for third page', () => {
      const skip = calculateSkip(3, 10);
      expect(skip).toBe(20);
    });

    it('should calculate skip with different limit', () => {
      const skip = calculateSkip(5, 25);
      expect(skip).toBe(100);
    });

    it('should handle page 1 with any limit', () => {
      expect(calculateSkip(1, 5)).toBe(0);
      expect(calculateSkip(1, 50)).toBe(0);
      expect(calculateSkip(1, 100)).toBe(0);
    });
  });
});
