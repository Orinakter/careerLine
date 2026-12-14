import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.ts';
import { validateRequest } from '../../middlewares/validateRequest.ts';
import { userController } from './user.controller.ts';
import { updateProfileSchema } from './user.validation.ts';

const router = Router();

router.get('/me', authenticate, userController.getMyProfile);
router.patch(
  '/me',
  authenticate,
  validateRequest(updateProfileSchema),
  userController.updateMyProfile,
);

export const userRoutes = router;
