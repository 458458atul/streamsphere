import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Express Request ko extend karein taaki hum user data attach kar sakein
export interface AuthRequest extends Request {
  user?: { userId: string; role: string };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { userId: string; role: string };
    req.user = decoded; // User data ko request mein add karein
    next(); // Aage badhne dein
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Role check karne ke liye middleware
export const authorizeRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    
    next();
  };
};