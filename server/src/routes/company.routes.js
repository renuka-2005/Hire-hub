import express from 'express';
import {
  getAllCompanies, getCompany, createCompany, updateCompany,
  deleteCompany, toggleCompanyStatus,
} from '../controllers/company.controller.js';
import { protect, tpoOnly } from '../middleware/auth.middleware.js';
import { uploadProfile } from '../config/cloudinary.js';

const router = express.Router();

// Public company directory
router.get('/', getAllCompanies);
router.get('/:id', getCompany);

router.use(protect);

router.post('/', tpoOnly, uploadProfile.single('logo'), createCompany);
router.put('/:id', tpoOnly, uploadProfile.single('logo'), updateCompany);
router.delete('/:id', tpoOnly, deleteCompany);
router.patch('/:id/toggle', tpoOnly, toggleCompanyStatus);

export default router;
