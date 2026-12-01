import Achievement from '../models/Achievement.model.js';
import Student from '../models/Student.model.js';
import Notification from '../models/Notification.model.js';

// @GET /api/achievements
export const getAllAchievements = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, isVerified, isPublic = true, student } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (!req.user || req.user.role === 'student') {
      filter.isVerified = true;
      filter.isPublic = true;
    } else {
      if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    }
    if (student) filter.student = student;

    const achievements = await Achievement.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name avatar' } })
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Achievement.countDocuments(filter);
    res.json({ success: true, data: achievements, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/achievements/my - Student
export const getMyAchievements = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const achievements = await Achievement.find({ student: student._id })
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: achievements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/achievements - Student
export const createAchievement = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const achievementData = { ...req.body, student: student._id };
    if (req.file) {
      achievementData.proofUrl = req.file.path;
      achievementData.proofPublicId = req.file.filename;
    }

    const achievement = await Achievement.create(achievementData);
    res.status(201).json({ success: true, data: achievement, message: 'Achievement submitted for verification' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/achievements/:id/verify - TPO
export const verifyAchievement = async (req, res) => {
  try {
    const { isVerified, rejectionReason } = req.body;
    const achievement = await Achievement.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } });

    if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });

    achievement.isVerified = isVerified;
    achievement.isRejected = !isVerified;
    achievement.verifiedBy = req.user._id;
    achievement.verifiedAt = new Date();
    if (!isVerified) achievement.rejectionReason = rejectionReason;

    await achievement.save();

    await Notification.create({
      recipient: achievement.student.user._id,
      type: 'achievement_verified',
      title: `Achievement ${isVerified ? 'Verified' : 'Rejected'}`,
      message: `Your achievement "${achievement.title}" has been ${isVerified ? 'verified' : 'rejected'}`,
      link: '/achievements',
    });

    res.json({ success: true, data: achievement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/achievements/:id
export const deleteAchievement = async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id);
    if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });

    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (achievement.student.toString() !== student._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    await Achievement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Achievement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
