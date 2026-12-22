
/**
 * BEAST 3.0 — API Pagination
 *
 * Standardizes paginated API requests and responses across the DApp.
 * Supports resident services, member records, governance proposals,
 * LUCR transactions, and administrative listings.
 *
 * Security:
 * - Pagination limits are normalized on the client.
 * - The backend must independently enforce all limits and permissions.
 * - Sensitive records must never be exposed through unrestricted listing.
 */

export interface PaginationRequest {
  page: number;
  pageSize: number;
}

export interface PaginationMetadata {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMetadata;
}

export interface PaginationOptions {
  defaultPageSize?: number;
  maximumPageSize?: number;
  minimumPage?: number;
}

const DEFAULT_PAGE_SIZE = 20;
const MAXIMUM_PAGE_SIZE = 100;
const MINIMUM_PAGE = 1;

export function normalizePagination(
  request: Partial<PaginationRequest>,
  options: PaginationOptions = {}
): PaginationRequest {
  const defaultPageSize = Math.max(
    1,
    Math.floor(options.defaultPageSize ?? DEFAULT_PAGE_SIZE)
  );

  const maximumPageSize = Math.max(
    defaultPageSize,
    Math.floor(options.maximumPageSize ?? MAXIMUM_PAGE_SIZE)
  );

  const minimumPage = Math.max(
    1,
    Math.floor(options.minimumPage ?? MINIMUM_PAGE)
  );

  const requestedPage = Number(request.page);
  const requestedPageSize = Number(request.pageSize);

  const page = Number.isFinite(requestedPage)
    ? Math.max(minimumPage, Math.floor(requestedPage))
    : minimumPage;

  const pageSize = Number.isFinite(requestedPageSize)
    ? Math.min(
        maximumPageSize,
        Math.max(1, Math.floor(requestedPageSize))
      )
    : defaultPageSize;

  return {
    page,
    pageSize
  };
}

export function createPaginationMetadata(
  request: PaginationRequest,
  totalItems: number
): PaginationMetadata {
  const page = Math.max(1, Math.floor(request.page));
  const pageSize = Math.max(1, Math.floor(request.pageSize));
  const safeTotalItems = Number.isFinite(totalItems)
    ? Math.max(0, Math.floor(totalItems))
    : 0;

  const totalPages = Math.ceil(safeTotalItems / pageSize);

  return {
    page,
    pageSize,
    totalItems: safeTotalItems,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  };
}

export function paginateArray<T>(
  items: readonly T[],
  request: PaginationRequest
): PaginatedResponse<T> {
  const page = Math.max(1, Math.floor(request.page));
  const pageSize = Math.max(1, Math.floor(request.pageSize));

  const totalItems = items.length;
  const startIndex = (page - 1) * pageSize;

  const pageItems = items.slice(
    startIndex,
    startIndex + pageSize
  );

  return {
    items: pageItems,
    pagination: createPaginationMetadata(
      { page, pageSize },
      totalItems
    )
  };
}

export function getPaginationOffset(
  request: PaginationRequest
): number {
  const page = Math.max(1, Math.floor(request.page));
  const pageSize = Math.max(1, Math.floor(request.pageSize));

  return (page - 1) * pageSize;
}

export function isValidPaginationMetadata(
  metadata: PaginationMetadata
): boolean {
  return (
    Number.isInteger(metadata.page) &&
    metadata.page >= 1 &&
    Number.isInteger(metadata.pageSize) &&
    metadata.pageSize >= 1 &&
    Number.isInteger(metadata.totalItems) &&
    metadata.totalItems >= 0 &&
    Number.isInteger(metadata.totalPages) &&
    metadata.totalPages >= 0 &&
    metadata.hasPreviousPage === (metadata.page > 1) &&
    metadata.hasNextPage === (metadata.page < metadata.totalPages)
  );
}

export function getNextPage(
  metadata: PaginationMetadata
): number | null {
  return metadata.hasNextPage
    ? metadata.page + 1
    : null;
}

export function getPreviousPage(
  metadata: PaginationMetadata
): number | null {
  return metadata.hasPreviousPage
    ? metadata.page - 1
    : null;
}
