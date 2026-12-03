import { Router } from 'express';
import { validateRequest } from '../../middleware/validate.middleware';
import { AuthController } from './auth.controller';
import { loginSchema, signupSchema } from './auth.validation';

const router = Router();

router.post('/signup', validateRequest(signupSchema), AuthController.signup);
router.post('/login', validateRequest(loginSchema), AuthController.login);

export default router;
