import express from 'express';
import {
  getAllStudents, getStudent, getMyProfile, updateMyProfile,
  uploadResume, toggleStudentStatus, deleteStudent, getStudentStats,
  toggleBookmark, getBookmarks,
} from '../controllers/student.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';
import { uploadResume as uploadResumeFile } from '../config/cloudinary.js';

const router = express.Router();

router.use(protect);

router.get('/', tpoOnly, getAllStudents);
router.get('/stats', tpoOnly, getStudentStats);
router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.get('/profile', getMyProfile);
router.put('/profile', updateMyProfile);
router.post('/me/resume', uploadResumeFile.single('resume'), uploadResume);
router.get('/me/bookmarks', getBookmarks);
router.post('/me/bookmarks/:jobId', toggleBookmark);
router.get('/:id', getStudent);
router.patch('/:id/toggle', tpoOnly, toggleStudentStatus);
router.delete('/:id', tpoOnly, deleteStudent);

export default router;
