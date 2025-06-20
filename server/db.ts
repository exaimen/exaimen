import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure Neon database connection with WebSocket
neonConfig.webSocketConstructor = ws;

// Check if DATABASE_URL is available
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create connection pool with reduced limits to prevent connection exhaustion
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 2, // Reduced from 5 to prevent overwhelming Neon
  idleTimeoutMillis: 10000, // Reduced from 30s to 10s for faster cleanup
  connectionTimeoutMillis: 5000, // Connection timeout after 5 seconds
});

// Add error handling for the pool
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err);
});

// Create Drizzle ORM instance with the pool
export const db = drizzle(pool, { schema });