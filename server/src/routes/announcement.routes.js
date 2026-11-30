import express from 'express';
import {
  getAllAnnouncements, createAnnouncement, markAsRead,
  deleteAnnouncement, updateAnnouncement,
} from '../controllers/announcement.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAllAnnouncements);
router.post('/', tpoOnly, createAnnouncement);
router.put('/:id', tpoOnly, updateAnnouncement);
router.patch('/:id/read', markAsRead);
router.delete('/:id', tpoOnly, deleteAnnouncement);

export default router;
