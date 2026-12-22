
/**
 * BEAST 3.0 — API Query Builder
 *
 * Combines pagination, filtering, and sorting into a
 * standardized API query structure.
 *
 * This builder prepares client requests only. The backend
 * remains responsible for validation, authorization, and
 * safe database query execution.
 */

import type { PaginationRequest } from "./api-pagination";
import type { ApiFilter } from "./api-filtering";
import type { SortRule } from "./api-sorting";

export interface ApiQuery {
  pagination: PaginationRequest;
  filters: ApiFilter[];
  sort: SortRule[];
  search?: string;
}

export interface ApiQueryOptions {
  maximumFilters?: number;
  maximumSortRules?: number;
  maximumSearchLength?: number;
}

const DEFAULT_MAXIMUM_FILTERS = 20;
const DEFAULT_MAXIMUM_SORT_RULES = 3;
const DEFAULT_MAXIMUM_SEARCH_LENGTH = 200;

export class ApiQueryBuilder {
  private pagination: PaginationRequest = {
    page: 1,
    pageSize: 20
  };

  private filters: ApiFilter[] = [];
  private sort: SortRule[] = [];
  private search?: string;

  constructor(
    private readonly options: ApiQueryOptions = {}
  ) {}

  setPagination(
    pagination: Partial<PaginationRequest>
  ): this {
    const page = Number(pagination.page);
    const pageSize = Number(pagination.pageSize);

    this.pagination = {
      page: Number.isFinite(page)
        ? Math.max(1, Math.floor(page))
        : 1,
      pageSize: Number.isFinite(pageSize)
        ? Math.min(
            100,
            Math.max(1, Math.floor(pageSize))
          )
        : 20
    };

    return this;
  }

  setFilters(filters: ApiFilter[]): this {
    const maximum = Math.max(
      1,
      Math.floor(
        this.options.maximumFilters ??
          DEFAULT_MAXIMUM_FILTERS
      )
    );

    this.filters = filters
      .slice(0, maximum)
      .map((filter) => ({
        field: filter.field,
        operator: filter.operator,
        value: Array.isArray(filter.value)
          ? [...filter.value]
          : filter.value
      }));

    return this;
  }

  addFilter(filter: ApiFilter): this {
    const maximum = Math.max(
      1,
      Math.floor(
        this.options.maximumFilters ??
          DEFAULT_MAXIMUM_FILTERS
      )
    );

    if (this.filters.length < maximum) {
      this.filters.push({
        ...filter,
        value: Array.isArray(filter.value)
          ? [...filter.value]
          : filter.value
      });
    }

    return this;
  }

  setSorting(sort: SortRule[]): this {
    const maximum = Math.max(
      1,
      Math.floor(
        this.options.maximumSortRules ??
          DEFAULT_MAXIMUM_SORT_RULES
      )
    );

    this.sort = sort
      .slice(0, maximum)
      .map((rule) => ({ ...rule }));

    return this;
  }

  setSearch(search: string): this {
    const maximum = Math.max(
      1,
      Math.floor(
        this.options.maximumSearchLength ??
          DEFAULT_MAXIMUM_SEARCH_LENGTH
      )
    );

    const normalized = search.trim();

    this.search = normalized
      ? normalized.slice(0, maximum)
      : undefined;

    return this;
  }

  clearFilters(): this {
    this.filters = [];
    return this;
  }

  clearSorting(): this {
    this.sort = [];
    return this;
  }

  clearSearch(): this {
    this.search = undefined;
    return this;
  }

  reset(): this {
    this.pagination = {
      page: 1,
      pageSize: 20
    };

    this.filters = [];
    this.sort = [];
    this.search = undefined;

    return this;
  }

  build(): ApiQuery {
    return {
      pagination: { ...this.pagination },
      filters: this.filters.map((filter) => ({
        ...filter,
        value: Array.isArray(filter.value)
          ? [...filter.value]
          : filter.value
      })),
      sort: this.sort.map((rule) => ({ ...rule })),
      ...(this.search ? { search: this.search } : {})
    };
  }
}

export function createApiQuery(
  options: ApiQueryOptions = {}
): ApiQueryBuilder {
  return new ApiQueryBuilder(options);
}
