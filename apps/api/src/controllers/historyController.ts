import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import prisma from '../utils/prisma';

// 1. Save Progress (Jab video chal rahi ho)
export const saveProgress = async (req: AuthRequest, res: Response) => {
  try {
    const { contentId, progress } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check karein ki content exist karta hai ya nahi
    const content = await prisma.content.findUnique({
      where: { id: contentId }
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Upsert: Agar pehle se hai toh update karein, warna naya banayein
    const history = await prisma.watchHistory.upsert({
      where: {
        userId_contentId: {
          userId,
          contentId,
        },
      },
      update: {
        progress,
      },
      create: {
        userId,
        contentId,
        progress,
      },
    });

    res.status(200).json({ message: 'Progress saved', history });
  } catch (error) {
    console.error('Progress Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Get History (User ki poori watch history laane ke liye)
export const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Database se history fetch karein aur content (movie) ki details bhi saath laayein
    const history = await prisma.watchHistory.findMany({
      where: { userId },
      include: { 
        content: true // Ye movie ka title, description waghera laayega
      },
      orderBy: { updatedAt: 'desc' }, // Sabse nayi history sabse upar
    });

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get History Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};