/**
 * Environment variable validation
 * This ensures all required environment variables are set
 */

function getEnvVar(key: string, required = true): string | undefined {
  const value = process.env[key];

  if (!value && required) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

// Validate environment variables on startup
export function validateEnv() {
  const errors: string[] = [];

  // Check OpenAI API Key
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    errors.push('OPENAI_API_KEY is required');
  } else if (!openaiKey.startsWith('sk-')) {
    errors.push('OPENAI_API_KEY appears to be invalid (should start with "sk-")');
  }

  // Check Database URL
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    errors.push('DATABASE_URL is required');
  } else if (!databaseUrl.startsWith('postgresql://') && !databaseUrl.startsWith('postgres://')) {
    errors.push('DATABASE_URL must be a valid PostgreSQL connection string');
  }

  if (errors.length > 0) {
    console.error('❌ Environment validation failed:');
    errors.forEach((error) => console.error(`  - ${error}`));
    throw new Error('Environment validation failed. Please check your .env.local file.');
  }

  console.log('✅ Environment variables validated successfully');
}

export const env = {
  openaiApiKey: getEnvVar('OPENAI_API_KEY'),
  databaseUrl: getEnvVar('DATABASE_URL'),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
};
