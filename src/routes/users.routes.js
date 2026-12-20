import { Router } from 'express';
import { getUser, register } from '../controllers/users.controller.js';
import { userSchema } from '../config/validation.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/', validate(userSchema), register);
router.get('/:id', getUser);

export default router;
