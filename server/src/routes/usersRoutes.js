import express from 'express';
import { getUserProfile, getUserStats } from '../controllers/usersController.js';

const router = express.Router();

router.get('/:username', getUserProfile);
router.get('/:username/stats', getUserStats);

export default router;
