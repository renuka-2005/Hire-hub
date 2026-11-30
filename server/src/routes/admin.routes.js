import express from 'express';
import {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getAcademicYears, createAcademicYear, updateAcademicYear, deleteAcademicYear,
  getAdminSummary,
} from '../controllers/admin.controller.js';
import { getAllAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../controllers/announcement.controller.js';
import { getPlacementReport, getStudentReport, getApplicationReport } from '../controllers/report.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect, tpoOnly);

router.get('/summary', getAdminSummary);

// Departments
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

// Academic Years
router.get('/academic-years', getAcademicYears);
router.post('/academic-years', createAcademicYear);
router.put('/academic-years/:id', updateAcademicYear);
router.delete('/academic-years/:id', deleteAcademicYear);

// Announcements via /api/admin
router.get('/announcements', getAllAnnouncements);
router.post('/announcements', createAnnouncement);
router.put('/announcements/:id', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// Reports via /api/admin
router.get('/reports/placements', getPlacementReport);
router.get('/reports/students', getStudentReport);
router.get('/reports/applications', getApplicationReport);

export default router;
