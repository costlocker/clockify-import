import type { GraphQLBudget } from '../types/graphql.js';
import { MissingBudgetError } from '../utils/errors.js';
import { normalizeName } from '../utils/string-utils.js';
import { findMissingItems } from './base-validator.js';
import { createMapByKey } from './map-utils.js';

/**
 * Validates that all budgets from Excel exist in Costlocker
 */
export class BudgetValidator {
  /**
   * Validate budgets
   * @param excelBudgets Set of budget names from Excel
   * @param costlockerBudgets Array of budgets from Costlocker
   * @throws MissingBudgetError if any budgets are missing
   */
  static validate(
    excelBudgets: Set<string>,
    costlockerBudgets: GraphQLBudget[]
  ): void {
    const costlockerBudgetNames = new Set(
      costlockerBudgets.map((b) => normalizeName(b.name))
    );

    const missingBudgets = findMissingItems(
      excelBudgets,
      costlockerBudgetNames,
      normalizeName
    );

    if (missingBudgets.length > 0) {
      throw new MissingBudgetError(missingBudgets);
    }
  }

  /**
   * Create a map of budget name to budget object for quick lookup
   */
  static createBudgetMap(budgets: GraphQLBudget[]): Map<string, GraphQLBudget> {
    return createMapByKey(budgets, (budget) => normalizeName(budget.name));
  }
}


