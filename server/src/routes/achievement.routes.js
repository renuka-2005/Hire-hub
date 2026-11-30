import express from 'express';
import {
  getAllAchievements, getMyAchievements, createAchievement,
  verifyAchievement, deleteAchievement,
} from '../controllers/achievement.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';
import { uploadDocument } from '../config/cloudinary.js';

const router = express.Router();

router.use(protect);

router.get('/', getAllAchievements);
router.get('/my', getMyAchievements);
router.post('/', uploadDocument.single('proof'), createAchievement);
router.patch('/:id/verify', tpoOnly, verifyAchievement);
router.delete('/:id', deleteAchievement);

export default router;
