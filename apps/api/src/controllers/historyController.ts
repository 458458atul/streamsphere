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

    const content = await prisma.content.findUnique({
      where: { id: contentId }
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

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

    const history = await prisma.watchHistory.findMany({
      where: { userId },
      include: { 
        content: true 
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get History Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. Top 10 Trending (Analytics ke liye)
export const getTopTrending = async (req: AuthRequest, res: Response) => {
  try {
    const trending = await prisma.watchHistory.groupBy({
      by: ['contentId'],
      _count: { contentId: true },
      orderBy: { _count: { contentId: 'desc' } },
      take: 10
    });

    const contentIds = trending.map(t => t.contentId);
    
    const contents = await prisma.content.findMany({
      where: { id: { in: contentIds } }
    });

    res.status(200).json({ trending: contents });
  } catch (error) {
    console.error('Trending Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};