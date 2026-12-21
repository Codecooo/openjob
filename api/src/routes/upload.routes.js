import { Router } from 'express';
import { deleteDocument, getAllDocumentsByUser, getDocumentById, uploadDocument } from '../controllers/upload.controller.js';
import { upload } from '../config/storage.config.js';
import { authenticate } from '../middleware/authenticate.js';
 
const router = Router();
 
router.post('/', authenticate, upload.single('document'), uploadDocument);
router.get('/', getAllDocumentsByUser);
router.get('/:documentId', getDocumentById);
router.delete('/:documentId', authenticate, deleteDocument);
 
export default router; 