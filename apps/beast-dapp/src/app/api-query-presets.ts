
/**
 * BEAST 3.0 — API Query Presets
 *
 * Provides reusable, predefined query configurations for
 * common BEAST 3.0 application modules.
 *
 * Presets standardize pagination, filtering, and sorting.
 * They do not grant access to any records or services.
 */

import type { ApiQuery } from "./api-query-builder";
import type { ApiFilter } from "./api-filtering";
import type { SortRule } from "./api-sorting";

export type QueryPresetName =
  | "resident-applications"
  | "member-directory"
  | "governance-proposals"
  | "lucr-transactions"
  | "administrative-audit";

export interface QueryPreset {
  name: QueryPresetName;
  description: string;
  query: ApiQuery;
}

function createPreset(
  name: QueryPresetName,
  description: string,
  filters: ApiFilter[],
  sort: SortRule[],
  pageSize = 20
): QueryPreset {
  return {
    name,
    description,
    query: {
      pagination: {
        page: 1,
        pageSize
      },
      filters,
      sort
    }
  };
}

export const API_QUERY_PRESETS: Record<
  QueryPresetName,
  QueryPreset
> = {
  "resident-applications": createPreset(
    "resident-applications",
    "Default listing configuration for authorized resident applications.",
    [],
    [
      {
        field: "submittedAt",
        direction: "desc"
      }
    ]
  ),

  "member-directory": createPreset(
    "member-directory",
    "Default listing configuration for authorized member records.",
    [],
    [
      {
        field: "createdAt",
        direction: "desc"
      }
    ]
  ),

  "governance-proposals": createPreset(
    "governance-proposals",
    "Default listing configuration for governance proposals.",
    [],
    [
      {
        field: "createdAt",
        direction: "desc"
      }
    ]
  ),

  "lucr-transactions": createPreset(
    "lucr-transactions",
    "Default listing configuration for LUCR transaction records.",
    [],
    [
      {
        field: "timestamp",
        direction: "desc"
      }
    ]
  ),

  "administrative-audit": createPreset(
    "administrative-audit",
    "Default listing configuration for authorized audit records.",
    [],
    [
      {
        field: "timestamp",
        direction: "desc"
      }
    ],
    50
  )
};

export function getQueryPreset(
  name: QueryPresetName
): QueryPreset {
  const preset = API_QUERY_PRESETS[name];

  return {
    ...preset,
    query: {
      pagination: { ...preset.query.pagination },
      filters: preset.query.filters.map((filter) => ({
        ...filter,
        value: Array.isArray(filter.value)
          ? [...filter.value]
          : filter.value
      })),
      sort: preset.query.sort.map((rule) => ({ ...rule }))
    }
  };
}

export function createQueryFromPreset(
  name: QueryPresetName,
  overrides: Partial<ApiQuery> = {}
): ApiQuery {
  const preset = getQueryPreset(name);

  return {
    pagination: {
      ...preset.query.pagination,
      ...overrides.pagination
    },
    filters: overrides.filters
      ? [...overrides.filters]
      : preset.query.filters,
    sort: overrides.sort
      ? [...overrides.sort]
      : preset.query.sort,
    ...(overrides.search
      ? { search: overrides.search }
      : {})
  };
}

export function listQueryPresets(): QueryPresetName[] {
  return Object.keys(API_QUERY_PRESETS) as QueryPresetName[];
}
