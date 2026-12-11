import express from 'express';
import {
  getAdminStats,
  getSandboxHealth,
  getAllUsers,
  updateUserRole
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/health', getSandboxHealth);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);

export default router;
