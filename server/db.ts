import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from "@shared/schema";

// Get database path from environment or use default
const dbPath = process.env.DATABASE_URL?.replace('file:', '') || './dev-database.sqlite';

// Create SQLite database connection
export const sqlite = new Database(dbPath);

// Enable WAL mode for better performance and concurrency
sqlite.pragma('journal_mode = WAL');

// Create Drizzle ORM instance with the SQLite database
export const db = drizzle(sqlite, { schema });

// Close database on process exit
process.on('exit', () => {
  sqlite.close();
});

process.on('SIGINT', () => {
  sqlite.close();
  process.exit(0);
});