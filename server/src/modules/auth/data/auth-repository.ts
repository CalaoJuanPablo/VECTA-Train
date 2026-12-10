import { and, eq, gt } from 'drizzle-orm';
import type { Database } from '../../../db/index.ts';
import { sessions, userIdentities, users } from '../../../db/schema.ts';
import { EmailInUseError } from '../domain/errors.ts';
import type { AuthRepository, CreatePasswordAccountInput, User } from '../domain/ports.ts';
import { toUser } from './mappers.ts';

const PG_UNIQUE_VIOLATION = '23505';

const isUniqueViolation = (err: unknown): boolean => {
  if (typeof err !== 'object' || err === null) return false;
  if ('code' in err && err.code === PG_UNIQUE_VIOLATION) return true;
  if ('cause' in err) return isUniqueViolation(err.cause);
  return false;
};

export const createAuthRepository = (db: Database): AuthRepository => ({
  async findUserByEmail(email: string): Promise<User | null> {
    const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return row ? toUser(row) : null;
  },

  async createPasswordAccount(input: CreatePasswordAccountInput): Promise<User> {
    try {
      const userRow = await db.transaction(async (tx) => {
        const [created] = await tx.insert(users).values({ email: input.email }).returning();
        if (!created) {
          throw new Error('Failed to create user.');
        }

        await tx.insert(userIdentities).values({
          userId: created.id,
          provider: 'password',
          providerUserId: null,
          passwordHash: input.passwordHash,
        });

        await tx.insert(sessions).values({
          userId: created.id,
          tokenHash: input.tokenHash,
          expiresAt: input.expiresAt,
        });

        return created;
      });

      return toUser(userRow);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new EmailInUseError();
      }
      throw err;
    }
  },

  async findUserBySessionTokenHash(tokenHash: string): Promise<User | null> {
    const [row] = await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())))
      .limit(1);

    return row ? toUser(row.user) : null;
  },
});
