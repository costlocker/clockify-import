import { GraphQLClient } from 'graphql-request';
import type { TypedDocumentNode } from '@graphql-typed-document-node/core';
import { EnvConfig } from '../config/env.js';
import { GraphQLError } from '../utils/errors.js';

/**
 * GraphQL client for Costlocker API
 */
export class CostlockerGraphQLClient {
  private client: GraphQLClient;

  constructor() {
    this.client = new GraphQLClient(EnvConfig.getApiUrl(), {
      headers: {
        Authorization: EnvConfig.getAuthHeader(),
      },
    });
  }

  /**
   * Execute a GraphQL query or mutation
   * Note: graphql-request has complex type constraints for TypedDocumentNode,
   * so we use type assertions to work around them while maintaining runtime safety.
   */
  async request<TResult, TVariables = Record<string, unknown>>(
    document: TypedDocumentNode<TResult, TVariables> | string,
    variables?: TVariables
  ): Promise<TResult> {
    try {
      // graphql-request supports TypedDocumentNode but the type system
      // doesn't properly handle the complex generic constraints.
      // The runtime behavior is correct, so we use type assertions here.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return await this.client.request<TResult, any>(
        document as any,
        variables as any
      );
    } catch (error) {
      if (error instanceof Error) {
        // Try to extract more information from the error
        const statusCode = (error as { response?: { status?: number } })
          .response?.status;
        throw new GraphQLError(
          `GraphQL request failed: ${error.message}`,
          statusCode,
          error
        );
      }
      throw new GraphQLError(`GraphQL request failed: ${String(error)}`);
    }
  }
}


