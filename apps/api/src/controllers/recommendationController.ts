import { Response } from 'express';
import axios from 'axios';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // 1. Database se user ki watch history nikaalein
    const watchHistory = await prisma.watchHistory.findMany({
      where: { userId },
      select: { contentId: true, progress: true },
    });

    // 2. Database se saare available content ki IDs nikaalein
    const allContent = await prisma.content.findMany({
      select: { id: true },
    });
    const availableContentIds = allContent.map(c => c.id);

    // 3. Python FastAPI service ko call karein
    const pythonServiceUrl = process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8010/recommend';
    
    const response = await axios.post(pythonServiceUrl, {
      userId,
      watchHistory,
      availableContentIds,
    }, {
      timeout: 5000, // 5 second timeout (Reliability)
    });

    // 4. Python se aayi hui recommended IDs ke basis par full content fetch karein
    const recommendedIds = response.data.recommendedContentIds;
    
    const recommendedContent = await prisma.content.findMany({
      where: {
        id: { in: recommendedIds },
      },
    });

    res.status(200).json({
      message: 'Recommendations fetched successfully',
      strategy: response.data.strategy,
      recommendations: recommendedContent,
    });

  } catch (error: any) {
    console.error('Recommendation Error:', error.message);
    
    // Agar Python service down hai, toh safe fallback (Fallback logic)
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(503).json({ 
        error: 'Recommendation service temporarily unavailable',
        fallback: [] 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};