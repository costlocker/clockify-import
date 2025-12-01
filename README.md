# Costlocker Excel Import Tool

CLI tool to import time entries from Excel files into Costlocker via GraphQL API.

## Features

- Validates budgets, people, activities, and their relationships before import
- Parses Excel files with time entry data
- Imports time entries with date, time, and duration information
- Comprehensive error handling and validation

## Prerequisites

- Node.js 18+ 
- Costlocker API token

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the project root:
```
COSTLOCKER_TOKEN=your_token_here
```

## Usage

```bash
npm start <path-to-excel-file>
```

Or using the compiled version:
```bash
npm run build
node dist/index.js <path-to-excel-file>
```

## Excel File Format

The Excel file must have the following columns:
- **Column A**: Budget name
- **Column C**: Description (optional, will be used as time entry description)
- **Column D**: Task/Activity name
- **Column H**: Email address
- **Column K**: Start Date
- **Column L**: Start Time
- **Column P**: Duration

The first row should contain headers and will be skipped.

### Date/Time Formats

- **Date (Column K)**: Supports Excel serial dates or ISO date strings (YYYY-MM-DD)
- **Time (Column L)**: Supports formats like "09:30", "9:30 AM", "21:30"
- **Duration (Column P)**: Supports formats like "1:30" (hours:minutes), "90" (minutes), "1.5" (decimal hours)

## Validation Process

The tool performs the following validations before importing:

1. **Budget Validation**: Checks that all budgets from Excel exist in Costlocker
2. **People Validation**: Checks that all email addresses from Excel exist in Costlocker
3. **Activity Validation**: Checks that all activities/tasks from Excel exist in Costlocker
4. **Relationship Validation**: Checks that the relationship budget → activity → person exists in Costlocker

If any validation fails, the import is aborted and all errors are displayed.

## GraphQL API

The tool connects to `https://api.costlocker.com/graphql` and uses:
- `query people` - to fetch all people
- `query budgets` - to fetch all budgets with their relationships
- `mutation createTimeEntry` - to create time entries

Authentication is done via `Authorization: Static ${TOKEN}` header.

## Development

```bash
# Run in development mode with watch
npm run dev

# Build the project
npm run build

# Generate GraphQL types from API schema
npm run codegen

# Generate GraphQL types in watch mode (auto-regenerate on changes)
npm run codegen:watch
```

### GraphQL Code Generation

This project uses [GraphQL Code Generator](https://the-guild.dev/graphql/codegen) to automatically generate TypeScript types from the Costlocker GraphQL API schema. This ensures type safety and that all queries and mutations match the API.

**Generated files:**
- `src/graphql/generated/types.ts` - TypeScript types for all GraphQL schema types
- `src/graphql/generated/introspection.json` - GraphQL schema introspection
- `src/graphql/*.gql.ts` - TypeScript files with typed GraphQL operations (generated from `.graphql` files)

**GraphQL operation files:**
- `src/graphql/people.query.graphql` - Query to fetch people
- `src/graphql/budgets.query.graphql` - Query to fetch budgets
- `src/graphql/mutations.graphql` - GraphQL mutations

The `.gql.ts` files are automatically generated and contain typed DocumentNode objects that can be imported directly as TypeScript modules, ensuring type safety for all GraphQL operations.

Before running codegen, make sure you have:
1. Set up your `.env` file with `COSTLOCKER_TOKEN`
2. Installed all dependencies (`npm install`)

The codegen script automatically loads environment variables from `.env` and uses them to authenticate with the Costlocker API for schema introspection.

## Error Handling

The tool provides detailed error messages for:
- Missing budgets
- Missing people (by email)
- Missing activities
- Missing relationships
- GraphQL API errors
- Excel parsing errors

