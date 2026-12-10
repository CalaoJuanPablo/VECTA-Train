import { createBrowserRouter, type RouteObject } from 'react-router';
import { RequireAuth } from './pages/auth/RequireAuth';
import { HomePage } from './pages/home/HomePage';
import { NotFoundPage } from './pages/not-found/NotFoundPage';
import { SignUpPage } from './pages/sign-up/SignUpPage';

// The single route table: pages are declared here and nowhere else.
// The catch-all is last and only matches when nothing above it does.
export const routes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [{ path: '/', element: <HomePage /> }],
  },
  { path: '/sign-up', element: <SignUpPage /> },
  { path: '*', element: <NotFoundPage /> },
];

export const router = createBrowserRouter(routes);
