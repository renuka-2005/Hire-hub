import express from 'express';
import { getPlacementReport, getStudentReport, getApplicationReport } from '../controllers/report.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect, tpoOnly);

router.get('/placements', getPlacementReport);
router.get('/students', getStudentReport);
router.get('/applications', getApplicationReport);

export default router;
