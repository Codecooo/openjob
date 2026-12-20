import { Router } from 'express';
import {
  getProfile,
  getProfileApplications,
} from '../controllers/profile.controller.js';
import { listBookmarks } from '../controllers/bookmarks.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();
router.use(authenticate);
router.get('/', getProfile);
router.get('/applications', getProfileApplications);
router.get('/bookmarks', listBookmarks);

export default router;
