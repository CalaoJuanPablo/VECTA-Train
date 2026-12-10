import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

const DEFAULT_DATABASE_URL = 'postgresql://vecta:vecta@localhost:5433/vecta';

export const createDb = (connectionString = process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL) => {
  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });
  return { db, pool };
};

export type Database = ReturnType<typeof createDb>['db'];
