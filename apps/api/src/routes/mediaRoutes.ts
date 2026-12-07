import { Router } from 'express';
import { upload, uploadMediaAsset } from '../controllers/mediaController';
import { authenticateToken, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// Sirf Admin hi video/thumbnail upload kar sakta hai
router.post(
  '/upload', 
  authenticateToken, 
  authorizeRole(['ADMIN']), 
  upload.single('file'), 
  uploadMediaAsset
);

export default router;