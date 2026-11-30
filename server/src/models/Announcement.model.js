import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    type: {
      type: String,
      enum: ['general', 'placement', 'internship', 'event', 'deadline', 'urgent'],
      default: 'general',
    },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    targetAudience: {
      departments: [String],
      batches: [Number],
      all: { type: Boolean, default: true },
    },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    attachmentUrl: String,
    isActive: { type: Boolean, default: true },
    expiresAt: Date,
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Announcement', announcementSchema);
