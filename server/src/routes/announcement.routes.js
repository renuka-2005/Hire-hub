import express from 'express';
import {
  getAllAnnouncements, createAnnouncement, markAsRead,
  deleteAnnouncement, updateAnnouncement,
} from '../controllers/announcement.controller.js';
import { protect, optionalProtect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public announcements (optionalProtect populates req.user for read status & TPO view)
router.get('/', optionalProtect, getAllAnnouncements);
router.get('/public', getAllAnnouncements);

router.use(protect);

router.post('/', tpoOnly, createAnnouncement);
router.put('/:id', tpoOnly, updateAnnouncement);
router.patch('/:id/read', markAsRead);
router.delete('/:id', tpoOnly, deleteAnnouncement);

export default router;
