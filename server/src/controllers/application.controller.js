import Application from '../models/Application.model.js';
import Student from '../models/Student.model.js';
import Job from '../models/Job.model.js';
import Placement from '../models/Placement.model.js';
import Notification from '../models/Notification.model.js';
import ApplicationStatusHistory from '../models/ApplicationStatusHistory.model.js';
import { sendEmail, applicationStatusEmail } from '../config/nodemailer.js';
import { checkStudentEligibility } from '../utils/eligibility.js';

// @POST /api/applications - Student: apply to job
export const applyToJob = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const job = await Job.findById(req.body.jobId).populate('company', 'name');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.status !== 'active') return res.status(400).json({ success: false, message: 'Job is not active' });
    if (new Date(job.applicationDeadline) < new Date()) {
      return res.status(400).json({ success: false, message: 'Application deadline has passed' });
    }

    const { isEligible, eligibilityReasons } = checkStudentEligibility(student, job);
    if (!isEligible) {
      return res.status(403).json({
        success: false,
        message: `You do not meet the eligibility criteria: ${eligibilityReasons.join('; ')}`,
      });
    }

    const existing = await Application.findOne({ student: student._id, job: job._id });
    if (existing) return res.status(400).json({ success: false, message: 'You have already applied to this opportunity' });

    const application = await Application.create({
      student: student._id,
      job: job._id,
      company: job.company._id,
      resumeUrl: student.resume?.url || req.body.resumeUrl,
      coverLetter: req.body.coverLetter,
      timeline: [{ status: 'applied', note: 'Application submitted', updatedBy: req.user._id }],
    });

    await ApplicationStatusHistory.create({
      application: application._id,
      student: student._id,
      job: job._id,
      previousStatus: null,
      newStatus: 'applied',
      note: 'Application submitted',
      updatedBy: req.user._id,
    });

    // Update counters
    await Job.findByIdAndUpdate(job._id, { $inc: { totalApplications: 1 } });
    await Student.findByIdAndUpdate(student._id, { $inc: { totalApplications: 1 } });

    res.status(201).json({ success: true, data: application, message: 'Application submitted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/applications/my - Student: get own applications
export const getMyApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const applications = await Application.find({ student: student._id })
      .populate({ path: 'job', select: 'title type salaryMin salaryMax applicationDeadline rounds' })
      .populate('company', 'name logo industry')
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/applications/job/:jobId - TPO: get applications for a job
export const getJobApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const filter = { job: req.params.jobId };
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email avatar' },
      })
      .populate('company', 'name')
      .sort({ appliedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(filter);
    res.json({ success: true, data: applications, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/applications - TPO: get all applications
export const getAllApplications = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, company, job } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (company) filter.company = company;
    if (job) filter.job = job;

    const applications = await Application.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email avatar' } })
      .populate('job', 'title type')
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(filter);
    res.json({ success: true, data: applications, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/applications/:id/status - TPO: update status
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, note, offeredPackage, joiningDate, interviewScheduledAt, interviewVenue, interviewMode, interviewLink } = req.body;

    const application = await Application.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('job', 'title')
      .populate('company', 'name');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    const previousStatus = application.status;
    application.status = status;
    application.timeline.push({ status, note, updatedBy: req.user._id });

    await ApplicationStatusHistory.create({
      application: application._id,
      student: application.student._id,
      job: application.job._id,
      previousStatus,
      newStatus: status,
      note,
      updatedBy: req.user._id,
    });

    if (offeredPackage) application.offeredPackage = offeredPackage;
    if (joiningDate) application.joiningDate = joiningDate;
    if (interviewScheduledAt) application.interviewScheduledAt = interviewScheduledAt;
    if (interviewVenue) application.interviewVenue = interviewVenue;
    if (interviewMode) application.interviewMode = interviewMode;
    if (interviewLink) application.interviewLink = interviewLink;
    if (status === 'shortlisted') application.isShortlisted = true;

    // If selected, create placement record
    if (status === 'selected' && offeredPackage) {
      await Placement.findOneAndUpdate(
        { student: application.student._id, application: application._id },
        {
          student: application.student._id,
          company: application.company._id,
          jobTitle: application.job.title,
          package: offeredPackage,
          type: 'on-campus',
          joiningDate,
          application: application._id,
        },
        { upsert: true, new: true }
      );

      await Student.findByIdAndUpdate(application.student._id, {
        isPlaced: true,
        placedAt: application.company._id,
        placementPackage: offeredPackage,
        $inc: { totalOffers: 1 },
      });

      await Job.findByIdAndUpdate(application.job._id, { $inc: { selectedCount: 1 } });
    }

    await application.save();

    // Update job shortlist count
    if (status === 'shortlisted') {
      await Job.findByIdAndUpdate(application.job._id, { $inc: { shortlistedCount: 1 } });
    }

    // Notify student
    await Notification.create({
      recipient: application.student.user._id,
      type: 'application_status',
      title: `Application ${status.replace('_', ' ')}`,
      message: `Your application for ${application.job.title} at ${application.company.name} has been ${status.replace('_', ' ')}`,
      link: '/applications',
    });

    // Send email
    try {
      const { subject, html } = applicationStatusEmail(
        application.student.user.name,
        application.job.title,
        application.company.name,
        status
      );
      await sendEmail({ to: application.student.user.email, subject, html });
    } catch {}

    res.json({ success: true, data: application, message: 'Application status updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/applications/:id/shortlist - TPO: shortlist student
export const shortlistStudent = async (req, res) => {
  try {
    const existing = await Application.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Application not found' });

    const previousStatus = existing.status;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        isShortlisted: true,
        status: 'shortlisted',
        $push: { timeline: { status: 'shortlisted', note: req.body.note, updatedBy: req.user._id } },
      },
      { new: true }
    ).populate('student').populate('job', 'title').populate('company', 'name');

    await ApplicationStatusHistory.create({
      application: application._id,
      student: existing.student,
      job: existing.job,
      previousStatus,
      newStatus: 'shortlisted',
      note: req.body.note || 'Shortlisted by TPO',
      updatedBy: req.user._id,
    });

    res.json({ success: true, data: application, message: 'Student shortlisted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/applications/:id/withdraw - Student: withdraw application
export const withdrawApplication = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const application = await Application.findOne({ _id: req.params.id, student: student._id });

    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    if (!['applied', 'under_review', 'shortlisted', 'assessment_scheduled'].includes(application.status)) {
      return res.status(400).json({ success: false, message: 'Cannot withdraw at this stage' });
    }

    const previousStatus = application.status;
    application.status = 'withdrawn';
    application.timeline.push({ status: 'withdrawn', note: 'Withdrawn by student', updatedBy: req.user._id });
    await application.save();

    await ApplicationStatusHistory.create({
      application: application._id,
      student: student._id,
      job: application.job,
      previousStatus,
      newStatus: 'withdrawn',
      note: 'Withdrawn by student',
      updatedBy: req.user._id,
    });

    res.json({ success: true, message: 'Application withdrawn' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/applications/:id/history - Get full application status history
export const getApplicationHistory = async (req, res) => {
  try {
    const history = await ApplicationStatusHistory.find({ application: req.params.id })
      .populate('updatedBy', 'name role')
      .sort({ createdAt: 1 });
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
