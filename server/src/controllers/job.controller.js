import Job from '../models/Job.model.js';
import Student from '../models/Student.model.js';
import Application from '../models/Application.model.js';
import Notification from '../models/Notification.model.js';
import { checkStudentEligibility } from '../utils/eligibility.js';

// @GET /api/jobs
export const getAllJobs = async (req, res) => {
  try {
    const {
      page = 1, limit = 20, type, status = 'active', company,
      search, minCGPA, branch, sortBy = 'createdAt', order = 'desc',
    } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (company) filter.company = company;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const jobs = await Job.find(filter)
      .populate('company', 'name logo industry type website')
      .sort({ isHighlighted: -1, [sortBy]: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(filter);

    // For students, check if already applied, bookmarked, and eligibility
    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (student) {
        const applications = await Application.find({ student: student._id }).select('job');
        const appliedJobIds = new Set(applications.map((a) => a.job.toString()));
        const bookmarkedIds = new Set((student.bookmarkedJobs || []).map((id) => id.toString()));
        const jobsWithStatus = jobs.map((j) => ({
          ...j.toObject(),
          hasApplied: appliedJobIds.has(j._id.toString()),
          isBookmarked: bookmarkedIds.has(j._id.toString()),
          ...checkStudentEligibility(student, j),
        }));
        return res.json({ success: true, data: jobsWithStatus, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
      }
    }

    res.json({ success: true, data: jobs, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/jobs/:id
export const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company').populate('postedBy', 'name');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    let hasApplied = false;
    let isBookmarked = false;
    let eligibilityCheck = { isEligible: true, eligibilityReasons: [] };
    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (student) {
        const app = await Application.findOne({ student: student._id, job: job._id });
        hasApplied = !!app;
        isBookmarked = (student.bookmarkedJobs || []).some((id) => id.toString() === job._id.toString());
        eligibilityCheck = checkStudentEligibility(student, job);
      }
    }

    res.json({ success: true, data: { ...job.toObject(), hasApplied, isBookmarked, ...eligibilityCheck } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/jobs - TPO only
export const createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user._id });
    await job.populate('company', 'name logo');

    // Notify eligible students
    const eligibility = req.body.eligibility || {};
    const filter = {};
    if (eligibility.allowedBranches?.length) filter.department = { $in: eligibility.allowedBranches };
    if (eligibility.allowedBatches?.length) filter.batch = { $in: eligibility.allowedBatches };
    if (eligibility.minCGPA) filter['education.graduationDetails.cgpa'] = { $gte: eligibility.minCGPA };

    const students = await Student.find(filter).select('user');
    const notifications = students.map((s) => ({
      recipient: s.user,
      type: 'new_job',
      title: `New ${job.type} opportunity: ${job.title}`,
      message: `${job.company.name} is hiring for ${job.title}. Apply before ${new Date(job.applicationDeadline).toLocaleDateString()}`,
      link: `/jobs/${job._id}`,
    }));
    if (notifications.length) await Notification.insertMany(notifications);

    res.status(201).json({ success: true, data: job, message: 'Job posted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/jobs/:id - TPO only
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('company', 'name logo');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.json({ success: true, data: job, message: 'Job updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/jobs/:id - TPO only
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/jobs/:id/status - TPO only
export const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.json({ success: true, data: job, message: `Job ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/jobs/eligible - Student: get eligible jobs
export const getEligibleJobs = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const allActiveJobs = await Job.find({
      status: 'active',
      applicationDeadline: { $gte: new Date() },
    }).populate('company', 'name logo industry');

    const jobs = allActiveJobs.filter((j) => checkStudentEligibility(student, j).isEligible);

    const applications = await Application.find({ student: student._id }).select('job');
    const appliedJobIds = new Set(applications.map((a) => a.job.toString()));
    const bookmarkedIds = new Set((student.bookmarkedJobs || []).map((id) => id.toString()));

    const result = jobs.map((j) => ({
      ...j.toObject(),
      hasApplied: appliedJobIds.has(j._id.toString()),
      isBookmarked: bookmarkedIds.has(j._id.toString()),
      isEligible: true,
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
