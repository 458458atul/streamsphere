import { Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

// Multer Storage Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // File type check karke sahi folder me save karein
    const isVideo = file.mimetype.startsWith('video/') || file.originalname.endsWith('.mp4');
    const folder = isVideo ? 'uploads/videos' : 'uploads/thumbnails';
    
    // Folder exist karta hai ya nahi check karein
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
    
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

export const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit
});

// Upload Media Asset Controller
export const uploadMediaAsset = async (req: AuthRequest, res: Response) => {
  try {
    const { contentId, type } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!contentId || !type) {
      // Agar contentId nahi hai, toh file delete kar dein
      fs.unlinkSync(file.path);
      return res.status(400).json({ error: 'contentId and type are required' });
    }

    // Check karein ki content exist karta hai ya nahi
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!content) {
      fs.unlinkSync(file.path); // File delete karein agar content nahi hai
      return res.status(404).json({ error: 'Content not found' });
    }

    // Media asset database mein save karein
    const asset = await prisma.mediaAsset.create({
      data: {
        contentId,
        type, // VIDEO ya THUMBNAIL
        url: `/${file.path.replace(/\\/g, '/')}`, // URL set karein
        status: 'READY', // Status READY kar dein taaki turant chale
      },
    });

    res.status(201).json({ 
      message: 'File uploaded successfully. Processing pending.', 
      asset 
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};