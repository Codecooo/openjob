import { Router } from 'express';
import { getUser, register, updateUser } from '../controllers/users.controller.js';
import { userSchema, userUpdateSchema } from '../config/validation.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/', validate(userSchema), register);
router.get('/:id', getUser);
router.put('/:id', authenticate, validate(userUpdateSchema), updateUser);

export default router;
