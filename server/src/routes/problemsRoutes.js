import express from 'express';
import {
  getProblems,
  getProblemBySlug,
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemTestCases,
  addTestCase
} from '../controllers/problemsController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getProblems);
router.get('/:slug', optionalAuth, getProblemBySlug);

// Admin-only endpoints
router.post('/', protect, authorize('admin'), createProblem);
router.put('/:id', protect, authorize('admin'), updateProblem);
router.delete('/:id', protect, authorize('admin'), deleteProblem);
router.get('/:problemId/testcases', protect, authorize('admin'), getProblemTestCases);
router.post('/:problemId/testcases', protect, authorize('admin'), addTestCase);

export default router;
