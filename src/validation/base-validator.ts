import { ValidationError } from '../utils/errors.js';

/**
 * Base validation utilities
 * 
 * Common validation patterns used across different validators to eliminate
 * code duplication and ensure consistent validation behavior.
 */

/**
 * Validate that all items from a set exist in a target set
 * @param sourceItems Set of items to validate
 * @param targetItems Set of valid items
 * @param itemNormalizer Optional function to normalize items before comparison
 * @returns Array of missing items
 */
export function findMissingItems(
  sourceItems: Set<string>,
  targetItems: Set<string>,
  itemNormalizer?: (item: string) => string
): string[] {
  const missing: string[] = [];
  const normalize = itemNormalizer || ((item: string) => item);

  for (const sourceItem of sourceItems) {
    const normalized = normalize(sourceItem);
    if (!targetItems.has(normalized)) {
      missing.push(sourceItem);
    }
  }

  return missing;
}

/**
 * Try to execute a validation function and collect errors
 * @param validationFn Function that may throw a ValidationError
 * @param errorCollector Array to collect errors into
 */
export function tryValidation(
  validationFn: () => void,
  errorCollector: ValidationError[]
): void {
  try {
    validationFn();
  } catch (error) {
    if (error instanceof ValidationError) {
      errorCollector.push(error);
    }
  }
}

