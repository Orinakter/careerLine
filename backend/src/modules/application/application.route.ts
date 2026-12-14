import { Router } from 'express';
import { Role } from '../../generated/prisma/enums.ts';
import { authenticate, authorize } from '../../middlewares/auth.ts';
import { validateRequest } from '../../middlewares/validateRequest.ts';
import { applicationController } from './application.controller.ts';
import {
  applyForJobSchema,
  updateApplicationStatusSchema,
} from './application.validation.ts';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize(Role.CANDIDATE),
  validateRequest(applyForJobSchema),
  applicationController.applyForJob,
);
router.get(
  '/me',
  authenticate,
  authorize(Role.CANDIDATE),
  applicationController.getMyApplications,
);
router.get(
  '/recruiter',
  authenticate,
  authorize(Role.RECRUITER, Role.ADMIN),
  applicationController.getRecruiterApplications,
);
router.patch(
  '/:id/status',
  authenticate,
  authorize(Role.RECRUITER, Role.ADMIN),
  validateRequest(updateApplicationStatusSchema),
  applicationController.updateApplicationStatus,
);

export const applicationRoutes = router;
