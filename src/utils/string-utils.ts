/**
 * String normalization utilities
 * 
 * These functions provide consistent string normalization across the application,
 * ensuring that comparisons and lookups work correctly regardless of input formatting.
 */

/**
 * Normalize string: trim whitespace and convert to lowercase
 */
export function normalizeString(str: string): string {
  return str.trim().toLowerCase();
}

/**
 * Normalize email: trim whitespace and convert to lowercase
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Normalize name: trim whitespace only (preserves case)
 */
export function normalizeName(name: string): string {
  return name.trim();
}

