import express from 'express';
import {
  runCode,
  submitCode,
  getSubmissions,
  getSubmissionById,
  rejudgeSubmission
} from '../controllers/submissionsController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/run', optionalAuth, runCode);
router.post('/submit', protect, submitCode);
router.get('/', optionalAuth, getSubmissions);
router.get('/:id', optionalAuth, getSubmissionById);
router.post('/:id/rejudge', protect, authorize('admin'), rejudgeSubmission);

export default router;
