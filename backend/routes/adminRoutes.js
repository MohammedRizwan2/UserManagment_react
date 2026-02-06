import express from 'express';
import {
  authAdmin,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authmiddleware.js';

const router = express.Router();

router.post('/auth', authAdmin);
router
  .route('/users')
  .get(protect, admin, getUsers)
  .post(protect, admin, createUser);
router
  .route('/users/:id')
  .put(protect, admin, updateUser)
  .delete(protect, admin, deleteUser);

export default router;
