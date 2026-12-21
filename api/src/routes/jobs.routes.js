import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getJob,
  listJobs,
  listJobsByCategory,
  listJobsByCompany,
  updateJob,
} from '../controllers/jobs.controller.js';
import { jobCreateSchema, jobUpdateSchema } from '../config/validation.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', listJobs);
router.get('/company/:companyId', listJobsByCompany);
router.get('/category/:categoryId', listJobsByCategory);
router.get('/:id', getJob);
router.post('/', authenticate, validate(jobCreateSchema), createJob);
router.put('/:id', authenticate, validate(jobUpdateSchema), updateJob);
router.delete('/:id', authenticate, deleteJob);

export default router;
