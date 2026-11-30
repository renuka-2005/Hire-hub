import express from 'express';
import {
  getAllInterviews, createInterviewExperience, moderateInterview,
  deleteInterviewExperience, upvoteInterview,
} from '../controllers/interview.controller.js';
import { protect, tpoOnly, studentOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAllInterviews);
router.post('/', studentOnly, createInterviewExperience);
router.patch('/:id/moderate', tpoOnly, moderateInterview);
router.patch('/:id/upvote', upvoteInterview);
router.delete('/:id', tpoOnly, deleteInterviewExperience);

export default router;
