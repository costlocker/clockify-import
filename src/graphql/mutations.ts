import { CostlockerGraphQLClient } from './client.js';
import {
  CreateTimeEntryDocument,
  type CreateTimeEntryMutation,
  type CreateTimeEntryMutationVariables,
} from './mutations.gql.js';
import type { CreateTimeEntryInput } from './generated/types.js';

/**
 * GraphQL mutations for Costlocker API
 */
export class CostlockerMutations {
  constructor(private client: CostlockerGraphQLClient) {}

  /**
   * Create a time entry in Costlocker
   */
  async createTimeEntry(
    input: CreateTimeEntryInput[]
  ): Promise<CreateTimeEntryMutation> {
    const variables: CreateTimeEntryMutationVariables = { input };
    return this.client.request<
      CreateTimeEntryMutation,
      CreateTimeEntryMutationVariables
    >(CreateTimeEntryDocument, variables);
  }
}


