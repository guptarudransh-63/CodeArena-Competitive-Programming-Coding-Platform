import express from 'express';
import { getGlobalLeaderboard } from '../controllers/leaderboardsController.js';

const router = express.Router();

router.get('/', getGlobalLeaderboard);

export default router;
