import { Router } from 'express';
import { register, login } from '../controllers/authController';
import { authenticateToken, AuthRequest } from '../middlewares/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);

// Protected Route (Sirf logged-in users ke liye)
router.get('/me', authenticateToken, (req: AuthRequest, res) => {
  res.json({ 
    message: 'Aap successfully authenticated hain!', 
    user: req.user 
  });
});

export default router;