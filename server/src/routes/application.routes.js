import express from 'express';
import {
  applyToJob, getMyApplications, getJobApplications, getAllApplications,
  updateApplicationStatus, shortlistStudent, withdrawApplication, getApplicationHistory,
} from '../controllers/application.controller.js';
import { protect, tpoOnly, studentOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.post('/', studentOnly, applyToJob);
router.get('/my', studentOnly, getMyApplications);
router.get('/', tpoOnly, getAllApplications);
router.get('/job/:jobId', tpoOnly, getJobApplications);
router.patch('/:id/status', tpoOnly, updateApplicationStatus);
router.patch('/:id/shortlist', tpoOnly, shortlistStudent);
router.patch('/:id/withdraw', studentOnly, withdrawApplication);
router.get('/:id/history', getApplicationHistory);

export default router;
