#!/usr/bin/env node

import { program } from 'commander';
import { ExcelParser } from './excel/parser.js';
import { CostlockerGraphQLClient } from './graphql/client.js';
import { CostlockerQueries } from './graphql/queries.js';
import { CostlockerMutations } from './graphql/mutations.js';
import {
  extractItems,
  type GraphQLBudget,
  type GraphQLPerson,
} from './types/graphql.js';
import { Validator } from './validation/validator.js';
import { Importer } from './import/importer.js';
import {
  AggregateValidationError,
  GraphQLError,
  ValidationError,
} from './utils/errors.js';

/**
 * Main CLI entry point
 */
async function main() {
  program
    .name('costlocker-import')
    .description('Import Excel time entries into Costlocker via GraphQL API')
    .version('1.0.0')
    .argument('<excel-file>', 'Path to Excel file to import')
    .action(async (excelFilePath: string) => {
      try {
        console.log('Starting Costlocker import process...\n');

        // Step 1: Parse Excel file
        console.log('📄 Parsing Excel file...');
        const excelData = ExcelParser.parse(excelFilePath);
        console.log(
          `   Found ${excelData.entries.length} time entries to import`
        );
        console.log(
          `   Unique budgets: ${excelData.uniqueBudgets.size}, ` +
            `people: ${excelData.uniqueEmails.size}, ` +
            `activities: ${excelData.uniqueTasks.size}\n`
        );

        // Step 2: Initialize GraphQL client
        console.log('🔌 Connecting to Costlocker API...');
        const client = new CostlockerGraphQLClient();
        const queries = new CostlockerQueries(client);
        const mutations = new CostlockerMutations(client);

        // Step 3: Fetch data from Costlocker
        console.log('📥 Fetching data from Costlocker...');
        const [budgetsResponse, peopleResponse] = await Promise.all([
          queries.getBudgets(),
          queries.getPeople(),
        ]);

        // Extract items from query responses
        const budgets = extractItems(budgetsResponse.budgets) as GraphQLBudget[];
        const people = extractItems(peopleResponse.people) as GraphQLPerson[];

        console.log(`   Found ${budgets.length} budgets`);
        console.log(`   Found ${people.length} people\n`);

        // Step 4: Validate data
        console.log('✅ Validating data...');
        try {
          Validator.validate(excelData, budgets, people);
          console.log('   All validations passed!\n');
        } catch (error) {
          if (error instanceof AggregateValidationError) {
            console.error('\n❌ Validation failed:\n');
            for (const validationError of error.errors) {
              console.error(`   ${validationError.message}`);
            }
            process.exit(1);
          } else if (error instanceof ValidationError) {
            console.error(`\n❌ Validation failed: ${error.message}`);
            process.exit(1);
          } else {
            throw error;
          }
        }

        // Step 5: Import data
        console.log('📤 Importing time entries...');
        const importer = new Importer(mutations);
        const importedCount = await importer.import(
          excelData.entries,
          budgets,
          people
        );

        console.log(
          `\n✅ Import completed successfully! ${importedCount} of ${excelData.entries.length} entries imported.`
        );
      } catch (error) {
        if (error instanceof ValidationError || error instanceof AggregateValidationError) {
          // Already handled above
          return;
        }

        if (error instanceof GraphQLError) {
          console.error(`\n❌ GraphQL API error: ${error.message}`);
          if (error.statusCode) {
            console.error(`   Status code: ${error.statusCode}`);
          }
          process.exit(1);
        }

        if (error instanceof Error) {
          console.error(`\n❌ Error: ${error.message}`);
          process.exit(1);
        }

        console.error(`\n❌ Unexpected error: ${String(error)}`);
        process.exit(1);
      }
    });

  program.parse();
}

// Run main function
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

