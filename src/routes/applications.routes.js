import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  listApplicationsByJob,
  listApplicationsByUser,
  updateApplication,
} from '../controllers/applications.controller.js';
import { applicationSchema, applicationUpdateSchema } from '../config/validation.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);
router.post('/', validate(applicationSchema), createApplication);
router.get('/', listApplications);
router.get('/user/:userId', listApplicationsByUser);
router.get('/job/:jobId', listApplicationsByJob);
router.get('/:id', getApplication);
router.put('/:id', validate(applicationUpdateSchema), updateApplication);
router.delete('/:id', deleteApplication);

export default router;
