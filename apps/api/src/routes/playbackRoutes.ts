import { Router } from 'express';
import { getPlaybackUrl, verifyPlaybackToken } from '../controllers/playbackController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Playback URL generate karein (Sirf logged-in users)
router.get('/:contentId', authenticateToken, getPlaybackUrl);

// Playback token verify karein (Ye endpoint public hoga, kyunki video player isko call karta hai)
router.get('/verify', verifyPlaybackToken);

export default router;