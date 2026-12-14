import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.ts';
import { validateRequest } from '../../middlewares/validateRequest.ts';
import { authController } from './auth.controller.ts';
import { loginSchema, registerSchema } from './auth.validation.ts';

const router = Router();

router.post(
  '/register',
  validateRequest(registerSchema),
  authController.register,
);
router.post('/login', validateRequest(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);

export const authRoutes = router;
