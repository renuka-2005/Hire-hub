import Review from '../models/CompanyReview.model.js';
import Student from '../models/Student.model.js';
import Company from '../models/Company.model.js';
import Placement from '../models/Placement.model.js';
import Application from '../models/Application.model.js';

// Helper: find companies where student has verified placement or selected application
const getStudentExperiencedCompanyIds = async (studentId) => {
  const [placements, selectedApps] = await Promise.all([
    Placement.find({ student: studentId, isVerified: true, company: { $ne: null } }).select('company'),
    Application.find({ student: studentId, status: 'selected' }).select('company'),
  ]);
  const ids = new Set([
    ...placements.map((p) => p.company?.toString()).filter(Boolean),
    ...selectedApps.map((a) => a.company?.toString()).filter(Boolean),
  ]);
  return Array.from(ids);
};

// @GET /api/reviews/eligible-companies - Student: companies student is eligible to review
export const getEligibleReviewCompanies = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const companyIds = await getStudentExperiencedCompanyIds(student._id);
    const companies = await Company.find({ _id: { $in: companyIds } }).select('name logo industry');

    res.json({ success: true, data: companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/reviews
export const getAllReviews = async (req, res) => {
  try {
    const { company, isApproved, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (company) filter.company = company;
    if (isApproved !== undefined) filter.isApproved = isApproved === 'true';
    else if (req.user.role === 'student') filter.isApproved = true;

    const reviews = await Review.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name avatar' } })
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Review.countDocuments(filter);
    res.json({ success: true, data: reviews, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/reviews - Student only (eligible students with company experience)
export const createReview = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const { companyId, employmentType = 'full-time' } = req.body;
    if (!companyId) return res.status(400).json({ success: false, message: 'Company is required' });

    const experiencedIds = await getStudentExperiencedCompanyIds(student._id);
    if (!experiencedIds.includes(companyId.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Only students with verified placement or internship/selection experience at this company can submit a review.',
      });
    }

    const existing = await Review.findOne({ student: student._id, company: companyId, employmentType });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You have already submitted a ${employmentType} review for this company.`,
      });
    }

    const review = await Review.create({
      ...req.body,
      student: student._id,
      company: companyId,
      employmentType,
      reviewDate: new Date(),
    });
    res.status(201).json({ success: true, data: review, message: 'Review submitted for TPO moderation' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/reviews/:id/moderate - TPO
export const moderateReview = async (req, res) => {
  try {
    const { isApproved, rejectionReason } = req.body;
    const review = await Review.findById(req.params.id).populate('company');

    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    review.isApproved = isApproved;
    review.isRejected = !isApproved;
    review.rejectionReason = rejectionReason;
    review.moderatedBy = req.user._id;
    review.moderatedAt = new Date();
    await review.save();

    if (isApproved && review.company) {
      const stats = await Review.aggregate([
        { $match: { company: review.company._id, isApproved: true } },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]);
      if (stats.length) {
        await Company.findByIdAndUpdate(review.company._id, {
          rating: Number(stats[0].avgRating.toFixed(1)),
          totalReviews: stats[0].count,
        });
      }
    }

    res.json({ success: true, data: review, message: `Review ${isApproved ? 'approved' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/reviews/:id - TPO
export const deleteReview = async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
