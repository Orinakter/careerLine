import { Router } from 'express';
import { applicationRoutes } from '../modules/application/application.route.ts';
import { authRoutes } from '../modules/auth/auth.route.ts';
import { companyRoutes } from '../modules/company/company.route.ts';
import { jobRoutes } from '../modules/job/job.route.ts';
import { userRoutes } from '../modules/user/user.route.ts';

const router = Router();

const moduleRoutes = [
  { path: '/auth', route: authRoutes },
  { path: '/users', route: userRoutes },
  { path: '/companies', route: companyRoutes },
  { path: '/jobs', route: jobRoutes },
  { path: '/applications', route: applicationRoutes },
];

for (const { path, route } of moduleRoutes) {
  router.use(path, route);
}

export const apiRoutes = router;
