import { useMutation, useQueryClient } from '@tanstack/react-query';
import { trpc } from '@vecta/client/utils/trpc';
import { type SubmitEvent, useId, useState } from 'react';
import { useNavigate } from 'react-router';
import s from './SignUpPage.module.css';

export const SignUpPage = () => {
  const emailId = useId();
  const passwordId = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signUp = useMutation(
    trpc.auth.signUp.mutationOptions({
      onSuccess(data) {
        queryClient.setQueryData(trpc.auth.me.queryKey(), data.user);
        navigate('/', { replace: true });
      },
    }),
  );

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    signUp.mutate({ email, password });
  };

  return (
    <main className={s.root}>
      <section className={s.card}>
        <header className={s.header}>
          <p className={s.wordmark}>
            VECTA·<span className={s.wordmarkAccent}>TRAIN</span>
          </p>
          <h1 className={s.title}>Create your account</h1>
          <p className={s.subtitle}>Start tracking your training load with VECTA Train.</p>
        </header>

        <form className={s.form} onSubmit={handleSubmit}>
          <div className={s.fieldGroup}>
            <label className={s.label} htmlFor={emailId}>
              Email
            </label>
            <input
              id={emailId}
              className={s.input}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="runner@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className={s.fieldGroup}>
            <label className={s.label} htmlFor={passwordId}>
              Password
            </label>
            <input
              id={passwordId}
              className={s.input}
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {signUp.error && (
            <p className={s.error} role="alert">
              {signUp.error.message}
            </p>
          )}

          <button className={s.submit} type="submit" disabled={signUp.isPending}>
            {signUp.isPending ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  );
};
