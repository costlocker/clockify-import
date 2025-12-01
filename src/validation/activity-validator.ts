import type { GraphQLBudget } from '../types/graphql.js';
import { MissingActivityError } from '../utils/errors.js';
import { normalizeName } from '../utils/string-utils.js';
import { findMissingItems } from './base-validator.js';
import { createMapWithArray } from './map-utils.js';

/**
 * Validates that all activities (tasks) from Excel exist in Costlocker budgets
 */
export class ActivityValidator {
  /**
   * Extract all unique activity names from budgets
   */
  private static extractActivities(budgets: GraphQLBudget[]): Set<string> {
    const activities = new Set<string>();
    for (const budget of budgets) {
      for (const activityBudget of budget.activityBudgets) {
        activities.add(normalizeName(activityBudget.activity.name));
      }
    }
    return activities;
  }

  /**
   * Validate activities
   * @param excelTasks Set of task/activity names from Excel
   * @param costlockerBudgets Array of budgets from Costlocker
   * @throws MissingActivityError if any activities are missing
   */
  static validate(
    excelTasks: Set<string>,
    costlockerBudgets: GraphQLBudget[]
  ): void {
    const costlockerActivities = this.extractActivities(costlockerBudgets);

    const missingActivities = findMissingItems(
      excelTasks,
      costlockerActivities,
      normalizeName
    );

    if (missingActivities.length > 0) {
      throw new MissingActivityError(missingActivities);
    }
  }

  /**
   * Create a map of activity name to activity object for quick lookup
   * Note: Activities can exist in multiple budgets, so we store arrays
   */
  static createActivityMap(
    budgets: GraphQLBudget[]
  ): Map<string, Array<{ activityId: number; budgetId: number }>> {
    const items: Array<{
      key: string;
      value: { activityId: number; budgetId: number };
    }> = [];

    for (const budget of budgets) {
      for (const activityBudget of budget.activityBudgets) {
        items.push({
          key: normalizeName(activityBudget.activity.name),
          value: {
            activityId: activityBudget.activity.id,
            budgetId: budget.id,
          },
        });
      }
    }

    return createMapWithArray(
      items,
      (item) => item.key,
      (item) => item.value
    );
  }
}


