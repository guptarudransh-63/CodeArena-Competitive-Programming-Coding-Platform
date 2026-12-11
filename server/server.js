import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';

dotenv.config();

import { connectDB } from './src/config/db.js';
import { initSocket } from './src/sockets/socketManager.js';
import { errorHandler } from './src/middleware/errorHandler.js';

import authRoutes from './src/routes/authRoutes.js';
import problemsRoutes from './src/routes/problemsRoutes.js';
import submissionsRoutes from './src/routes/submissionsRoutes.js';
import contestsRoutes from './src/routes/contestsRoutes.js';
import leaderboardsRoutes from './src/routes/leaderboardsRoutes.js';
import usersRoutes from './src/routes/usersRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

initSocket(io);

// Security & Parsing Middleware
app.use(helmet({
  crossOriginResourcePolicy: false
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Rate Limiting on API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  }
});
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    platform: 'CodeArena',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemsRoutes);
app.use('/api/submissions', submissionsRoutes);
app.use('/api/contests', contestsRoutes);
app.use('/api/leaderboard', leaderboardsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminRoutes);

// Centralized error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[CodeArena Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
});

export { app, server, io };
