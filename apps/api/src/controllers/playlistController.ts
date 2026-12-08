import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import prisma from '../utils/prisma';

// Add to Playlist
export const addToPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const { contentId } = req.body;
    const userId = req.user?.userId;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Check if already exists
    const existing = await prisma.playlistItem.findFirst({
      where: { playlist: { userId }, contentId }
    });

    if (existing) {
      return res.status(400).json({ error: 'Already in playlist' });
    }

    // Create or get default playlist
    let playlist = await prisma.playlist.findFirst({ where: { userId } });
    if (!playlist) {
      playlist = await prisma.playlist.create({
        data: { userId, name: 'My Watchlist' }
      });
    }

    const item = await prisma.playlistItem.create({
      data: { playlistId: playlist.id, contentId }
    });

    res.status(201).json({ message: 'Added to watchlist', item });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get Playlist
export const getPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const playlist = await prisma.playlist.findFirst({
      where: { userId },
      include: {
        items: {
          include: { content: true } // Movie details
        }
      }
    });

    res.status(200).json({ playlist });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};