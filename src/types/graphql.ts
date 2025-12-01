/**
 * Helper types extracted from generated GraphQL types for easier usage
 */
import type { Person, Budget } from '../graphql/generated/types.js';

/**
 * Person type from GraphQL (non-nullable version)
 */
export type GraphQLPerson = NonNullable<Person>;

/**
 * Budget type from GraphQL (non-nullable version)
 */
export type GraphQLBudget = NonNullable<Budget>;

/**
 * Helper function to extract items from a collection response
 * @param collection Collection with optional items array
 * @returns Array of items or empty array if items is null/undefined
 */
export function extractItems<T>(
  collection: { items?: T[] | null | undefined }
): T[] {
  return (collection.items || []) as T[];
}

