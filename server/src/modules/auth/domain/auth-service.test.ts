import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createAuthService } from './auth-service.ts';
import { EmailInUseError, SignUpDisabledError } from './errors.ts';
import type { AuthRepository, CreatePasswordAccountInput, PasswordHasher, User } from './ports.ts';

type FakeRecord = {
  user: User;
  passwordHash: string;
  tokenHash: string;
  expiresAt: Date;
};

const createFakeRepository = () => {
  const records: FakeRecord[] = [];

  const repository: AuthRepository = {
    async findUserByEmail(email) {
      return records.find((record) => record.user.email === email)?.user ?? null;
    },

    async createPasswordAccount(input: CreatePasswordAccountInput) {
      const now = new Date();
      const user: User = {
        id: randomUUID(),
        email: input.email,
        createdAt: now,
        updatedAt: now,
      };
      records.push({
        user,
        passwordHash: input.passwordHash,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      });
      return user;
    },

    async findUserBySessionTokenHash(tokenHash) {
      return records.find((record) => record.tokenHash === tokenHash)?.user ?? null;
    },
  };

  return { repository, records };
};

const fakePasswordHasher: PasswordHasher = {
  async hash(password) {
    return `hashed:${password}`;
  },
};

describe('authService', () => {
  it('signUp creates a user, password identity, and hashed session for a new normalized email', async () => {
    const { repository, records } = createFakeRepository();
    const authService = createAuthService({ repository, passwordHasher: fakePasswordHasher });
    const before = Date.now();

    const result = await authService.signUp({
      email: '  New.Runner@Example.com ',
      password: 'correct horse battery staple',
    });

    expect(result.user.email).toBe('new.runner@example.com');
    expect(result.sessionToken).toEqual(expect.any(String));
    expect(result.sessionToken.length).toBeGreaterThan(0);
    expect(records).toHaveLength(1);
    expect(records[0]?.passwordHash).toBe('hashed:correct horse battery staple');
    expect(records[0]?.tokenHash).not.toBe(result.sessionToken);
    expect(records[0]?.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(records[0]?.expiresAt.getTime()).toBeGreaterThan(before);
  });

  it('signUp rejects an already-registered email with EmailInUseError', async () => {
    const { repository, records } = createFakeRepository();
    const authService = createAuthService({ repository, passwordHasher: fakePasswordHasher });

    await authService.signUp({
      email: 'runner@example.com',
      password: 'first-password',
    });

    await expect(
      authService.signUp({
        email: '  RUNNER@Example.com ',
        password: 'second-password',
      }),
    ).rejects.toBeInstanceOf(EmailInUseError);

    expect(records).toHaveLength(1);
  });

  it('signUp rejects with SignUpDisabledError without creating an account when sign-ups are closed', async () => {
    const { repository, records } = createFakeRepository();
    const authService = createAuthService({
      repository,
      passwordHasher: fakePasswordHasher,
      signUpEnabled: false,
    });

    await expect(
      authService.signUp({
        email: 'runner@example.com',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(SignUpDisabledError);

    expect(records).toHaveLength(0);
  });

  it('signUp allows an allowlisted email (case- and whitespace-insensitive) and rejects non-allowlisted emails when sign-ups are closed', async () => {
    const { repository, records } = createFakeRepository();
    const authService = createAuthService({
      repository,
      passwordHasher: fakePasswordHasher,
      signUpEnabled: false,
      signUpAllowedEmails: ['  Founder@Example.com '],
    });

    await expect(
      authService.signUp({
        email: 'stranger@example.com',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(SignUpDisabledError);

    expect(records).toHaveLength(0);

    const result = await authService.signUp({
      email: ' FOUNDER@example.com  ',
      password: 'password123',
    });

    expect(result.user.email).toBe('founder@example.com');
    expect(records).toHaveLength(1);
  });

  it('getSessionUser resolves the user for a valid session token and returns null when missing or unknown', async () => {
    const { repository } = createFakeRepository();
    const authService = createAuthService({ repository, passwordHasher: fakePasswordHasher });

    const { user, sessionToken } = await authService.signUp({
      email: 'runner@example.com',
      password: 'password123',
    });

    expect(await authService.getSessionUser(sessionToken)).toEqual(user);
    expect(await authService.getSessionUser(undefined)).toBeNull();
    expect(await authService.getSessionUser('unknown-token')).toBeNull();
  });
});
