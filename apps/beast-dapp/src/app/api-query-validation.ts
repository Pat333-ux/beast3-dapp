
/**
 * BEAST 3.0 — API Query Validation
 *
 * Performs complete client-side structural validation of
 * standardized API queries before they are submitted.
 *
 * Security:
 * - Validates filter fields and operators against allowlists.
 * - Validates sorting fields and directions.
 * - Enforces pagination and search limits.
 * - Backend validation remains mandatory.
 */

import type { ApiQuery } from "./api-query-builder";
import type { FilterDefinition } from "./api-filtering";
import { validateFilters } from "./api-filtering";
import type { SortDefinition } from "./api-sorting";
import { validateSortRules } from "./api-sorting";

export interface ApiQueryValidationOptions {
  allowedFilterFields: FilterDefinition[];
  allowedSortFields: SortDefinition[];
  maximumPageSize?: number;
  maximumSearchLength?: number;
  maximumFilters?: number;
  maximumSortRules?: number;
}

export interface ApiQueryValidationResult {
  valid: boolean;
  errors: string[];
}

const DEFAULT_MAXIMUM_PAGE_SIZE = 100;
const DEFAULT_MAXIMUM_SEARCH_LENGTH = 200;

export function validateApiQuery(
  query: ApiQuery,
  options: ApiQueryValidationOptions
): ApiQueryValidationResult {
  const errors: string[] = [];

  if (!query || typeof query !== "object") {
    return {
      valid: false,
      errors: ["A valid API query is required."]
    };
  }

  const maximumPageSize =
    options.maximumPageSize ?? DEFAULT_MAXIMUM_PAGE_SIZE;

  const maximumSearchLength =
    options.maximumSearchLength ??
    DEFAULT_MAXIMUM_SEARCH_LENGTH;

  if (
    !Number.isInteger(query.pagination?.page) ||
    query.pagination.page < 1
  ) {
    errors.push("Page must be a positive integer.");
  }

  if (
    !Number.isInteger(query.pagination?.pageSize) ||
    query.pagination.pageSize < 1 ||
    query.pagination.pageSize > maximumPageSize
  ) {
    errors.push("Page size is outside the permitted range.");
  }

  if (!Array.isArray(query.filters)) {
    errors.push("Filters must be an array.");
  } else {
    const filterResult = validateFilters(
      query.filters,
      {
        allowedFields: options.allowedFilterFields,
        maximumFilters: options.maximumFilters
      }
    );

    errors.push(...filterResult.errors);
  }

  if (!Array.isArray(query.sort)) {
    errors.push("Sort rules must be an array.");
  } else {
    const sortResult = validateSortRules(
      query.sort,
      {
        allowedFields: options.allowedSortFields,
        maximumSortRules: options.maximumSortRules
      }
    );

    errors.push(...sortResult.errors);
  }

  if (
    query.search !== undefined &&
    (
      typeof query.search !== "string" ||
      query.search.length > maximumSearchLength
    )
  ) {
    errors.push("Search text is invalid or too long.");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
