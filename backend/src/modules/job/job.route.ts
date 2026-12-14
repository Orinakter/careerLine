import { Router } from 'express';
import { Role } from '../../generated/prisma/enums.ts';
import {
  authenticate,
  authorize,
  optionalAuthenticate,
} from '../../middlewares/auth.ts';
import { validateRequest } from '../../middlewares/validateRequest.ts';
import { jobController } from './job.controller.ts';
import {
  createJobSchema,
  jobIdParamSchema,
  updateJobSchema,
} from './job.validation.ts';

const router = Router();

router.get('/', jobController.getAllPublishedJobs);
router.get(
  '/me',
  authenticate,
  authorize(Role.RECRUITER, Role.ADMIN),
  jobController.getMyJobs,
);
router.get(
  '/:id',
  optionalAuthenticate,
  validateRequest(jobIdParamSchema),
  jobController.getSingleJob,
);

router.post(
  '/',
  authenticate,
  authorize(Role.RECRUITER, Role.ADMIN),
  validateRequest(createJobSchema),
  jobController.createJob,
);
router.patch(
  '/:id',
  authenticate,
  authorize(Role.RECRUITER, Role.ADMIN),
  validateRequest(updateJobSchema),
  jobController.updateJob,
);
router.delete(
  '/:id',
  authenticate,
  authorize(Role.RECRUITER, Role.ADMIN),
  validateRequest(jobIdParamSchema),
  jobController.deleteJob,
);

export const jobRoutes = router;
