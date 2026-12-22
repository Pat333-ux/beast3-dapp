
/**
 * BEAST 3.0 — API Sorting
 *
 * Standardizes sorting parameters for API requests and
 * local application datasets.
 *
 * Security:
 * - Only approved fields may be sorted.
 * - Sort direction is explicitly validated.
 * - The backend must independently enforce sorting rules.
 */

export type SortDirection = "asc" | "desc";

export interface SortRule {
  field: string;
  direction: SortDirection;
}

export interface SortDefinition {
  field: string;
  defaultDirection?: SortDirection;
}

export interface SortValidationResult {
  valid: boolean;
  errors: string[];
  sort: SortRule[];
}

export interface SortOptions {
  allowedFields: SortDefinition[];
  maximumSortRules?: number;
}

const DEFAULT_MAXIMUM_SORT_RULES = 3;

export function validateSortRules(
  rules: SortRule[],
  options: SortOptions
): SortValidationResult {
  const errors: string[] = [];
  const validRules: SortRule[] = [];

  const maximumRules = Math.max(
    1,
    Math.floor(
      options.maximumSortRules ?? DEFAULT_MAXIMUM_SORT_RULES
    )
  );

  if (!Array.isArray(rules)) {
    return {
      valid: false,
      errors: ["Sort rules must be an array."],
      sort: []
    };
  }

  if (rules.length > maximumRules) {
    errors.push(
      `A maximum of ${maximumRules} sort rules is allowed.`
    );
  }

  const seenFields = new Set<string>();

  for (const rule of rules.slice(0, maximumRules)) {
    if (
      !rule ||
      typeof rule.field !== "string" ||
      rule.field.trim().length === 0
    ) {
      errors.push("Each sort rule requires a valid field.");
      continue;
    }

    const definition = options.allowedFields.find(
      (item) => item.field === rule.field
    );

    if (!definition) {
      errors.push(
        `Sorting by "${rule.field}" is not permitted.`
      );
      continue;
    }

    if (
      rule.direction !== "asc" &&
      rule.direction !== "desc"
    ) {
      errors.push(
        `Invalid sort direction for "${rule.field}".`
      );
      continue;
    }

    if (seenFields.has(rule.field)) {
      errors.push(
        `Duplicate sort field "${rule.field}".`
      );
      continue;
    }

    seenFields.add(rule.field);

    validRules.push({
      field: rule.field,
      direction: rule.direction
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    sort: errors.length === 0 ? validRules : []
  };
}

export function createSortRule(
  field: string,
  direction: SortDirection = "asc"
): SortRule {
  return {
    field,
    direction
  };
}

export function createDefaultSortRules(
  definitions: SortDefinition[]
): SortRule[] {
  return definitions.map((definition) => ({
    field: definition.field,
    direction: definition.defaultDirection ?? "asc"
  }));
}

export function sortArray<T>(
  items: readonly T[],
  rules: SortRule[]
): T[] {
  if (rules.length === 0) {
    return [...items];
  }

  return [...items].sort((left, right) => {
    for (const rule of rules) {
      const leftValue = getFieldValue(left, rule.field);
      const rightValue = getFieldValue(right, rule.field);

      const comparison = compareValues(
        leftValue,
        rightValue
      );

      if (comparison !== 0) {
        return rule.direction === "asc"
          ? comparison
          : -comparison;
      }
    }

    return 0;
  });
}

function getFieldValue(
  item: unknown,
  field: string
): unknown {
  if (
    typeof item !== "object" ||
    item === null ||
    !Object.prototype.hasOwnProperty.call(item, field)
  ) {
    return undefined;
  }

  return (item as Record<string, unknown>)[field];
}

function compareValues(
  left: unknown,
  right: unknown
): number {
  if (left === right) {
    return 0;
  }

  if (left === null || left === undefined) {
    return 1;
  }

  if (right === null || right === undefined) {
    return -1;
  }

  if (
    typeof left === "number" &&
    typeof right === "number"
  ) {
    return left - right;
  }

  if (
    typeof left === "boolean" &&
    typeof right === "boolean"
  ) {
    return Number(left) - Number(right);
  }

  return String(left).localeCompare(
    String(right),
    undefined,
    {
      numeric: true,
      sensitivity: "base"
    }
  );
}

export function removeSortRule(
  rules: SortRule[],
  field: string
): SortRule[] {
  return rules.filter((rule) => rule.field !== field);
}

export function clearSortRules(): SortRule[] {
  return [];
}
