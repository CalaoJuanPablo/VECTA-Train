import type { FastifyReply } from 'fastify';

export const SESSION_COOKIE_NAME = 'vecta_session';

const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

const isCrossSiteCookieEnv = () =>
  process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

export const setSessionCookie = (res: FastifyReply, token: string) => {
  const crossSite = isCrossSiteCookieEnv();
  res.setCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
    sameSite: crossSite ? 'none' : 'lax',
    secure: crossSite,
  });
};
