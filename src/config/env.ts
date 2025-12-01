import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

/**
 * Environment configuration
 */
export class EnvConfig {
  private static readonly API_URL = 'https://api.costlocker.com/graphql';

  /**
   * Get Costlocker API token from environment
   * @throws Error if token is not set
   */
  static getToken(): string {
    const token = process.env.COSTLOCKER_TOKEN;
    if (!token) {
      throw new Error(
        'COSTLOCKER_TOKEN is not set in environment variables. Please create a .env file with COSTLOCKER_TOKEN=your_token_here'
      );
    }
    return token;
  }

  /**
   * Get GraphQL API URL
   */
  static getApiUrl(): string {
    return this.API_URL;
  }

  /**
   * Get authorization header value
   */
  static getAuthHeader(): string {
    return `Static ${this.getToken()}`;
  }
}


