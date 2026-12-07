import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// 1. Create Content (Admin only)
export const createContent = async (req: Request, res: Response) => {
  try {
    const { title, description, type, releaseYear } = req.body;

    if (!title || !type) {
      return res.status(400).json({ error: 'Title and type are required' });
    }

    const content = await prisma.content.create({
      data: {
        title,
        description,
        type,
        releaseYear,
      },
    });

    res.status(201).json({ message: 'Content created successfully', content });
  } catch (error) {
    console.error('Create Content Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Get All Content (Viewer)
export const getAllContent = async (req: Request, res: Response) => {
  try {
    const contents = await prisma.content.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ content: contents });
  } catch (error) {
    console.error('Get Content Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. Get Single Content by ID
export const getContentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const content = await prisma.content.findUnique({
      where: { id },
      include: { assets: true }, // Assets (video, thumbnails) bhi saath dikhayein
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    res.status(200).json({ content });
  } catch (error) {
    console.error('Get Content Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};