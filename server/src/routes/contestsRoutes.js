import express from 'express';
import {
  getContests,
  getContestBySlug,
  registerForContest,
  unregisterForContest,
  getContestLeaderboard,
  createContest,
  addContestAnnouncement
} from '../controllers/contestsController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getContests);
router.get('/:slug', optionalAuth, getContestBySlug);
router.get('/:id/leaderboard', optionalAuth, getContestLeaderboard);
router.post('/:id/register', protect, registerForContest);
router.post('/:id/unregister', protect, unregisterForContest);

// Admin-only endpoints
router.post('/', protect, authorize('admin'), createContest);
router.post('/:id/announcements', protect, authorize('admin'), addContestAnnouncement);

export default router;
