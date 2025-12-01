/**
 * Utility functions for creating lookup maps from arrays
 * 
 * These generic functions eliminate code duplication when creating lookup maps
 * for efficient data access during validation and import processes.
 */

/**
 * Create a map from an array using a key extractor function
 * @param items Array of items to map
 * @param keyExtractor Function to extract key from item
 * @returns Map with extracted keys as keys and items as values
 */
export function createMapByKey<T>(
  items: T[],
  keyExtractor: (item: T) => string
): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    const key = keyExtractor(item);
    map.set(key, item);
  }
  return map;
}

/**
 * Create a map from an array where values are arrays (for one-to-many relationships)
 * @param items Array of items to map
 * @param keyExtractor Function to extract key from item
 * @param valueExtractor Function to extract value from item
 * @returns Map with extracted keys as keys and arrays of values as values
 */
export function createMapWithArray<T, V>(
  items: T[],
  keyExtractor: (item: T) => string,
  valueExtractor: (item: T) => V
): Map<string, V[]> {
  const map = new Map<string, V[]>();
  for (const item of items) {
    const key = keyExtractor(item);
    const existing = map.get(key) || [];
    existing.push(valueExtractor(item));
    map.set(key, existing);
  }
  return map;
}

