import argon2 from 'argon2';
import type { PasswordHasher } from '../domain/ports.ts';

export const createArgon2PasswordHasher = (): PasswordHasher => ({
  async hash(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  },
});
