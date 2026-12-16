import { createHash, randomBytes } from 'node:crypto';
import { EmailInUseError, SignUpDisabledError } from './errors.ts';
import type { AuthRepository, AuthService, PasswordHasher } from './ports.ts';

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export const createAuthService = (deps: {
  repository: AuthRepository;
  passwordHasher: PasswordHasher;
  signUpEnabled?: boolean;
  signUpAllowedEmails?: readonly string[];
}): AuthService => {
  const allowedEmails = new Set(
    (deps.signUpAllowedEmails ?? []).map(normalizeEmail).filter(Boolean),
  );

  return {
    async signUp(input) {
      const email = normalizeEmail(input.email);
      if (deps.signUpEnabled === false && !allowedEmails.has(email)) {
        throw new SignUpDisabledError();
      }

      const existing = await deps.repository.findUserByEmail(email);
      if (existing) throw new EmailInUseError();

      const passwordHash = await deps.passwordHasher.hash(input.password);
      const sessionToken = randomBytes(32).toString('base64url');

      const user = await deps.repository.createPasswordAccount({
        email,
        passwordHash,
        tokenHash: hashToken(sessionToken),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      });

      return { user, sessionToken };
    },

    async getSessionUser(sessionToken) {
      if (!sessionToken) return null;
      return deps.repository.findUserBySessionTokenHash(hashToken(sessionToken));
    },
  };
};
