/**
 * Format a list of items for error messages
 */
function formatErrorList(items: string[]): string {
  return items.join(', ');
}

/**
 * Base error class for validation errors
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Error for missing budgets
 */
export class MissingBudgetError extends ValidationError {
  constructor(public readonly missingBudgets: string[]) {
    super(`Missing budgets: ${formatErrorList(missingBudgets)}`);
    this.name = 'MissingBudgetError';
  }
}

/**
 * Error for missing people
 */
export class MissingPeopleError extends ValidationError {
  constructor(public readonly missingEmails: string[]) {
    super(`Missing people: ${formatErrorList(missingEmails)}`);
    this.name = 'MissingPeopleError';
  }
}

/**
 * Error for missing activities
 */
export class MissingActivityError extends ValidationError {
  constructor(public readonly missingActivities: string[]) {
    super(`Missing activities: ${formatErrorList(missingActivities)}`);
    this.name = 'MissingActivityError';
  }
}

/**
 * Error for missing relationships
 */
export class MissingRelationshipError extends ValidationError {
  constructor(public readonly missingRelationships: string[]) {
    super(`Missing relationships: ${formatErrorList(missingRelationships)}`);
    this.name = 'MissingRelationshipError';
  }
}

/**
 * Aggregate validation errors
 */
export class AggregateValidationError extends Error {
  constructor(public readonly errors: ValidationError[]) {
    const messages = errors.map((e) => e.message).join('\n');
    super(`Validation failed with ${errors.length} error(s):\n${messages}`);
    this.name = 'AggregateValidationError';
  }
}

/**
 * GraphQL API error
 */
export class GraphQLError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly response?: unknown
  ) {
    super(message);
    this.name = 'GraphQLError';
  }
}


