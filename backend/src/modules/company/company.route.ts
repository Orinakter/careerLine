import { Router } from 'express';
import { Role } from '../../generated/prisma/enums.ts';
import { authenticate, authorize } from '../../middlewares/auth.ts';
import { validateRequest } from '../../middlewares/validateRequest.ts';
import { companyController } from './company.controller.ts';
import {
  createCompanySchema,
  updateCompanySchema,
} from './company.validation.ts';

const router = Router();

router.use(authenticate, authorize(Role.RECRUITER, Role.ADMIN));

router.post(
  '/',
  validateRequest(createCompanySchema),
  companyController.createCompany,
);
router.get('/me', companyController.getMyCompany);
router.patch(
  '/me',
  validateRequest(updateCompanySchema),
  companyController.updateMyCompany,
);

export const companyRoutes = router;
