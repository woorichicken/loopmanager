import { LinearClient } from '@linear/sdk';
import * as dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.LINEAR_API_KEY;

if (!apiKey) {
  console.error('LINEAR_API_KEY not found in environment variables');
  process.exit(1);
}

export const linearClient = new LinearClient({
  apiKey
});
