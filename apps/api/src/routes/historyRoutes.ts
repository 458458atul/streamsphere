import { Router } from 'express';
import { saveProgress, getHistory } from '../controllers/historyController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

router.post('/', authenticateToken, saveProgress);
router.get('/', authenticateToken, getHistory); // <-- Ye line add ki hai

export default router;