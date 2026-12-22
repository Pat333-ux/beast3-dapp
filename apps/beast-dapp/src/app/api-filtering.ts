
/**
 * BEAST 3.0 — API Filtering
 *
 * Defines reusable filtering types and utilities for API requests.
 * Supports resident services, member records, governance proposals,
 * LUCR activity, and administrative listings.
 *
 * Security:
 * - Only explicitly permitted filter fields should be accepted.
 * - The backend must independently validate every filter.
 * - Never use client-provided filters as authorization controls.
 */

export type FilterValue =
  | string
  | number
  | boolean
  | null;

export type FilterOperator =
  | "equals"
  | "contains"
  | "startsWith"
  | "greaterThan"
  | "lessThan"
  | "in"
  | "between";

export interface ApiFilter {
  field: string;
  operator: FilterOperator;
  value: FilterValue | FilterValue[];
}

export interface FilterDefinition {
  field: string;
  operators: FilterOperator[];
}

export interface FilterValidationResult {
  valid: boolean;
  errors: string[];
  filters: ApiFilter[];
}

export interface FilterOptions {
  allowedFields: FilterDefinition[];
  maximumFilters?: number;
}

const DEFAULT_MAXIMUM_FILTERS = 20;

export function validateFilters(
  filters: ApiFilter[],
  options: FilterOptions
): FilterValidationResult {
  const errors: string[] = [];
  const validFilters: ApiFilter[] = [];

  const maximumFilters = Math.max(
    1,
    Math.floor(
      options.maximumFilters ?? DEFAULT_MAXIMUM_FILTERS
    )
  );

  if (!Array.isArray(filters)) {
    return {
      valid: false,
      errors: ["Filters must be an array."],
      filters: []
    };
  }

  if (filters.length > maximumFilters) {
    errors.push(
      `A maximum of ${maximumFilters} filters is allowed.`
    );
  }

  for (const filter of filters.slice(0, maximumFilters)) {
    if (
      !filter ||
      typeof filter.field !== "string" ||
      filter.field.trim().length === 0
    ) {
      errors.push("Each filter must have a valid field.");
      continue;
    }

    const definition = options.allowedFields.find(
      (item) => item.field === filter.field
    );

    if (!definition) {
      errors.push(
        `Filtering by "${filter.field}" is not permitted.`
      );
      continue;
    }

    if (!definition.operators.includes(filter.operator)) {
      errors.push(
        `Operator "${filter.operator}" is not allowed for "${filter.field}".`
      );
      continue;
    }

    if (!isValidFilterValue(filter.value)) {
      errors.push(
        `Filter value for "${filter.field}" is invalid.`
      );
      continue;
    }

    validFilters.push({
      field: filter.field,
      operator: filter.operator,
      value: filter.value
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    filters: errors.length === 0 ? validFilters : []
  };
}

export function isValidFilterValue(
  value: unknown
): value is FilterValue | FilterValue[] {
  if (value === null) {
    return true;
  }

  if (Array.isArray(value)) {
    return (
      value.length > 0 &&
      value.every(isPrimitiveFilterValue)
    );
  }

  return isPrimitiveFilterValue(value);
}

function isPrimitiveFilterValue(
  value: unknown
): value is FilterValue {
  if (value === null) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  return typeof value === "boolean";
}

export function createEqualityFilter(
  field: string,
  value: FilterValue
): ApiFilter {
  return {
    field,
    operator: "equals",
    value
  };
}

export function createContainsFilter(
  field: string,
  value: string
): ApiFilter {
  return {
    field,
    operator: "contains",
    value
  };
}

export function createInFilter(
  field: string,
  values: FilterValue[]
): ApiFilter {
  return {
    field,
    operator: "in",
    value: values
  };
}

export function removeFilterByField(
  filters: ApiFilter[],
  field: string
): ApiFilter[] {
  return filters.filter(
    (filter) => filter.field !== field
  );
}

export function getFiltersByField(
  filters: ApiFilter[],
  field: string
): ApiFilter[] {
  return filters.filter(
    (filter) => filter.field === field
  );
}

export function clearFilters(): ApiFilter[] {
  return [];
}
