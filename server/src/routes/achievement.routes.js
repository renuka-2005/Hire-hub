import express from 'express';
import {
  getAllAchievements, getMyAchievements, createAchievement,
  verifyAchievement, deleteAchievement,
} from '../controllers/achievement.controller.js';
import { protect, optionalProtect, tpoOnly } from '../middleware/auth.middleware.js';
import { uploadDocument } from '../config/cloudinary.js';

const router = express.Router();

// Public Hall of Fame (verified & public only), or all for authenticated TPO
router.get('/', optionalProtect, getAllAchievements);
router.get('/public', getAllAchievements);

router.use(protect);

router.get('/my', getMyAchievements);
router.post('/', uploadDocument.single('proof'), createAchievement);
router.patch('/:id/verify', tpoOnly, verifyAchievement);
router.delete('/:id', deleteAchievement);

export default router;
