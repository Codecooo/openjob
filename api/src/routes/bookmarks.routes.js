import { Router } from 'express';
import {
  createBookmark,
  deleteBookmark,
  getBookmark,
  listBookmarks,
} from '../controllers/bookmarks.controller.js';
import { authenticate } from '../middleware/authenticate.js';

export const bookmarksRouter = Router();
bookmarksRouter.use(authenticate);
bookmarksRouter.get('/', listBookmarks);

export const jobBookmarksRouter = Router({ mergeParams: true });
jobBookmarksRouter.use(authenticate);
jobBookmarksRouter.post('/', createBookmark);
jobBookmarksRouter.get('/:id', getBookmark);
jobBookmarksRouter.delete('/', deleteBookmark);
