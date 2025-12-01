import { CostlockerGraphQLClient } from './client.js';
import {
  PeopleDocument,
  type PeopleQuery,
  type PeopleQueryVariables,
} from './people.query.gql.js';
import {
  BudgetsDocument,
  type BudgetsQuery,
  type BudgetsQueryVariables,
} from './budgets.query.gql.js';

/**
 * GraphQL queries for Costlocker API
 */
export class CostlockerQueries {
  constructor(private client: CostlockerGraphQLClient) {}

  /**
   * Fetch all people from Costlocker
   */
  async getPeople(): Promise<PeopleQuery> {
    return this.client.request<PeopleQuery, PeopleQueryVariables>(
      PeopleDocument
    );
  }

  /**
   * Fetch all budgets from Costlocker
   */
  async getBudgets(): Promise<BudgetsQuery> {
    return this.client.request<BudgetsQuery, BudgetsQueryVariables>(
      BudgetsDocument
    );
  }
}


