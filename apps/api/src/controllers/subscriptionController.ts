import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

export const createSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const { plan } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // 30 days from now
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    // Agar purana subscription hai toh update karein, warna naya banayein
    const subscription = await prisma.subscription.create({
      data: {
        userId,
        plan: plan || 'PREMIUM',
        status: 'ACTIVE',
        endDate,
      },
    });

    res.status(201).json({ message: 'Subscription activated', subscription });
  } catch (error) {
    console.error('Subscription Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};