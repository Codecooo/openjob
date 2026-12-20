import { Router } from 'express';
import applicationsRouter from './applications.routes.js';
import authenticationsRouter from './authentications.routes.js';
import { bookmarksRouter, jobBookmarksRouter } from './bookmarks.routes.js';
import { categoriesRouter, companiesRouter } from './catalog.routes.js';
import jobsRouter from './jobs.routes.js';
import profileRouter from './profile.routes.js';
import usersRouter from './users.routes.js';
import uploadRouter from './upload.routes.js';

const router = Router();

router.use('/users', usersRouter);
router.use('/authentications', authenticationsRouter);
router.use('/companies', companiesRouter);
router.use('/categories', categoriesRouter);
router.use('/jobs', jobsRouter);
router.use('/jobs/:jobId/bookmark', jobBookmarksRouter);
router.use('/applications', applicationsRouter);
router.use('/bookmarks', bookmarksRouter);
router.use('/profile', profileRouter);
router.use('/documents', uploadRouter)

export default router;
