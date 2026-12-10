import type { users } from '../../../db/schema.ts';
import type { User } from '../domain/ports.ts';

type UserRow = typeof users.$inferSelect;

export const toUser = (row: UserRow): User => ({
  id: row.id,
  email: row.email,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});
