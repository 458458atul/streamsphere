import { Router } from 'express';
import { createContent, getAllContent, getContentById } from '../controllers/contentController';
import { authenticateToken, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// Admin route (Sirf logged-in ADMIN content bana sakta hai)
router.post('/', authenticateToken, authorizeRole(['ADMIN']), createContent);

// Viewer routes (Sabhi logged-in users dekh sakte hain)
router.get('/', authenticateToken, getAllContent);
router.get('/:id', authenticateToken, getContentById);

export default router;