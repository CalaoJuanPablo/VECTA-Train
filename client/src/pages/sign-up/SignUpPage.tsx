import s from './SignUpPage.module.css';

export const SignUpPage = () => (
  <main className={s.root}>
    <section className={s.card}>
      <header className={s.header}>
        <p className={s.wordmark}>
          VECTA·<span className={s.wordmarkAccent}>TRAIN</span>
        </p>
        <h1 className={s.title}>Create your account</h1>
        <p className={s.subtitle}>Start tracking your training load with VECTA Train.</p>
      </header>
    </section>
  </main>
);
