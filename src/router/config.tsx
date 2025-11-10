
import { RouteObject } from 'react-router-dom';
import HomePage from '../pages/home/page';
import LoginPage from '../pages/login/page';
import TicketsPage from '../pages/tickets/page';
import SoportePage from '../pages/soporte/page';
import AdminPage from '../pages/admin/page';
import NotFoundPage from '../pages/NotFound';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <HomePage />
  },
  {
    path: '/login',
    element: <LoginPage />
  },
  {
    path: '/tickets',
    element: <TicketsPage />
  },
  {
    path: '/soporte',
    element: <SoportePage />
  },
  {
    path: '/admin',
    element: <AdminPage />
  },
  {
    path: '*',
    element: <NotFoundPage />
  }
];

export default routes;
