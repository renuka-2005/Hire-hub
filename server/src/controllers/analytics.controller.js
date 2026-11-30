import Student from '../models/Student.model.js';
import Job from '../models/Job.model.js';
import Application from '../models/Application.model.js';
import Placement from '../models/Placement.model.js';
import Company from '../models/Company.model.js';
import Achievement from '../models/Achievement.model.js';
import Review from '../models/CompanyReview.model.js';
import Notification from '../models/Notification.model.js';
import { checkStudentEligibility } from '../utils/eligibility.js';

// @GET /api/analytics/overview - TPO
export const getOverview = async (req, res) => {
  try {
    const [
      totalStudents,
      placedStudents,
      totalJobs,
      activeJobs,
      totalApplications,
      totalCompanies,
      totalPlacements,
      pendingAchievements,
      pendingPlacements,
      pendingReviews,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ isPlaced: true }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      Application.countDocuments(),
      Company.countDocuments({ isActive: true }),
      Placement.countDocuments({ isVerified: true }),
      Achievement.countDocuments({ isVerified: false, isRejected: { $ne: true } }),
      Placement.countDocuments({ isVerified: false }),
      Review.countDocuments({ isApproved: false, isRejected: { $ne: true } }),
    ]);

    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : 0;

    // Package statistics (avg, max, min, median)
    const verifiedPlacements = await Placement.find({ isVerified: true }).select('package type batch createdAt');
    const packages = verifiedPlacements.map((p) => p.package).filter((v) => typeof v === 'number').sort((a, b) => a - b);
    let medianPackage = 0;
    if (packages.length > 0) {
      const mid = Math.floor(packages.length / 2);
      medianPackage = packages.length % 2 !== 0 ? packages[mid] : Number(((packages[mid - 1] + packages[mid]) / 2).toFixed(2));
    }
    const avgPackage = packages.length > 0 ? Number((packages.reduce((a, b) => a + b, 0) / packages.length).toFixed(2)) : 0;
    const maxPackage = packages.length > 0 ? packages[packages.length - 1] : 0;
    const minPackage = packages.length > 0 ? packages[0] : 0;

    const onCampusCount = verifiedPlacements.filter((p) => p.type === 'on-campus').length;
    const offCampusCount = verifiedPlacements.filter((p) => p.type === 'off-campus').length;

    // Applications by status
    const applicationsByStatus = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Monthly placements trend (last 12 months)
    const monthlyPlacements = await Placement.aggregate([
      { $match: { isVerified: true, createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          avgPackage: { $avg: '$package' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Year-wise placement trends (by batch or createdAt year)
    const yearlyPlacements = await Placement.aggregate([
      { $match: { isVerified: true } },
      {
        $group: {
          _id: { $ifNull: ['$batch', { $year: '$createdAt' }] },
          count: { $sum: 1 },
          onCampus: { $sum: { $cond: [{ $eq: ['$type', 'on-campus'] }, 1, 0] } },
          offCampus: { $sum: { $cond: [{ $eq: ['$type', 'off-campus'] }, 1, 0] } },
          avgPackage: { $avg: '$package' },
          maxPackage: { $max: '$package' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        placedStudents,
        unplacedStudents: totalStudents - placedStudents,
        placementRate,
        totalJobs,
        activeJobs,
        totalApplications,
        totalCompanies,
        totalPlacements,
        onCampusCount,
        offCampusCount,
        pendingAchievements,
        pendingPlacements,
        pendingReviews,
        packageStats: { avg: avgPackage, max: maxPackage, min: minPackage, median: medianPackage },
        applicationsByStatus,
        monthlyPlacements,
        yearlyPlacements,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/analytics/departments - TPO
export const getDepartmentAnalytics = async (req, res) => {
  try {
    const stats = await Student.aggregate([
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          placed: { $sum: { $cond: ['$isPlaced', 1, 0] } },
          avgPackage: { $avg: '$placementPackage' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/analytics/top-recruiters
export const getTopRecruiters = async (req, res) => {
  try {
    const recruiters = await Placement.aggregate([
      { $match: { isVerified: true } },
      {
        $group: {
          _id: '$company',
          hiredCount: { $sum: 1 },
          avgPackage: { $avg: '$package' },
          maxPackage: { $max: '$package' },
        },
      },
      { $sort: { hiredCount: -1 } },
      { $limit: 10 },
      {
        $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' },
      },
      { $unwind: { path: '$company', preserveNullAndEmpty: true } },
    ]);

    res.json({ success: true, data: recruiters });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/analytics/batch/:batch
export const getBatchAnalytics = async (req, res) => {
  try {
    const { batch } = req.params;
    const batchNum = parseInt(batch);

    const students = await Student.find({ batch: batchNum });
    const placed = students.filter((s) => s.isPlaced);
    const packages = placed.map((s) => s.placementPackage).filter(Boolean);

    const placements = await Placement.find({
      batch: batchNum,
      isVerified: true,
    }).populate('company', 'name logo');

    res.json({
      success: true,
      data: {
        batch: batchNum,
        total: students.length,
        placed: placed.length,
        placementRate: students.length > 0 ? ((placed.length / students.length) * 100).toFixed(1) : 0,
        avgPackage: packages.length ? (packages.reduce((a, b) => a + b, 0) / packages.length).toFixed(2) : 0,
        maxPackage: packages.length ? Math.max(...packages) : 0,
        minPackage: packages.length ? Math.min(...packages) : 0,
        placements,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/analytics/student-dashboard - Student
export const getStudentDashboard = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const now = new Date();
    const [recentApplications, allActiveJobs, allStudentApps, placements, recentNotifications] = await Promise.all([
      Application.find({ student: student._id }).populate('job', 'title type applicationDeadline').populate('company', 'name logo').sort({ appliedAt: -1 }).limit(5),
      Job.find({ status: 'active', applicationDeadline: { $gte: now } }).populate('company', 'name logo').sort({ applicationDeadline: 1 }),
      Application.find({ student: student._id }).select('job status'),
      Placement.find({ student: student._id }),
      Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(5),
    ]);

    const appliedJobIds = new Set(allStudentApps.map((a) => a.job.toString()));
    const eligibleJobsList = allActiveJobs.filter((j) => checkStudentEligibility(student, j).isEligible);
    const shortlistedApplications = allStudentApps.filter((a) => a.status === 'shortlisted').length;
    const selectedApplications = allStudentApps.filter((a) => a.status === 'selected').length;

    const upcomingDeadlines = allActiveJobs.slice(0, 5).map((j) => ({
      _id: j._id,
      title: j.title,
      type: j.type,
      company: j.company,
      applicationDeadline: j.applicationDeadline,
      hasApplied: appliedJobIds.has(j._id.toString()),
      isEligible: checkStudentEligibility(student, j).isEligible,
    }));

    const applicationStats = await Application.aggregate([
      { $match: { student: student._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        profileCompleteness: student.profileCompleteness,
        availableOpportunities: allActiveJobs.length,
        eligibleOpportunities: eligibleJobsList.length,
        totalApplications: allStudentApps.length,
        shortlistedApplications,
        selectedApplications,
        totalInterviews: student.totalInterviews,
        totalOffers: student.totalOffers,
        isPlaced: student.isPlaced,
        applicationStats,
        recentApplications,
        upcomingDeadlines,
        recentNotifications,
        activeJobs: allActiveJobs.length,
        placements,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
