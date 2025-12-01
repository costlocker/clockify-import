import type { GraphQLBudget, GraphQLPerson } from '../types/graphql.js';
import type { CreateTimeEntryInput } from '../graphql/generated/types.js';
import type { ExcelTimeEntry } from '../types/excel.js';
import { CostlockerMutations } from '../graphql/mutations.js';
import { BudgetValidator } from '../validation/budget-validator.js';
import { PeopleValidator } from '../validation/people-validator.js';
import { ActivityValidator } from '../validation/activity-validator.js';
import { parseDateTime, parseDuration } from '../utils/date-utils.js';
import { normalizeName, normalizeEmail } from '../utils/string-utils.js';

/**
 * Imports time entries from Excel to Costlocker
 */
export class Importer {
  constructor(private mutations: CostlockerMutations) {}

  /**
   * Import all time entries
   * @param entries Excel time entries
   * @param budgets Costlocker budgets
   * @param people Costlocker people
   * @returns Number of successfully imported entries
   */
  async import(
    entries: ExcelTimeEntry[],
    budgets: GraphQLBudget[],
    people: GraphQLPerson[]
  ): Promise<number> {
    // Create lookup maps for efficient access
    const budgetMap = BudgetValidator.createBudgetMap(budgets);
    const peopleMap = PeopleValidator.createPeopleMap(people);
    const activityMap = ActivityValidator.createActivityMap(budgets);

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      try {
        const input = this.transformEntryToInput(
          entry,
          budgetMap,
          peopleMap,
          activityMap
        );

        await this.mutations.createTimeEntry([input]);
        successCount++;
      } catch (error) {
        errorCount++;
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        console.error(
          `Failed to import entry ${i + 1} (${entry.budget}, ${entry.task}, ${entry.email}): ${errorMessage}`
        );
      }
    }

    if (errorCount > 0) {
      console.warn(
        `Import completed with ${errorCount} error(s) out of ${entries.length} total entries`
      );
    }

    return successCount;
  }

  /**
   * Transform Excel entry to GraphQL mutation input
   */
  private transformEntryToInput(
    entry: ExcelTimeEntry,
    budgetMap: Map<string, GraphQLBudget>,
    peopleMap: Map<string, GraphQLPerson>,
    activityMap: Map<string, Array<{ activityId: number; budgetId: number }>>
  ): CreateTimeEntryInput {
    // Find budget
    const budget = this.findBudget(entry.budget, budgetMap);

    // Find activity in this budget
    const activityOption = this.findActivity(
      entry.task,
      entry.budget,
      budget.id,
      activityMap
    );

    // Find person
    const person = this.findPerson(entry.email, peopleMap);

    // Parse date and time
    const date = parseDateTime(entry.startDate, entry.startTime);
    const durationMinutes = parseDuration(entry.duration);

    // Convert duration from minutes to seconds (API expects seconds as Float)
    const durationSeconds = durationMinutes * 60;

    return {
      assignmentKey: {
        personId: person.id,
        taskKey: {
          activityId: activityOption.activityId,
          budgetId: budget.id,
        },
      },
      startAt: date.toISOString(), // ISO 8601 datetime string
      duration: durationSeconds, // Duration in seconds as Float
      description: entry.description || undefined, // Description from column C (optional)
    };
  }

  /**
   * Find budget by name
   */
  private findBudget(
    budgetName: string,
    budgetMap: Map<string, GraphQLBudget>
  ): GraphQLBudget {
    const budget = budgetMap.get(normalizeName(budgetName));
    if (!budget) {
      throw new Error(`Budget not found: ${budgetName}`);
    }
    return budget;
  }

  /**
   * Find activity by name in a specific budget
   */
  private findActivity(
    activityName: string,
    budgetName: string,
    budgetId: number,
    activityMap: Map<string, Array<{ activityId: number; budgetId: number }>>
  ): { activityId: number; budgetId: number } {
    const activityOptions = activityMap.get(normalizeName(activityName));
    if (!activityOptions) {
      throw new Error(`Activity not found: ${activityName}`);
    }

    const activityOption = activityOptions.find(
      (opt) => opt.budgetId === budgetId
    );
    if (!activityOption) {
      throw new Error(
        `Activity "${activityName}" not found in budget "${budgetName}"`
      );
    }
    return activityOption;
  }

  /**
   * Find person by email
   */
  private findPerson(
    email: string,
    peopleMap: Map<string, GraphQLPerson>
  ): GraphQLPerson {
    const person = peopleMap.get(normalizeEmail(email));
    if (!person) {
      throw new Error(`Person not found: ${email}`);
    }
    return person;
  }
}

