import { Router } from 'express';
import { addToPlaylist, getPlaylist } from '../controllers/playlistController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();
router.post('/', authenticateToken, addToPlaylist);
router.get('/', authenticateToken, getPlaylist);

export default router;