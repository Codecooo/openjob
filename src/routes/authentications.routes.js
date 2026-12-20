import { Router } from 'express';
import { login, logout, refresh } from '../controllers/authentications.controller.js';
import { loginSchema, refreshSchema } from '../config/validation.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/', validate(loginSchema), login);
router.put('/', validate(refreshSchema), refresh);
router.delete('/', authenticate, validate(refreshSchema), logout);

export default router;
