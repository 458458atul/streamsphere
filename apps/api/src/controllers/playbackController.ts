import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

// 1. Playback Authorization (Generate Signed URL)
export const getPlaybackUrl = async (req: AuthRequest, res: Response) => {
  try {
    const { contentId } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check karein ki user ka valid subscription hai ya nahi
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId: userId,
        status: 'ACTIVE',
        endDate: { gt: new Date() }, // Sirf aaj ke baad wali date valid hai
      },
    });

    if (!subscription) {
      return res.status(403).json({ error: 'Active subscription required for playback' });
    }

    // Content check karein
    const content = await prisma.content.findUnique({
      where: { id: contentId },
      include: { assets: true },
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Sirf READY status wali video dhundein (taaki purani khali video na aaye)
    const videoAsset = content.assets.find(a => a.type === 'VIDEO' && a.status === 'READY');
    
    if (!videoAsset) {
      return res.status(404).json({ error: 'No video available for this content' });
    }

    // Short-lived signed token banayein (valid for 5 minutes)
    const playbackToken = jwt.sign(
      { 
        userId, 
        contentId, 
        assetId: videoAsset.id,
        type: 'playback'
      },
      process.env.PLAYBACK_SIGNING_SECRET as string || 'playback_secret',
      { expiresIn: '5m' }
    );

    // Signed URL return karein
    const signedUrl = `${videoAsset.url}?token=${playbackToken}`;

    res.status(200).json({
      message: 'Playback authorized',
      playbackUrl: signedUrl,
      expiresIn: 300,
    });
  } catch (error) {
    console.error('Playback Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Playback Token Verify Karein (Security Check)
export const verifyPlaybackToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'Token is required' });
    }

    const decoded = jwt.verify(
      token, 
      process.env.PLAYBACK_SIGNING_SECRET as string || 'playback_secret'
    ) as { userId: string; contentId: string; assetId: string; type: string };

    if (decoded.type !== 'playback') {
      return res.status(403).json({ error: 'Invalid token type' });
    }

    res.status(200).json({ 
      message: 'Token valid. Video can be served.',
      userId: decoded.userId,
      assetId: decoded.assetId 
    });

  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired playback token' });
  }
};