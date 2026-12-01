import express from 'express';
import {
  getAllAnnouncements, createAnnouncement, markAsRead,
  deleteAnnouncement, updateAnnouncement,
} from '../controllers/announcement.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public announcements
router.get('/', getAllAnnouncements);
router.get('/public', getAllAnnouncements);

router.use(protect);

router.post('/', tpoOnly, createAnnouncement);
router.put('/:id', tpoOnly, updateAnnouncement);
router.patch('/:id/read', markAsRead);
router.delete('/:id', tpoOnly, deleteAnnouncement);

export default router;
