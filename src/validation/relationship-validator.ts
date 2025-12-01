import type { GraphQLBudget } from '../types/graphql.js';
import type { ExcelTimeEntry } from '../types/excel.js';
import { MissingRelationshipError } from '../utils/errors.js';
import { normalizeName, normalizeEmail } from '../utils/string-utils.js';
import { BudgetValidator } from './budget-validator.js';

/**
 * Validates that relationships exist: budget -> activity -> person
 */
export class RelationshipValidator {
  /**
   * Validate relationships for all Excel entries
   * @param entries Excel time entries
   * @param budgets Costlocker budgets with their relationships
   * @throws MissingRelationshipError if any relationships are missing
   */
  static validate(entries: ExcelTimeEntry[], budgets: GraphQLBudget[]): void {
    const budgetMap = BudgetValidator.createBudgetMap(budgets);

    const missingRelationships: string[] = [];

    for (const entry of entries) {
      const budget = budgetMap.get(normalizeName(entry.budget));
      if (!budget) {
        // Budget validation should have caught this, but check anyway
        missingRelationships.push(
          `Budget "${entry.budget}" not found for entry`
        );
        continue;
      }

      // Find activity in this budget
      const activityBudget = budget.activityBudgets.find(
        (ab) => normalizeName(ab.activity.name) === normalizeName(entry.task)
      );

      if (!activityBudget) {
        missingRelationships.push(
          `Activity "${entry.task}" not found in budget "${entry.budget}"`
        );
        continue;
      }

      // Find person in this activity budget
      const peopleBudget = activityBudget.peopleBudgets.find(
        (pb) => normalizeEmail(pb.person.email) === normalizeEmail(entry.email)
      );

      if (!peopleBudget) {
        missingRelationships.push(
          `Person "${entry.email}" not found in activity "${entry.task}" of budget "${entry.budget}"`
        );
      }
    }

    if (missingRelationships.length > 0) {
      throw new MissingRelationshipError(missingRelationships);
    }
  }
}


