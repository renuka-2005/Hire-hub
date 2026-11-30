import Student from '../models/Student.model.js';
import Placement from '../models/Placement.model.js';
import Application from '../models/Application.model.js';

// @GET /api/reports/placement-report - TPO
export const getPlacementReport = async (req, res) => {
  try {
    const { batch, department, year } = req.query;
    const filter = { isVerified: true };
    if (batch) filter.batch = parseInt(batch);
    if (department) filter.department = department;

    const placements = await Placement.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('company', 'name');

    const summary = {
      total: placements.length,
      avgPackage: placements.length ? (placements.reduce((a, b) => a + b.package, 0) / placements.length).toFixed(2) : 0,
      maxPackage: placements.length ? Math.max(...placements.map((p) => p.package)) : 0,
      minPackage: placements.length ? Math.min(...placements.map((p) => p.package)) : 0,
      byType: {},
    };

    placements.forEach((p) => {
      summary.byType[p.type] = (summary.byType[p.type] || 0) + 1;
    });

    res.json({ success: true, data: { placements, summary } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/reports/student-report - TPO
export const getStudentReport = async (req, res) => {
  try {
    const { batch, department, isPlaced } = req.query;
    const filter = {};
    if (batch) filter.batch = parseInt(batch);
    if (department) filter.department = department;
    if (isPlaced !== undefined) filter.isPlaced = isPlaced === 'true';

    const students = await Student.find(filter)
      .populate('user', 'name email createdAt')
      .populate('placedAt', 'name');

    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/reports/application-report - TPO
export const getApplicationReport = async (req, res) => {
  try {
    const { startDate, endDate, company, status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (company) filter.company = company;
    if (startDate || endDate) {
      filter.appliedAt = {};
      if (startDate) filter.appliedAt.$gte = new Date(startDate);
      if (endDate) filter.appliedAt.$lte = new Date(endDate);
    }

    const applications = await Application.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('job', 'title type')
      .populate('company', 'name')
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
