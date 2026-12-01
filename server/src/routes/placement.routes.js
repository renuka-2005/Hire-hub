import express from 'express';
import {
  getAllPlacements, submitOffCampusPlacement, verifyPlacement,
  getMyPlacements, deletePlacement, getVerifiedPlacements, createOnCampusPlacement,
} from '../controllers/placement.controller.js';
import { protect, tpoOnly, studentOnly } from '../middleware/auth.middleware.js';
import { uploadDocument } from '../config/cloudinary.js';

const router = express.Router();

// Public verified placements
router.get('/verified', getVerifiedPlacements);

router.use(protect);

router.get('/', tpoOnly, getAllPlacements);
router.post('/on-campus', tpoOnly, createOnCampusPlacement);
router.get('/my', studentOnly, getMyPlacements);
router.post('/', studentOnly, uploadDocument.single('offerLetter'), submitOffCampusPlacement);
router.patch('/:id/verify', tpoOnly, verifyPlacement);
router.delete('/:id', tpoOnly, deletePlacement);

export default router;
