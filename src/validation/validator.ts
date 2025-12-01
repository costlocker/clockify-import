import type { GraphQLBudget, GraphQLPerson } from '../types/graphql.js';
import type { ParsedExcelData } from '../types/excel.js';
import { BudgetValidator } from './budget-validator.js';
import { PeopleValidator } from './people-validator.js';
import { ActivityValidator } from './activity-validator.js';
import { RelationshipValidator } from './relationship-validator.js';
import { AggregateValidationError, ValidationError } from '../utils/errors.js';
import { tryValidation } from './base-validator.js';

/**
 * Main validation orchestrator
 */
export class Validator {
  /**
   * Validate all Excel data against Costlocker data
   * @param excelData Parsed Excel data
   * @param budgets Costlocker budgets
   * @param people Costlocker people
   * @throws AggregateValidationError if any validations fail
   */
  static validate(
    excelData: ParsedExcelData,
    budgets: GraphQLBudget[],
    people: GraphQLPerson[]
  ): void {
    const errors: ValidationError[] = [];

    // 1. Validate budgets
    tryValidation(
      () => BudgetValidator.validate(excelData.uniqueBudgets, budgets),
      errors
    );

    // 2. Validate people
    tryValidation(
      () => PeopleValidator.validate(excelData.uniqueEmails, people),
      errors
    );

    // 3. Validate activities
    tryValidation(
      () => ActivityValidator.validate(excelData.uniqueTasks, budgets),
      errors
    );

    // 4. Validate relationships
    tryValidation(
      () => RelationshipValidator.validate(excelData.entries, budgets),
      errors
    );

    // If any errors occurred, throw aggregate error
    if (errors.length > 0) {
      throw new AggregateValidationError(errors);
    }
  }
}


