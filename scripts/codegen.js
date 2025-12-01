#!/usr/bin/env node

import dotenv from 'dotenv';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
dotenv.config();

// Get the project root directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

// Set environment variables for codegen
const apiUrl = process.env.COSTLOCKER_API_URL || 'https://api.costlocker.com/graphql';
const token = process.env.COSTLOCKER_TOKEN;

if (!token) {
  console.error('Error: COSTLOCKER_TOKEN is not set in environment variables.');
  console.error('Please create a .env file with COSTLOCKER_TOKEN=your_token_here');
  process.exit(1);
}

const authHeader = `Static ${token}`;

// Set environment variables for codegen
process.env.COSTLOCKER_API_URL = apiUrl;
process.env.COSTLOCKER_AUTH_HEADER = authHeader;

// Check if watch mode is requested
const watchMode = process.argv.includes('--watch');
const command = watchMode
  ? 'graphql-codegen --config codegen.yml --watch'
  : 'graphql-codegen --config codegen.yml';

// Run codegen
try {
  execSync(command, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
  });
} catch (error) {
  console.error('Codegen failed:', error.message);
  process.exit(1);
}

