import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure WebSocket properly for Neon
neonConfig.webSocketConstructor = ws;

// Check if DATABASE_URL is available
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create connection pool with proper error handling
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 1, // Single connection to avoid WebSocket issues
  idleTimeoutMillis: 30000, // 30 seconds - shorter timeout
  connectionTimeoutMillis: 10000, // 10 seconds
});

// Add error handling for the pool
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err);
});

// Create Drizzle ORM instance with the pool
export const db = drizzle(pool, { schema });