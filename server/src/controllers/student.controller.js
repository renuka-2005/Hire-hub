import Student from '../models/Student.model.js';
import User from '../models/User.model.js';
import Application from '../models/Application.model.js';
import Placement from '../models/Placement.model.js';
import Resume from '../models/Resume.model.js';
import Bookmark from '../models/Bookmark.model.js';

// @GET /api/students - TPO: get all students
export const getAllStudents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      department,
      batch,
      isPlaced,
      search,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (batch) filter.batch = parseInt(batch);
    if (isPlaced !== undefined) filter.isPlaced = isPlaced === 'true';

    let query = Student.find(filter)
      .populate({
        path: 'user',
        select: 'name email avatar isActive createdAt',
        match: search ? { name: { $regex: search, $options: 'i' } } : {},
      })
      .populate('placedAt', 'name logo')
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    let students = await query;
    if (search) students = students.filter((s) => s.user !== null);

    const total = await Student.countDocuments(filter);

    res.json({
      success: true,
      data: students,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/students/:id - Get single student
export const getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email avatar createdAt lastLogin')
      .populate('placedAt', 'name logo website');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Students can only view their own profile unless it's tpo
    if (req.user.role === 'student') {
      const ownProfile = await Student.findOne({ user: req.user._id });
      if (ownProfile._id.toString() !== req.params.id) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/students/me - Student: get own profile
export const getMyProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('user', 'name email avatar createdAt')
      .populate('placedAt', 'name logo website');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/students/me - Student: update own profile
export const updateMyProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const allowedFields = [
      'phone', 'dateOfBirth', 'gender', 'address', 'education',
      'skills', 'projects', 'certifications', 'socialLinks', 'bio', 'rollNumber',
      'department', 'batch', 'semester',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    student.computeProfileCompleteness();
    await student.save();

    res.json({ success: true, data: student, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/students/me/resume - Upload resume
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    await Resume.updateMany({ student: student._id }, { isPrimary: false });
    const resumeDoc = await Resume.create({
      student: student._id,
      user: req.user._id,
      fileName: req.file.originalname,
      url: req.file.path,
      publicId: req.file.filename,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      isPrimary: true,
    });

    student.resume = {
      url: req.file.path,
      publicId: req.file.filename,
      uploadedAt: new Date(),
    };
    student.computeProfileCompleteness();
    await student.save();

    res.json({ success: true, data: student.resume, resumeRecord: resumeDoc, message: 'Resume uploaded successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/students/:id/status - TPO: toggle student active status
export const toggleStudentStatus = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('user');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const user = await User.findById(student.user._id);
    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `Student account ${user.isActive ? 'activated' : 'deactivated'}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/students/:id - TPO: delete student
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await User.findByIdAndDelete(student.user);
    await Student.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/students/stats - TPO: student statistics
export const getStudentStats = async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const placed = await Student.countDocuments({ isPlaced: true });
    const byDepartment = await Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 }, placed: { $sum: { $cond: ['$isPlaced', 1, 0] } } } },
    ]);
    const byBatch = await Student.aggregate([
      { $group: { _id: '$batch', count: { $sum: 1 }, placed: { $sum: { $cond: ['$isPlaced', 1, 0] } } } },
      { $sort: { _id: -1 } },
    ]);

    res.json({
      success: true,
      data: { total, placed, unplaced: total - placed, placementRate: ((placed / total) * 100).toFixed(1), byDepartment, byBatch },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/students/me/bookmarks/:jobId - Student: toggle job bookmark
export const toggleBookmark = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const jobId = req.params.jobId;
    const existing = await Bookmark.findOne({ student: student._id, job: jobId });
    let isBookmarked;
    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      student.bookmarkedJobs = (student.bookmarkedJobs || []).filter((id) => id.toString() !== jobId);
      isBookmarked = false;
    } else {
      await Bookmark.create({ student: student._id, job: jobId });
      if (!student.bookmarkedJobs.some((id) => id.toString() === jobId)) {
        student.bookmarkedJobs.push(jobId);
      }
      isBookmarked = true;
    }
    await student.save();

    res.json({
      success: true,
      isBookmarked,
      bookmarkedJobs: student.bookmarkedJobs,
      message: isBookmarked ? 'Job bookmarked' : 'Bookmark removed',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/students/me/bookmarks - Student: get bookmarked jobs
export const getBookmarks = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const bookmarks = await Bookmark.find({ student: student._id })
      .populate({
        path: 'job',
        populate: { path: 'company', select: 'name logo industry' },
      })
      .sort({ createdAt: -1 });

    const jobs = bookmarks.map((b) => b.job).filter(Boolean);
    res.json({ success: true, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
