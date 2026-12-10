export type User = {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

export type SignUpInput = {
  email: string;
  password: string;
};

export type SignUpResult = {
  user: User;
  sessionToken: string;
};

// Driving (inbound) port
export type AuthService = {
  signUp(input: SignUpInput): Promise<SignUpResult>;
  getSessionUser(sessionToken: string | undefined): Promise<User | null>;
};

export type CreatePasswordAccountInput = {
  email: string;
  passwordHash: string;
  tokenHash: string;
  expiresAt: Date;
};

// Driven (outbound) ports
export type AuthRepository = {
  findUserByEmail(email: string): Promise<User | null>;
  createPasswordAccount(input: CreatePasswordAccountInput): Promise<User>;
  findUserBySessionTokenHash(tokenHash: string): Promise<User | null>;
};

export type PasswordHasher = {
  hash(password: string): Promise<string>;
};
