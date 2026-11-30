import express from 'express';
import {
  getAllJobs, getJob, createJob, updateJob,
  deleteJob, updateJobStatus, getEligibleJobs,
} from '../controllers/job.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAllJobs);
router.get('/eligible', getEligibleJobs);
router.get('/:id', getJob);
router.post('/', tpoOnly, createJob);
router.put('/:id', tpoOnly, updateJob);
router.delete('/:id', tpoOnly, deleteJob);
router.patch('/:id/status', tpoOnly, updateJobStatus);

export default router;
