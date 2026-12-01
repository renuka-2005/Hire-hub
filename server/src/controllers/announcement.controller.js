import Announcement from '../models/Announcement.model.js';
import Student from '../models/Student.model.js';
import User from '../models/User.model.js';
import Notification from '../models/Notification.model.js';
import { sendEmail, announcementEmail } from '../config/nodemailer.js';

// @GET /api/announcements
export const getAllAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, priority } = req.query;
    const filter = { isActive: true };
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    if (!req.user || req.user.role === 'student') {
      filter.$or = [{ 'targetAudience.all': true }];
    }

    const announcements = await Announcement.find(filter)
      .populate('postedBy', 'name avatar')
      .sort({ priority: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Announcement.countDocuments(filter);

    // Mark read status for student
    if (req.user?.role === 'student') {
      const userId = req.user._id.toString();
      const result = announcements.map((a) => ({
        ...a.toObject(),
        isRead: a.readBy.map((r) => r.toString()).includes(userId),
      }));
      return res.json({ success: true, data: result, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
    }

    res.json({ success: true, data: announcements, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/announcements - TPO
export const createAnnouncement = async (req, res) => {
  try {
    const announcementData = { ...req.body, postedBy: req.user._id };
    const announcement = await Announcement.create(announcementData);

    // Send notifications
    const students = await Student.find({}).populate('user', 'email name');
    const notifications = students.map((s) => ({
      recipient: s.user._id,
      type: 'announcement',
      title: announcement.title,
      message: announcement.content.substring(0, 100) + '...',
      link: '/announcements',
    }));
    if (notifications.length) await Notification.insertMany(notifications);

    // Send email if requested
    if (req.body.sendEmail) {
      for (const s of students) {
        try {
          const { subject, html } = announcementEmail(s.user.name, announcement.title, announcement.content);
          await sendEmail({ to: s.user.email, subject, html });
        } catch {}
      }
      announcement.emailSent = true;
      await announcement.save();
    }

    res.status(201).json({ success: true, data: announcement, message: 'Announcement created' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/announcements/:id/read - Student
export const markAsRead = async (req, res) => {
  try {
    await Announcement.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.user._id } });
    res.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/announcements/:id - TPO
export const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/announcements/:id - TPO
export const updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });

    res.json({ success: true, data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
