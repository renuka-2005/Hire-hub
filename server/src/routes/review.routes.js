import express from 'express';
import {
  getAllReviews, createReview, moderateReview, deleteReview, getEligibleReviewCompanies,
} from '../controllers/review.controller.js';
import { protect, tpoOnly, studentOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAllReviews);
router.get('/eligible-companies', studentOnly, getEligibleReviewCompanies);
router.post('/', studentOnly, createReview);
router.patch('/:id/moderate', tpoOnly, moderateReview);
router.delete('/:id', tpoOnly, deleteReview);

export default router;
