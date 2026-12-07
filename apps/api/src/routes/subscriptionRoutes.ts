import { Router } from 'express';
import { createSubscription } from '../controllers/subscriptionController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

router.post('/', authenticateToken, createSubscription);

export default router;