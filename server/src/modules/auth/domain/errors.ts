export class EmailInUseError extends Error {
  constructor() {
    super('This email is already in use.');
    this.name = 'EmailInUseError';
  }
}

export class SignUpDisabledError extends Error {
  constructor() {
    super('Sign-ups are currently closed.');
    this.name = 'SignUpDisabledError';
  }
}
