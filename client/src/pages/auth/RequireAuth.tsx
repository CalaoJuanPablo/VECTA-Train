import { useQuery } from '@tanstack/react-query';
import { trpc } from '@vecta/client/utils/trpc';
import { Navigate, Outlet } from 'react-router';

export const RequireAuth = () => {
  const { data: user, isPending } = useQuery(trpc.auth.me.queryOptions());

  if (isPending) {
    return null;
  }

  if (!user) {
    return <Navigate to="/sign-up" replace />;
  }

  return <Outlet />;
};
