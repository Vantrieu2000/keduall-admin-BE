import { PaginationMeta, PaginatedResponse, QueryDto } from '../dto/pagination.dto';
import { Model } from 'mongoose';

/**
 * Helper function to create pagination metadata
 * @param total Total number of items
 * @param page Current page number
 * @param limit Items per page
 * @returns PaginationMeta object
 */
export function createPaginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMeta {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPreviousPage = page > 1;

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  };
}

/**
 * Helper function to create a paginated response
 * @param data Array of data items
 * @param total Total number of items
 * @param page Current page number
 * @param limit Items per page
 * @returns PaginatedResponse object
 */
export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResponse<T> {
  const meta = createPaginationMeta(total, page, limit);
  return new PaginatedResponse(data, meta);
}

/**
 * Calculate skip value for database queries
 * @param page Current page number (1-indexed)
 * @param limit Items per page
 * @returns Number of items to skip
 */
export function calculateSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}

/**
 * Helper function to paginate a Mongoose query
 * @param model Mongoose model
 * @param filter Query filter
 * @param query Pagination and sort parameters
 * @returns Paginated response
 */
export async function paginateQuery<T>(
  model: Model<T>,
  filter: any,
  query: QueryDto,
): Promise<PaginatedResponse<T>> {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = calculateSkip(page, limit);

  // Merge base filter with query filter if provided
  let finalFilter = { ...filter };
  if (query.filter) {
    try {
      const parsedFilter = JSON.parse(query.filter);
      finalFilter = { ...finalFilter, ...parsedFilter };
    } catch (error) {
      // If filter parsing fails, ignore it and use base filter
    }
  }

  // Build sort object
  const sort: any = {};
  if (query.sortBy) {
    sort[query.sortBy] = query.sortOrder === 'desc' ? -1 : 1;
  } else {
    sort.createdAt = -1; // Default sort by createdAt descending
  }

  // Execute query with pagination
  const [data, total] = await Promise.all([
    model.find(finalFilter).sort(sort).skip(skip).limit(limit).lean().exec(),
    model.countDocuments(finalFilter).exec(),
  ]);

  return createPaginatedResponse(data as any[], total, page, limit);
}
