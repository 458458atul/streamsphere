import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';

// Routes Imports
import authRoutes from './routes/authRoutes';
import contentRoutes from './routes/contentRoutes';
import mediaRoutes from './routes/mediaRoutes';
import playbackRoutes from './routes/playbackRoutes';
import subscriptionRoutes from './routes/subscriptionRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import historyRoutes from './routes/historyRoutes';
import playlistRoutes from './routes/playlistRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS Setup (Frontend URLs allowed)
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://localhost:3001', 
    'https://streamsphere-web-guj6.onrender.com' // <-- Aapka naya Frontend URL yahan hai
  ],
  credentials: true
}));

app.use(morgan('dev'));
app.use(express.json());

// Serve static uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/playback', playbackRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/playlist', playlistRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'StreamSphere API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});