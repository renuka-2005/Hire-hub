import Placement from '../models/Placement.model.js';
import Student from '../models/Student.model.js';
import Company from '../models/Company.model.js';
import Notification from '../models/Notification.model.js';

// @POST /api/placements/on-campus - TPO: add verified on-campus placement
export const createOnCampusPlacement = async (req, res) => {
  try {
    const { studentId, companyId, jobTitle, package: pkg, joiningDate, location, notes } = req.body;
    const student = await Student.findById(studentId).populate('user', 'name email');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const company = await Company.findById(companyId);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    const placement = await Placement.create({
      student: student._id,
      company: company._id,
      companyName: company.name,
      jobTitle,
      package: Number(pkg),
      type: 'on-campus',
      joiningDate,
      location,
      notes,
      batch: student.batch,
      department: student.department,
      isVerified: true,
      verifiedBy: req.user._id,
      verifiedAt: new Date(),
    });

    await Student.findByIdAndUpdate(student._id, {
      isPlaced: true,
      placedAt: company._id,
      placementPackage: Number(pkg),
      $inc: { totalOffers: 1 },
    });

    await Notification.create({
      recipient: student.user._id,
      type: 'placement_verified',
      title: 'On-Campus Placement Recorded',
      message: `Congratulations! Your on-campus placement at ${company.name} (${jobTitle}) has been published.`,
      link: '/student/placements',
    });

    res.status(201).json({ success: true, data: placement, message: 'On-campus placement published' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/placements
export const getAllPlacements = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, isVerified, department, batch, company } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    if (department) filter.department = department;
    if (batch) filter.batch = parseInt(batch);
    if (company) filter.company = company;

    const placements = await Placement.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email avatar' } })
      .populate('company', 'name logo')
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Placement.countDocuments(filter);
    res.json({ success: true, data: placements, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/placements - Student: submit off-campus
export const submitOffCampusPlacement = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });

    const { companyName, jobTitle, package: pkg, joiningDate } = req.body;
    if (!companyName || !jobTitle || !pkg || !joiningDate) {
      return res.status(400).json({ success: false, message: 'Company, designation, package, and joining date are required' });
    }
    if (!req.file && !req.body.offerLetterUrl) {
      return res.status(400).json({ success: false, message: 'Offer letter or supporting proof is required' });
    }

    const placementData = {
      student: student._id,
      ...req.body,
      type: 'off-campus',
      batch: student.batch,
      department: student.department,
      isVerified: false,
    };
    if (req.file) placementData.offerLetterUrl = req.file.path;

    const placement = await Placement.create(placementData);
    res.status(201).json({ success: true, data: placement, message: 'Off-campus placement submitted for TPO verification' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/placements/:id/verify - TPO: verify placement
export const verifyPlacement = async (req, res) => {
  try {
    const { isVerified, rejectionReason } = req.body;
    const placement = await Placement.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } });

    if (!placement) return res.status(404).json({ success: false, message: 'Placement not found' });

    placement.isVerified = isVerified;
    placement.verifiedBy = req.user._id;
    placement.verifiedAt = new Date();
    if (!isVerified) placement.rejectionReason = rejectionReason;

    await placement.save();

    if (isVerified) {
      await Student.findByIdAndUpdate(placement.student._id, {
        isPlaced: true,
        placementPackage: placement.package,
        companyName: placement.companyName,
      });
    }

    await Notification.create({
      recipient: placement.student.user._id,
      type: 'placement_verified',
      title: `Placement ${isVerified ? 'Verified' : 'Rejected'}`,
      message: `Your placement at ${placement.companyName || placement.company?.name} has been ${isVerified ? 'verified' : 'rejected'}`,
      link: '/placements',
    });

    res.json({ success: true, data: placement, message: `Placement ${isVerified ? 'verified' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/placements/my - Student: own placements
export const getMyPlacements = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const placements = await Placement.find({ student: student._id })
      .populate('company', 'name logo')
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: placements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/placements/:id - TPO
export const deletePlacement = async (req, res) => {
  try {
    await Placement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Placement record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/placements/verified - Student & TPO: explore placed students
export const getVerifiedPlacements = async (req, res) => {
  try {
    const { page = 1, limit = 24, department, batch, search, type } = req.query;
    const filter = { isVerified: true };
    if (department) filter.department = department;
    if (batch) filter.batch = parseInt(batch);
    if (type) filter.type = type;

    let placements = await Placement.find(filter)
      .populate({
        path: 'student',
        select: 'department batch rollNumber user',
        populate: { path: 'user', select: 'name avatar' },
      })
      .populate('company', 'name logo industry')
      .sort({ package: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    if (search) {
      const q = search.toLowerCase();
      placements = placements.filter(
        (p) =>
          p.student?.user?.name?.toLowerCase().includes(q) ||
          p.company?.name?.toLowerCase().includes(q) ||
          p.companyName?.toLowerCase().includes(q) ||
          p.jobTitle?.toLowerCase().includes(q)
      );
    }

    const total = await Placement.countDocuments(filter);
    res.json({ success: true, data: placements, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
