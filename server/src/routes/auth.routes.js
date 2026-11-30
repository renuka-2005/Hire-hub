import express from 'express';
import { register, login, getMe, logout, changePassword, updateProfile } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { uploadProfile } from '../config/cloudinary.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.put('/change-password', protect, changePassword);
router.put('/update-profile', protect, uploadProfile.single('avatar'), updateProfile);

export default router;
