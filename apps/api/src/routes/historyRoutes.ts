import { Router } from 'express';
import { saveProgress, getHistory, getTopTrending } from '../controllers/historyController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

router.post('/', authenticateToken, saveProgress);
router.get('/', authenticateToken, getHistory);
router.get('/trending', authenticateToken, getTopTrending); // <-- Naya route

export default router;