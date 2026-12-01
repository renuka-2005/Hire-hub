import express from 'express';
import {
  getOverview, getDepartmentAnalytics, getTopRecruiters,
  getBatchAnalytics, getStudentDashboard,
} from '../controllers/analytics.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public aggregate analytics (verified records only)
router.get('/public', getOverview);
router.get('/overview', getOverview);
router.get('/departments', getDepartmentAnalytics);
router.get('/top-recruiters', getTopRecruiters);

// Protected analytics
router.use(protect);
router.get('/batch/:batch', tpoOnly, getBatchAnalytics);
router.get('/student-dashboard', getStudentDashboard);

export default router;
