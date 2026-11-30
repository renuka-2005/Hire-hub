import InterviewExperience from '../models/InterviewExperience.model.js';
import Student from '../models/Student.model.js';

// @GET /api/interviews
export const getAllInterviews = async (req, res) => {
  try {
    const { company, result, difficulty, interviewYear, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (company) filter.company = company;
    if (result) filter.result = result;
    if (difficulty) filter.difficulty = difficulty;
    if (interviewYear) filter.interviewYear = parseInt(interviewYear);
    if (req.user.role === 'student') filter.isApproved = true;

    const interviews = await InterviewExperience.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name avatar' } })
      .populate('company', 'name logo industry')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await InterviewExperience.countDocuments(filter);
    res.json({ success: true, data: interviews, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/interviews - Student
export const createInterviewExperience = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const experience = await InterviewExperience.create({ ...req.body, student: student._id });
    res.status(201).json({ success: true, data: experience, message: 'Interview experience submitted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/interviews/:id/moderate - TPO
export const moderateInterview = async (req, res) => {
  try {
    const { isApproved, rejectionReason } = req.body;
    const interview = await InterviewExperience.findByIdAndUpdate(
      req.params.id,
      { isApproved, isRejected: !isApproved, rejectionReason, moderatedBy: req.user._id, moderatedAt: new Date() },
      { new: true }
    );
    if (!interview) return res.status(404).json({ success: false, message: 'Interview experience not found' });

    res.json({ success: true, data: interview, message: `Experience ${isApproved ? 'approved' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/interviews/:id - TPO
export const deleteInterviewExperience = async (req, res) => {
  try {
    await InterviewExperience.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Interview experience deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/interviews/:id/upvote - Student
export const upvoteInterview = async (req, res) => {
  try {
    const interview = await InterviewExperience.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    res.json({ success: true, data: interview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
