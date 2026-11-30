import Department from '../models/Department.model.js';
import AcademicYear from '../models/AcademicYear.model.js';
import Announcement from '../models/Announcement.model.js';
import Student from '../models/Student.model.js';
import Placement from '../models/Placement.model.js';
import Application from '../models/Application.model.js';

// Departments
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({}).sort({ name: 1 });
    res.json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDepartment = async (req, res) => {
  try {
    const department = await Department.create(req.body);
    res.status(201).json({ success: true, data: department, message: 'Department created' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, data: department });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Academic Years
export const getAcademicYears = async (req, res) => {
  try {
    const years = await AcademicYear.find({}).sort({ year: -1 });
    res.json({ success: true, data: years });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAcademicYear = async (req, res) => {
  try {
    if (req.body.isCurrent) {
      await AcademicYear.updateMany({}, { isCurrent: false });
    }
    const academicYear = await AcademicYear.create(req.body);
    res.status(201).json({ success: true, data: academicYear, message: 'Academic year created' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAcademicYear = async (req, res) => {
  try {
    if (req.body.isCurrent) {
      await AcademicYear.updateMany({}, { isCurrent: false });
    }
    const academicYear = await AcademicYear.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!academicYear) return res.status(404).json({ success: false, message: 'Academic year not found' });
    res.json({ success: true, data: academicYear });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAcademicYear = async (req, res) => {
  try {
    await AcademicYear.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Academic year deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// System Summary for TPO Admin
export const getAdminSummary = async (req, res) => {
  try {
    const [students, placements, applications, announcements, departments, academicYears] = await Promise.all([
      Student.countDocuments(),
      Placement.countDocuments(),
      Application.countDocuments(),
      Announcement.countDocuments(),
      Department.countDocuments({ isActive: true }),
      AcademicYear.countDocuments({ isActive: true }),
    ]);

    res.json({
      success: true,
      data: { students, placements, applications, announcements, departments, academicYears },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
